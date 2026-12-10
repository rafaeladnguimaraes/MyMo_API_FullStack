const CATEGORIAS = ['Alimentação', 'Moradia', 'Transporte', 'Saúde', 'Lazer', 'Educação', 'Salário', 'Outros'];
const FORMAS_PAG = ['Pix', 'Dinheiro', 'Débito', 'Crédito', 'Boleto', 'Transferência'];

export default function FormTransacao({ 
  form, 
  handleChange, 
  handleSubmit, 
  errosForm, 
  salvando, 
  contas, 
  editando, 
  fecharModal 
}) {
  return (
    <form onSubmit={handleSubmit} className="modal-form" noValidate>
      {errosForm.length > 0 && (
        <div className="auth-error">
          {errosForm.map((msg) => <p key={msg}>{msg}</p>)}
        </div>
      )}

      <label htmlFor="conta">Conta</label>
      <select id="conta" name="conta" value={form.conta} onChange={handleChange}>
        <option value="">Selecione...</option>
        {contas.map((c) => <option key={c.id} value={c.id}>{c.banco} - {c.numero}</option>)}
      </select>

      <label htmlFor="descricao">Descrição</label>
      <input id="descricao" name="descricao" type="text" value={form.descricao} onChange={handleChange} placeholder="ex: mercado do mês" maxLength={255} />

      <div className="modal-linha">
        <div>
          <label htmlFor="valor">Valor (R$)</label>
          <input id="valor" name="valor" type="number" step="0.01" min="0.01" value={form.valor} onChange={handleChange} placeholder="0,00" />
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
      <input id="categoria" name="categoria" type="text" list="lista-categorias" value={form.categoria} onChange={handleChange} placeholder="escolha ou digite" maxLength={100} />
      <datalist id="lista-categorias">
        {CATEGORIAS.map((c) => <option key={c} value={c} />)}
      </datalist>

      <div className="modal-linha">
        <div>
          <label htmlFor="data_transacao">Data</label>
          <input id="data_transacao" name="data_transacao" type="date" value={form.data_transacao} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="forma_pag">Forma de pagamento</label>
          <input id="forma_pag" name="forma_pag" type="text" list="lista-formas" value={form.forma_pag} onChange={handleChange} placeholder="ex: pix" maxLength={50} />
          <datalist id="lista-formas">
            {FORMAS_PAG.map((f) => <option key={f} value={f} />)}
          </datalist>
        </div>
      </div>

      <div className="modal-botoes">
        <button type="button" className="btn btn-secundario" onClick={fecharModal} disabled={salvando}>Cancelar</button>
        <button type="submit" className="btn btn-primario" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
      </div>
    </form>
  );
}