import { useEffect, useState } from 'react';
import {
  getPlanejamento,
  updatePlanejamento,
  getResumoMensal,
} from '../services/financeiroService';
import formatCurrency from '../utils/formatCurrency';

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const FORM_INICIAL = {
  renda_mensal: '0',
  renda_extra: '0',
  dia_pag_fixo: '1',
  teto_gastos: '0',
  meta_economica: '0',
};

const hoje = new Date();
const ANO_ATUAL = hoje.getFullYear();
// anos disponíveis no seletor do resumo
const ANOS = [ANO_ATUAL - 2, ANO_ATUAL - 1, ANO_ATUAL, ANO_ATUAL + 1];

// transforma o erro do drf em uma lista de mensagens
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

// validações antes de enviar
function validar(form) {
  const erros = [];
  const dia = Number(form.dia_pag_fixo);

  if (!(Number(form.renda_mensal) >= 0) || form.renda_mensal === '')
    erros.push('Informe uma renda mensal válida');
  if (!(Number(form.renda_extra) >= 0) || form.renda_extra === '')
    erros.push('Informe uma renda extra válida');
  if (!Number.isInteger(dia) || dia < 1 || dia > 31)
    erros.push('O dia de pagamento deve ser de 1 a 31');
  if (!(Number(form.teto_gastos) >= 0) || form.teto_gastos === '')
    erros.push('Informe um teto de gastos válido');
  if (!(Number(form.meta_economica) >= 0) || form.meta_economica === '')
    erros.push('Informe uma meta de economia válida');

  return erros;
}

