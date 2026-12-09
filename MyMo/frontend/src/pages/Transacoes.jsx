import { useEffect, useState } from 'react';
import { getContas } from '../services/contaService';
import {
  getTransacoes,
  criarTransacao,
  editarTransacao,
  excluirTransacao,
} from '../services/transacaoService';
import formatCurrency from '../utils/formatCurrency';
import formatDate, { toInputDate } from '../utils/formatDate';

const CATEGORIAS = ['Alimentação', 'Moradia', 'Transporte', 'Saúde', 'Lazer', 'Educação', 'Salário', 'Outros'];
const FORMAS_PAG = ['Pix', 'Dinheiro', 'Débito', 'Crédito', 'Boleto', 'Transferência'];

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const FILTROS_INICIAIS = { tipo: '', mes: '', ano: '', categoria: '' };

// formulário vazio, com a data de hoje
function formVazio() {
  return {
    conta: '',
    descricao: '',
    valor: '',
    tipo: 'DESPESA',
    categoria: '',
    data_transacao: toInputDate(new Date()),
    forma_pag: '',
  };
}

// espera o usuário parar de digitar antes de atualizar o valor
function useDebounce(valor, atraso = 450) {
  const [debounced, setDebounced] = useState(valor);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(valor), atraso);
    return () => clearTimeout(id);
  }, [valor, atraso]);

  return debounced;
}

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

function validar(form) {
  const erros = [];
  if (!form.conta) erros.push('Selecione uma conta');
  if (!form.descricao.trim()) erros.push('Informe a descrição');
  if (!(Number(form.valor) > 0)) erros.push('O valor deve ser maior que zero');
  if (!form.categoria.trim()) erros.push('Informe a categoria');
  if (!form.data_transacao) erros.push('Informe a data');
  if (!form.forma_pag.trim()) erros.push('Informe a forma de pagamento');
  return erros;
}

