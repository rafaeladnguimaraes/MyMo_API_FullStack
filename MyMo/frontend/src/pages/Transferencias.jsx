import { useState } from 'react';
import transferenciaService from '../services/transferenciaService';

export default function Transferencias() {
  // estados do formulário
  const [step, setStep] = useState(1);
  const [destinatario, setDestinatario] = useState({ name: '', taxNumber: '', pixKey: '' });
  const [preauth, setPreauth] = useState(null);
  const [pagamento, setPagamento] = useState({ amount: '', description: '' });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sucesso, setSucesso] = useState('');

  // 1. criar destinatário
  async function handleCriarDestinatario(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // envia os dados para a Pluggy (o backend espera esses campos)
      const resp = await transferenciaService.criarDestinatario({
        name: destinatario.name,
        taxNumber: destinatario.taxNumber.replace(/\D/g, ''), // remove pontuação
        pixKey: destinatario.pixKey
      });
      
      // Agora precisamos da pré-autorização
      await handleCriarPreautorizacao(resp.id);
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao criar destinatário.');
      setLoading(false);
    }
  }

  // 2. criar pré-autorização e abrir janela
  async function handleCriarPreautorizacao(recipientId) {
    try {
      const resp = await transferenciaService.criarPreautorizacao(destinatario.taxNumber, [recipientId]);
      
      setPreauth(resp);
      // Abre a tela de autorização da Pluggy em uma nova aba
      window.open(resp.consentUrl, '_blank');
      
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao criar pré-autorização.');
    } finally {
      setLoading(false);
    }
  }

  // 3. verificar status (polling)
  async function handleVerificarStatus() {
    setLoading(true);
    setError('');
    try {
      const resp = await transferenciaService.consultarPreautorizacao(preauth.id);
      if (resp.status === 'COMPLETED') {
        setStep(3);
        setSucesso('Autorização concluída com sucesso!');
      } else {
        setError('A autorização ainda não foi concluída na janela da Pluggy. Aguarde e tente novamente.');
      }
    } catch (err) {
      setError('Erro ao verificar status.');
    } finally {
      setLoading(false);
    }
  }

  // 4. executar pagamento
  async function handlePagar(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await transferenciaService.executarPagamento({
        preauthorizationId: preauth.id,
        recipientId: preauth.recipientIds[0], // pega o primeiro destinatário
        amount: Number(pagamento.amount),
        description: pagamento.description
      });
      
      setSucesso('Transferência realizada com sucesso no Sandbox!');
      setStep(4);
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao executar pagamento.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pagina">
      <div className="pagina-cabecalho">
        <h1 className="pagina-titulo">Transferências (Pluggy Sandbox)</h1>
      </div>

      {error && <div className="alerta alerta-erro" style={{ marginBottom: 20 }}>{error}</div>}
      {sucesso && <div className="alerta alerta-ok" style={{ marginBottom: 20 }}>{sucesso}</div>}

      {/* PASSO 1: FORMULÁRIO DE DESTINATÁRIO */}
      {step === 1 && (
        <section className="secao">
          <h2 className="secao-titulo">1. Cadastrar Destinatário</h2>
          <form onSubmit={handleCriarDestinatario} className="modal-form">
            <label>Nome Completo / Razão Social</label>
            <input 
              type="text" 
              value={destinatario.name} 
              onChange={(e) => setDestinatario({ ...destinatario, name: e.target.value })} 
              required 
              placeholder="Ex: João Silva"
            />

            <label>CPF / CNPJ</label>
            <input 
              type="text" 
              value={destinatario.taxNumber} 
              onChange={(e) => setDestinatario({ ...destinatario, taxNumber: e.target.value })} 
              required 
              placeholder="Ex: 12345678901"
            />

            <label>Chave PIX</label>
            <input 
              type="text" 
              value={destinatario.pixKey} 
              onChange={(e) => setDestinatario({ ...destinatario, pixKey: e.target.value })} 
              required 
              placeholder="CPF, e-mail ou telefone"
            />

            <div className="modal-botoes" style={{ marginTop: 20 }}>
              <button type="submit" className="btn btn-primario" disabled={loading}>
                {loading ? 'Processando...' : 'Avançar para Autorização'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* PASSO 2: AUTORIZAÇÃO */}
      {step === 2 && (
        <section className="secao">
          <h2 className="secao-titulo">2. Autorizar Transferência</h2>
          <p style={{ marginBottom: 20 }}>
            Uma nova janela foi aberta com o ambiente Sandbox da Pluggy. 
            Aprove a transferência lá e clique no botão abaixo para confirmar.
          </p>
          <button type="button" className="btn btn-primario" onClick={handleVerificarStatus} disabled={loading}>
            {loading ? 'Verificando...' : 'Já aprovei, verificar status'}
          </button>
        </section>
      )}

      {/* PASSO 3: PAGAMENTO */}
      {step === 3 && (
        <section className="secao">
          <h2 className="secao-titulo">3. Executar Pagamento</h2>
          <form onSubmit={handlePagar} className="modal-form">
            <label>Valor (R$)</label>
            <input 
              type="number" 
              step="0.01"
              min="0.01"
              value={pagamento.amount} 
              onChange={(e) => setPagamento({ ...pagamento, amount: e.target.value })} 
              required 
              placeholder="100.00"
            />

            <label>Descrição (opcional)</label>
            <input 
              type="text" 
              value={pagamento.description} 
              onChange={(e) => setPagamento({ ...pagamento, description: e.target.value })} 
              placeholder="Ex: Transferência MyMo"
            />

            <div className="modal-botoes" style={{ marginTop: 20 }}>
              <button type="submit" className="btn btn-primario" disabled={loading}>
                {loading ? 'Transferindo...' : 'Enviar Transferência'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* PASSO 4: SUCESSO */}
      {step === 4 && (
        <section className="secao" style={{ textAlign: 'center' }}>
          <h2 style={{ color: 'var(--cor-primaria)' }}>🎉 Transferência Concluída!</h2>
          <p style={{ marginTop: 16, marginBottom: 24 }}>O fluxo da API da Pluggy foi executado com sucesso no Sandbox.</p>
          <button className="btn btn-secundario" onClick={() => { setStep(1); setSucesso(''); setDestinatario({ name: '', taxNumber: '', pixKey: '' }); }}>
            Fazer nova transferência
          </button>
        </section>
      )}
    </div>
  );
}