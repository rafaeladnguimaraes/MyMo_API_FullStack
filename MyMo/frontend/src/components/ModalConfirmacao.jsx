export default function ModalConfirmacao({ aberto, titulo, mensagem, onConfirmar, onCancelar, carregando }) {
  if (!aberto) return null;

  return (
    <div className="modal-fundo" onClick={onCancelar}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
        <h2 className="modal-titulo">{titulo}</h2>
        <p style={{ marginBottom: '24px', color: 'var(--cor-texto-suave)', lineHeight: '1.5' }}>
          {mensagem}
        </p>
        
        <div className="modal-botoes">
          <button 
            type="button" 
            className="btn btn-secundario" 
            onClick={onCancelar} 
            disabled={carregando}
          >
            Cancelar
          </button>
          <button 
            type="button" 
            className="btn btn-perigo" 
            onClick={onConfirmar} 
            disabled={carregando}
          >
            {carregando ? 'Excluindo...' : 'Sim, excluir'}
          </button>
        </div>
      </div>
    </div>
  );
}