export default function Transacoes() {
  const [transacoes, setTransacoes] = useState([]);
  const [contas, setContas] = useState([]);
  const [contasOk, setContasOk] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState('');

  // filtros e controle de recarga
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS);
  const [versao, setVersao] = useState(0);
  const anoDebounced = useDebounce(filtros.ano);
  const categoriaDebounced = useDebounce(filtros.categoria.trim());

  // controle do modal
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null); // null = nova transação
  const [form, setForm] = useState(formVazio());
  const [errosForm, setErrosForm] = useState([]);
  const [salvando, setSalvando] = useState(false);

  // busca as contas uma vez só
  useEffect(() => {
    let ativo = true;

    async function carregarContas() {
      try {
        const lista = await getContas();
        if (ativo) {
          setContas(lista);
          setContasOk(true);
        }
      } catch {
        if (ativo) setErroLista('Não foi possível carregar as contas');
      }
    }

    carregarContas();
    return () => {
      ativo = false;
    };
  }, []);

  // busca as transações sempre que um filtro muda
  useEffect(() => {
    let ativo = true;

    async function carregarTransacoes() {
      setCarregando(true);
      setErroLista('');

      // só envia os filtros preenchidos
      const params = {};
      if (filtros.tipo) params.tipo = filtros.tipo;
      if (filtros.mes) params.mes = filtros.mes;
      if (/^\d{4}$/.test(anoDebounced)) params.ano = anoDebounced;
      if (categoriaDebounced) params.categoria = categoriaDebounced;

      try {
        const lista = await getTransacoes(params);
        if (ativo) setTransacoes(lista);
      } catch {
        if (ativo) setErroLista('Não foi possível carregar as transações');
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarTransacoes();
    return () => {
      ativo = false;
    };
  }, [filtros.tipo, filtros.mes, anoDebounced, categoriaDebounced, versao]);

  function mudarFiltro(e) {
    setFiltros({ ...filtros, [e.target.name]: e.target.value });
  }

  function limparFiltros() {
    setFiltros(FILTROS_INICIAIS);
  }

  const temFiltro = Object.values(filtros).some(Boolean);

  function nomeDaConta(id) {
    const conta = contas.find((c) => c.id === id);
    return conta ? `${conta.banco} - ${conta.numero}` : 'Conta removida';
  }

  // busca as contas de novo para pegar o saldo atualizado pelo backend
  async function atualizarContas() {
    try {
      const lista = await getContas();
      setContas(lista);
    } catch {
      // se falhar, mantém as contas que já estavam na tela
    }
  }

  function abrirNova() {
    setEditando(null);
    setForm({ ...formVazio(), conta: contas.length === 1 ? String(contas[0].id) : '' });
    setErrosForm([]);
    setModalAberto(true);
  }

  function abrirEdicao(t) {
    setEditando(t);
    setForm({
      conta: String(t.conta),
      descricao: t.descricao,
      valor: String(t.valor),
      tipo: t.tipo,
      categoria: t.categoria,
      data_transacao: t.data_transacao,
      forma_pag: t.forma_pag,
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

    const erros = validar(form);
    if (erros.length) {
      setErrosForm(erros);
      return;
    }

    const dados = {
      conta: Number(form.conta),
      descricao: form.descricao.trim(),
      valor: form.valor,
      tipo: form.tipo,
      categoria: form.categoria.trim(),
      data_transacao: form.data_transacao,
      forma_pag: form.forma_pag.trim(),
    };

    setErrosForm([]);
    setSalvando(true);

    try {
      if (editando) {
        await editarTransacao(editando.id, dados);
      } else {
        await criarTransacao(dados);
      }
      setModalAberto(false);
      // recarrega a lista respeitando os filtros atuais
      setVersao((v) => v + 1);
      // o saldo da conta mudou no backend
      atualizarContas();
    } catch (err) {
      setErrosForm(extrairErros(err));
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluir(t) {
    const confirmou = window.confirm(`Excluir a transação "${t.descricao}"?`);
    if (!confirmou) return;

    try {
      await excluirTransacao(t.id);
      setTransacoes(transacoes.filter((x) => x.id !== t.id));
      // o saldo da conta mudou no backend
      atualizarContas();
    } catch {
      window.alert('Não foi possível excluir a transação');
    }
  }

  const semContas = contasOk && contas.length === 0;

  return (
    <div className="pagina">
      <div className="pagina-cabecalho">
        <h1 className="pagina-titulo">Transações</h1>
        <button
          type="button"
          className="btn btn-primario"
          onClick={abrirNova}
          disabled={!contasOk || contas.length === 0}
        >
          + Nova transação
        </button>
      </div>

      {/* barra de filtros */}
      <section className="filtros">
        <div className="filtro-campo">
          <label htmlFor="filtro-tipo">Tipo</label>
          <select id="filtro-tipo" name="tipo" value={filtros.tipo} onChange={mudarFiltro}>
            <option value="">Todas</option>
            <option value="RECEITA">Receitas</option>
            <option value="DESPESA">Despesas</option>
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="filtro-mes">Mês</label>
          <select id="filtro-mes" name="mes" value={filtros.mes} onChange={mudarFiltro}>
            <option value="">Todos</option>
            {MESES.map((nome, i) => (
              <option key={nome} value={i + 1}>
                {nome}
              </option>
            ))}
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="filtro-ano">Ano</label>
          <input
            id="filtro-ano"
            name="ano"
            type="number"
            min="2000"
            max="2100"
            placeholder="ex: 2026"
            value={filtros.ano}
            onChange={mudarFiltro}
          />
        </div>

        <div className="filtro-campo">
          <label htmlFor="filtro-categoria">Categoria</label>
          <input
            id="filtro-categoria"
            name="categoria"
            type="text"
            list="filtro-categorias"
            placeholder="ex: Alimentação"
            value={filtros.categoria}
            onChange={mudarFiltro}
          />
          <datalist id="filtro-categorias">
            {CATEGORIAS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <button
          type="button"
          className="btn btn-secundario filtro-limpar"
          onClick={limparFiltros}
          disabled={!temFiltro}
        >
          Limpar filtros
        </button>
      </section>

      {carregando && <p className="dashboard-aviso">Carregando...</p>}
      {erroLista && <p className="dashboard-aviso dashboard-erro">{erroLista}</p>}

      {/* precisa de uma conta para lançar transações */}
      {semContas && !temFiltro && !carregando && (
        <p className="dashboard-vazio">
          Cadastre uma conta na tela de Contas antes de lançar transações
        </p>
      )}

      {!carregando && !erroLista && transacoes.length === 0 && !(semContas && !temFiltro) && (
        <p className="dashboard-vazio">
          {temFiltro
            ? 'Nenhuma transação encontrada com esses filtros'
            : 'Nenhuma transação cadastrada ainda'}
        </p>
      )}

      {!carregando && !erroLista && transacoes.length > 0 && (
        <p className="transacoes-contagem">
          {transacoes.length} {transacoes.length === 1 ? 'transação' : 'transações'}
        </p>
      )}

      {/* lista de transações */}
      {!carregando && (
        <section className="transacoes-lista">
          {transacoes.map((t) => (
            <article key={t.id} className="transacao-card">
              <div className="transacao-info">
                <span className="transacao-descricao">{t.descricao}</span>
                <span className="transacao-data">
                  {formatDate(t.data_transacao)} • {nomeDaConta(t.conta)}
                </span>
                <div className="transacao-tags">
                  <span className="transacao-tag">{t.categoria}</span>
                  <span className="transacao-tag">{t.forma_pag}</span>
                </div>
              </div>

              <div className="transacao-lado">
                <span className={`transacao-valor transacao-${t.tipo.toLowerCase()}`}>
                  {t.tipo === 'DESPESA' ? '- ' : '+ '}
                  {formatCurrency(t.valor)}
                </span>

                <div className="transacao-acoes">
                  <button
                    type="button"
                    className="btn btn-secundario btn-pequeno"
                    onClick={() => abrirEdicao(t)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn-perigo btn-pequeno"
                    onClick={() => handleExcluir(t)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* modal de nova transação / edição */}
      {modalAberto && (
        <div className="modal-fundo" onClick={fecharModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-titulo">
              {editando ? 'Editar transação' : 'Nova transação'}
            </h2>

            <form onSubmit={handleSubmit} className="modal-form" noValidate>
              {errosForm.length > 0 && (
                <div className="auth-error">
                  {errosForm.map((msg) => (
                    <p key={msg}>{msg}</p>
                  ))}
                </div>
              )}

              <label htmlFor="conta">Conta</label>
              <select id="conta" name="conta" value={form.conta} onChange={handleChange}>
                <option value="">Selecione...</option>
                {contas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.banco} - {c.numero}
                  </option>
                ))}
              </select>

              <label htmlFor="descricao">Descrição</label>
              <input
                id="descricao"
                name="descricao"
                type="text"
                value={form.descricao}
                onChange={handleChange}
                placeholder="ex: mercado do mês"
                maxLength={255}
              />

              <div className="modal-linha">
                <div>
                  <label htmlFor="valor">Valor (R$)</label>
                  <input
                    id="valor"
                    name="valor"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.valor}
                    onChange={handleChange}
                    placeholder="0,00"
                  />
                </div>
                <div>
                  <label htmlFor="tipo">Tipo</label>
                  <select id="tipo" name="tipo" value={form.tipo} onChange={handleChange}>
                    <option value="RECEITA">Receita</option>
                    <option value="DESPESA">Despesa</option>
                  </select>
                </div>
              </div>

              <label htmlFor="categoria">Categoria</label>
              <input
                id="categoria"
                name="categoria"
                type="text"
                list="lista-categorias"
                value={form.categoria}
                onChange={handleChange}
                placeholder="escolha ou digite"
                maxLength={100}
              />
              <datalist id="lista-categorias">
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>

              <div className="modal-linha">
                <div>
                  <label htmlFor="data_transacao">Data</label>
                  <input
                    id="data_transacao"
                    name="data_transacao"
                    type="date"
                    value={form.data_transacao}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="forma_pag">Forma de pagamento</label>
                  <input
                    id="forma_pag"
                    name="forma_pag"
                    type="text"
                    list="lista-formas"
                    value={form.forma_pag}
                    onChange={handleChange}
                    placeholder="ex: pix"
                    maxLength={50}
                  />
                  <datalist id="lista-formas">
                    {FORMAS_PAG.map((f) => (
                      <option key={f} value={f} />
                    ))}
                  </datalist>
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