export default function Planejamento() {
  // período do resumo
  const [mes, setMes] = useState(hoje.getMonth() + 1);
  const [ano, setAno] = useState(ANO_ATUAL);

  const [form, setForm] = useState(FORM_INICIAL);
  const [resumo, setResumo] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [carregandoResumo, setCarregandoResumo] = useState(true);
  const [erro, setErro] = useState('');

  const [errosForm, setErrosForm] = useState([]);
  const [sucesso, setSucesso] = useState('');
  const [salvando, setSalvando] = useState(false);

  // muda quando salva, para recarregar os dados da tela
  const [versao, setVersao] = useState(0);

  // busca os dados de planejamento
  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        const dados = await getPlanejamento();
        if (ativo) {
          setForm({
            renda_mensal: String(dados.renda_mensal),
            renda_extra: String(dados.renda_extra),
            dia_pag_fixo: String(dados.dia_pag_fixo),
            teto_gastos: String(dados.teto_gastos),
            meta_economica: String(dados.meta_economica),
          });
        }
      } catch (err) {
        // 404 = usuário ainda sem dados, usa o formulário padrão
        if (ativo && err.response?.status !== 404) {
          setErro('Não foi possível carregar o planejamento');
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarDados();
    return () => {
      ativo = false;
    };
  }, [versao]);

  // busca o resumo do mês escolhido
  useEffect(() => {
    let ativo = true;

    async function carregarResumo() {
      setCarregandoResumo(true);
      try {
        const dados = await getResumoMensal(mes, ano);
        if (ativo) setResumo(dados);
      } catch {
        if (ativo) setErro('Não foi possível carregar o resumo do mês');
      } finally {
        if (ativo) setCarregandoResumo(false);
      }
    }

    carregarResumo();
    return () => {
      ativo = false;
    };
  }, [mes, ano, versao]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSucesso('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSucesso('');

    const erros = validar(form);
    if (erros.length) {
      setErrosForm(erros);
      return;
    }

    // monta os dados no formato do backend
    const dados = {
      renda_mensal: form.renda_mensal,
      renda_extra: form.renda_extra,
      dia_pag_fixo: Number(form.dia_pag_fixo),
      teto_gastos: form.teto_gastos,
      meta_economica: form.meta_economica,
    };

    setErrosForm([]);
    setSalvando(true);

    try {
      await updatePlanejamento(dados);
      setSucesso('Configurações salvas com sucesso');
      // recarrega formulário e cards
      setVersao((v) => v + 1);
    } catch (err) {
      setErrosForm(extrairErros(err));
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) return <p className="dashboard-aviso">Carregando...</p>;

  // valores numéricos do resumo
  const teto = resumo ? Number(resumo.teto_gastos) : 0;
  const meta = resumo ? Number(resumo.meta_economica) : 0;
  const despesas = resumo ? Number(resumo.total_despesas) : 0;
  const economizado = resumo ? Number(resumo.economizado) : 0;

  // progresso da meta, entre 0 e 100
  const progresso = meta > 0 ? Math.min(100, Math.max(0, (economizado / meta) * 100)) : 0;

  // combinações de status para decidir quais alertas mostrar
  const tetoExcedido = !!resumo && teto > 0 && resumo.teto_excedido;
  const metaAtingida = !!resumo && meta > 0 && resumo.meta_atingida;
  const alertaCombinado = tetoExcedido && metaAtingida;

  return (
    <div className="pagina">
      <div className="pagina-cabecalho">
        <h1 className="pagina-titulo">Planejamento</h1>
      </div>

      {erro && <p className="dashboard-aviso dashboard-erro">{erro}</p>}

      {/* seção 1: resumo do mês */}
      <section className="secao">
        <div className="secao-cabecalho">
          <h2 className="secao-titulo">Resumo do mês</h2>

          <div className="periodo">
            <select
              aria-label="Mês"
              value={mes}
              onChange={(e) => setMes(Number(e.target.value))}
            >
              {MESES.map((nome, i) => (
                <option key={nome} value={i + 1}>
                  {nome}
                </option>
              ))}
            </select>
            <select
              aria-label="Ano"
              value={ano}
              onChange={(e) => setAno(Number(e.target.value))}
            >
              {ANOS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        {carregandoResumo && !resumo && <p className="dashboard-aviso">Carregando...</p>}

        {resumo && (
          <div className={carregandoResumo ? 'resumo resumo-atualizando' : 'resumo'}>
            {/* cards */}
            <div className="dashboard-cards">
              <div className="card card-receitas">
                <span className="card-label">Receitas</span>
                <strong className="card-valor">{formatCurrency(resumo.total_receitas)}</strong>
              </div>

              <div className="card card-despesas">
                <span className="card-label">Despesas</span>
                <strong className="card-valor">{formatCurrency(resumo.total_despesas)}</strong>
              </div>

              <div className="card card-saldo">
                <span className="card-label">Economizado</span>
                <strong className="card-valor">{formatCurrency(resumo.economizado)}</strong>
              </div>

              <div className="card card-teto">
                <span className="card-label">Teto de gastos</span>
                <strong className="card-valor">{formatCurrency(resumo.teto_gastos)}</strong>
              </div>
            </div>

            {/* alerta único quando estoura o teto mas atinge a meta */}
            {alertaCombinado && (
              <div className="alerta alerta-parabens">
                ⚠️ Atenção: Você passou do seu teto de gastos, mas sua meta de economia foi atingida!
              </div>
            )}

            {/* status do teto */}
            {!alertaCombinado &&
              (teto === 0 ? (
                <div className="alerta alerta-info">
                  Defina um teto de gastos abaixo para acompanhar suas despesas do mês.
                </div>
              ) : tetoExcedido ? (
                <div className="alerta alerta-erro">
                  ⚠️ Teto de gastos excedido em {formatCurrency(despesas - teto)}.
                </div>
              ) : (
                <div className="alerta alerta-ok">
                  ✅ Você está dentro do teto de gastos. Ainda restam{' '}
                  {formatCurrency(resumo.restante_teto)}.
                </div>
              ))}

            {/* status da meta */}
            {!alertaCombinado && metaAtingida && (
              <div className="alerta alerta-parabens">
                🎉 Parabéns! Você atingiu sua meta de economia de {formatCurrency(meta)}.
              </div>
            )}

            {/* barra de progresso quando a meta ainda não foi atingida */}
            {meta > 0 && !resumo.meta_atingida && (
              <div className="meta">
                <div className="meta-texto">
                  <span>Meta de economia</span>
                  <strong>
                    {formatCurrency(economizado)} de {formatCurrency(meta)}
                  </strong>
                </div>
                <div className="meta-barra">
                  <div className="meta-barra-preenchida" style={{ width: `${progresso}%` }} />
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* seção 2: formulário de configuração */}
      <section className="secao">
        <h2 className="secao-titulo">Configurações</h2>

        <form onSubmit={handleSubmit} noValidate>
          {errosForm.length > 0 && (
            <div className="auth-error plan-mensagem">
              {errosForm.map((msg) => (
                <p key={msg}>{msg}</p>
              ))}
            </div>
          )}

          {sucesso && <div className="alerta alerta-ok plan-mensagem">{sucesso}</div>}

          <div className="plan-form-grid">
            <div className="filtro-campo">
              <label htmlFor="renda_mensal">Renda mensal (R$)</label>
              <input
                id="renda_mensal"
                name="renda_mensal"
                type="number"
                min="0"
                step="0.01"
                value={form.renda_mensal}
                onChange={handleChange}
              />
            </div>

            <div className="filtro-campo">
              <label htmlFor="renda_extra">Renda extra (R$)</label>
              <input
                id="renda_extra"
                name="renda_extra"
                type="number"
                min="0"
                step="0.01"
                value={form.renda_extra}
                onChange={handleChange}
              />
            </div>

            <div className="filtro-campo">
              <label htmlFor="dia_pag_fixo">Dia do pagamento fixo</label>
              <input
                id="dia_pag_fixo"
                name="dia_pag_fixo"
                type="number"
                min="1"
                max="31"
                step="1"
                value={form.dia_pag_fixo}
                onChange={handleChange}
              />
            </div>

            <div className="filtro-campo">
              <label htmlFor="teto_gastos">Teto de gastos (R$)</label>
              <input
                id="teto_gastos"
                name="teto_gastos"
                type="number"
                min="0"
                step="0.01"
                value={form.teto_gastos}
                onChange={handleChange}
              />
            </div>

            <div className="filtro-campo">
              <label htmlFor="meta_economica">Meta de economia (R$)</label>
              <input
                id="meta_economica"
                name="meta_economica"
                type="number"
                min="0"
                step="0.01"
                value={form.meta_economica}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="plan-botoes">
            <button type="submit" className="btn btn-primario" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar configurações'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}