import React from 'react';
import { useClienteController } from '../controllers/useClienteController';

export default function ClientesView({ user }) {
  const { 
    clientes, 
    loading, 
    formData, 
    clienteEmEdicaoId,
    handleChange, 
    cadastrarCliente, 
    prepararEdicao,
    cancelarEdicao,
    excluirCliente,
    buscarCep 
  } = useClienteController(user);

  return (
    <div>
      <h2 className="section-title">
        {clienteEmEdicaoId ? 'Editar Parceiro / Fornecedor' : 'Cadastro de Parceiro / Fornecedor'}
      </h2>

      <form className="client-form" onSubmit={cadastrarCliente}>
        <div className="form-row">
          <input 
            type="text" 
            name="nome"
            placeholder="Nome Completo ou Razão Social" 
            value={formData.nome}
            onChange={handleChange}
          />
          <input 
            type="text" 
            name="cpfCnpj"
            placeholder="CPF / CNPJ" 
            value={formData.cpfCnpj}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <input 
            type="text" 
            name="telefone"
            placeholder="Telefone ex: (24) 99999-3333" 
            value={formData.telefone}
            onChange={handleChange}
          />
          <input 
            type="email" 
            name="email"
            placeholder="E-mail" 
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
                  <input 
                    type="text" 
                    name="cep"
                    placeholder="CEP ex: 27580-000" 
                    style={{ flex: 1 }}
                    value={formData.cep || ''}
                    onChange={(e) => {
                      handleChange(e);
                      buscarCep(e.target.value);
                    }}
                  />
                  <input 
                    type="text" 
                    name="endereco"
                    placeholder="Endereço Completo (preenchido pelo CEP + Nº)" 
                    style={{ flex: 3 }}
                    value={formData.endereco}
                    onChange={handleChange}
                  />
                </div>

        <label 
          className="checkbox-container" 
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
        >
          <input 
            type="checkbox" 
            name="lgpd"
            checked={formData.lgpd}
            onChange={handleChange}
          />
          Aceito os Termos de Consentimento de Uso de Dados (LGPD)
        </label>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="submit" className="btn-primary">
            {clienteEmEdicaoId ? 'Salvar Alterações' : 'Cadastrar Parceiro'}
          </button>
          {clienteEmEdicaoId && (
            <button type="button" className="btn-action" onClick={cancelarEdicao}>
              Cancelar Edição
            </button>
          )}
        </div>
      </form>

      <hr className="divider" />

      <h2 className="section-title">Parceiros e Fornecedores Cadastrados</h2>

      {loading ? (
        <p>Carregando registros do banco de dados...</p>
      ) : (
        <div className="client-list">
          {clientes.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              Nenhum parceiro ou fornecedor cadastrado no momento.
            </p>
          ) : (
            clientes.map((cliente) => (
              <div key={cliente.id} className="client-card">
                <div className="client-info">
                  <strong>{cliente.nome}</strong> – Tel: {cliente.telefone} | CPF/CNPJ: {cliente.cpfCnpj}
                  {cliente.cep && <> | CEP: {cliente.cep}</>}
                </div>
                <div className="client-actions">
                  <button 
                    className="btn-action btn-edit" 
                    onClick={() => prepararEdicao(cliente)}
                  >
                    Editar
                  </button>
                  <button className="btn-action btn-history">Histórico O.S.</button>
                  <button 
                    className="btn-action btn-delete" 
                    onClick={() => excluirCliente(cliente.id)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}