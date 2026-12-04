import { useEffect, useState } from 'react';
import {
  getContas,
  criarConta,
  editarConta,
  excluirConta,
} from '../services/contaService';
import formatCurrency from '../utils/formatCurrency';

const TIPOS = [
  { value: 'corrente', label: 'Conta corrente' },
  { value: 'poupanca', label: 'Poupança' },
  { value: 'investimento', label: 'Investimento' },
];

const FORM_VAZIO = {
  banco: '',
  tipo: 'corrente',
  agencia: '',
  numero: '',
  saldo: '0',
  limite: '0',
};

function extrairErros(err) {
  const data = err.response?.data;
  if (!err.response) return ['Não foi possível conectar ao servidor'];
  if (data && typeof data === 'object') {
    const mensagens = Object.entries(data).flatMap(([campo, valor]) => {
      const texto = Array.isArray(valor) ? valor.join(' ') : String(valor);
      return campo === 'detail' || campo === 'non_field_errors'
        ? texto
        : `${campo}: ${texto}`;
    });
    if (mensagens.length) return mensagens;
  }
  return ['Erro ao salvar. Tente novamente'];
}

function nomeDoTipo(valor) {
  return TIPOS.find((t) => t.value === valor)?.label || valor;
}

export default function Contas() {
  const [contas, setContas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState('');

  // controle do modal
  const [modalAberto, setModalAberto] = useState(false);
  const [contaEditando, setContaEditando] = useState(null); // null = nova conta
  const [form, setForm] = useState(FORM_VAZIO);
  const [errosForm, setErrosForm] = useState([]);
  const [salvando, setSalvando] = useState(false);

  // busca as contas ao abrir a tela
  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const lista = await getContas();
        if (ativo) setContas(lista);
      } catch {
        if (ativo) setErroLista('Não foi possível carregar as contas');
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, []);

  function abrirNova() {
    setContaEditando(null);
    setForm(FORM_VAZIO);
    setErrosForm([]);
    setModalAberto(true);
  }

  function abrirEdicao(conta) {
    setContaEditando(conta);
    setForm({
      banco: conta.banco,
      tipo: conta.tipo,
      agencia: conta.agencia,
      numero: conta.numero,
      saldo: String(conta.saldo),
      limite: String(conta.limite),
    });
    setErrosForm([]);
    setModalAberto(true);
  }

  function fecharModal() {
    if (salvando) return;
    setModalAberto(false);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrosForm([]);

    const erros = [];
    if (!form.banco.trim()) erros.push('Informe o banco');
    if (!form.agencia.trim()) erros.push('Informe a agência');
    if (!form.numero.trim()) erros.push('Informe o número da conta');
    if (Number(form.limite) < 0) erros.push('O limite não pode ser negativo');
    
    if (erros.length) {
      setErrosForm(erros);
      return;
    }

    const dados = {
      ...form,
      banco: form.banco.trim(),
      agencia: form.agencia.trim(),
      numero: form.numero.trim(),
    };

    setSalvando(true);
    try {
      if (contaEditando) {
        const atualizada = await editarConta(contaEditando.id, dados);
        setContas(contas.map((c) => (c.id === atualizada.id ? atualizada : c)));
      } else {
        const nova = await criarConta(dados);
        setContas([...contas, nova]);
      }
      setModalAberto(false);
    } catch (err) {
      setErrosForm(extrairErros(err));
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluir(conta) {
    const confirmou = window.confirm(
      `Excluir a conta ${conta.banco} - ${conta.numero}? As transações dessa conta também serão excluídas.`
    );
    if (!confirmou) return;

    try {
      await excluirConta(conta.id);
      setContas(contas.filter((c) => c.id !== conta.id));
    } catch {
      window.alert('Não foi possível excluir a conta');
    }
  }

  return (
    <div className="pagina">
      <div className="pagina-cabecalho">
        <h1 className="pagina-titulo">Contas</h1>
        <button type="button" className="btn btn-primario" onClick={abrirNova}>
          + Nova conta
        </button>
      </div>

      {carregando && <p className="dashboard-aviso">Carregando...</p>}
      {erroLista && <p className="dashboard-aviso dashboard-erro">{erroLista}</p>}

      {!carregando && !erroLista && contas.length === 0 && (
        <p className="dashboard-vazio">Nenhuma conta cadastrada ainda</p>
      )}

      {/* lista de contas em cards */}
      <section className="contas-grid">
        {contas.map((conta) => (
          <article key={conta.id} className="conta-card">
            <header className="conta-topo">
              <h2 className="conta-banco">{conta.banco}</h2>
              <span className="conta-tipo">{nomeDoTipo(conta.tipo)}</span>
            </header>

            <p className="conta-dados">
              Agência <strong>{conta.agencia}</strong> • Conta{' '}
              <strong>{conta.numero}</strong>
            </p>

            <div className="conta-valores">
              <div>
                <span className="conta-label">Saldo</span>
                <strong className="conta-saldo">{formatCurrency(conta.saldo)}</strong>
              </div>
              <div>
                <span className="conta-label">Limite</span>
                <strong>{formatCurrency(conta.limite)}</strong>
              </div>
            </div>

            <footer className="conta-acoes">
              <button
                type="button"
                className="btn btn-secundario btn-pequeno"
                onClick={() => abrirEdicao(conta)}
              >
                Editar
              </button>
              <button
                type="button"
                className="btn btn-perigo btn-pequeno"
                onClick={() => handleExcluir(conta)}
              >
                Excluir
              </button>
            </footer>
          </article>
        ))}
      </section>

      {/* modal de nova conta / edição */}
      {modalAberto && (
        <div className="modal-fundo" onClick={fecharModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-titulo">
              {contaEditando ? 'Editar conta' : 'Nova conta'}
            </h2>

            <form onSubmit={handleSubmit} className="modal-form">
              {errosForm.length > 0 && (
                <div className="auth-error">
                  {errosForm.map((msg) => (
                    <p key={msg}>{msg}</p>
                  ))}
                </div>
              )}

              <label htmlFor="banco">Banco</label>
              <input
                id="banco"
                name="banco"
                type="text"
                value={form.banco}
                onChange={handleChange}
                placeholder="ex: nubank"
                maxLength={100} 
                required
              />

              <label htmlFor="tipo">Tipo</label>
              <select id="tipo" name="tipo" value={form.tipo} onChange={handleChange}>
                {TIPOS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>

              <div className="modal-linha">
                <div>
                  <label htmlFor="agencia">Agência</label>
                  <input
                    id="agencia"
                    name="agencia"
                    type="text"
                    value={form.agencia}
                    onChange={handleChange}
                    maxLength={20}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="numero">Número</label>
                  <input
                    id="numero"
                    name="numero"
                    type="text"
                    value={form.numero}
                    onChange={handleChange}
                    maxLength={30}
                    required
                  />
                </div>
              </div>

              <div className="modal-linha">
                <div>
                  <label htmlFor="saldo">Saldo (R$)</label>
                  <input
                    id="saldo"
                    name="saldo"
                    type="number"
                    step="0.01"
                    value={form.saldo}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="limite">Limite (R$)</label>
                  <input
                    id="limite"
                    name="limite"
                    type="number"
                    step="0.01"
                    min="0" 
                    value={form.limite}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="modal-botoes">
                <button
                  type="button"
                  className="btn btn-secundario"
                  onClick={fecharModal}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primario" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}