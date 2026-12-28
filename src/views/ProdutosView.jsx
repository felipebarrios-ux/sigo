import React from 'react';
import { useProdutoController } from '../controllers/useProdutoController';

export default function ProdutosView({ user }) {
  const {
    produtos,
    clientes, // <--- 1. Certifique-se de exportar 'clientes' do useProdutoController
    loading,
    formData,
    produtoEmEdicaoId,
    handleChange,
    salvarProduto,
    prepararEdicao,
    cancelarEdicao,
    excluirProduto
  } = useProdutoController(user);

  return (
    <div>
      <h2 className="section-title">
        {produtoEmEdicaoId ? 'Editar Produto / Peça' : 'Cadastro de Produto / Peça'}
      </h2>

      <form className="client-form" onSubmit={salvarProduto}>
        <div className="form-row">
          <input
            type="text"
            name="nome"
            placeholder="Nome do Produto / Peça"
            value={formData.nome}
            onChange={handleChange}
          />
          <input
            type="text"
            name="categoria"
            placeholder="Categoria (ex: Fonte, Toner, Conector)"
            value={formData.categoria}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <input
            type="number"
            step="0.01"
            name="preco"
            placeholder="Preço Unitário (R$)"
            value={formData.preco}
            onChange={handleChange}
          />
          <input
            type="number"
            name="quantidadeEstoque"
            placeholder="Qtd em Estoque"
            value={formData.quantidadeEstoque}
            onChange={handleChange}
          />
        </div>

        {/* 2. Novo campo opcional de Fornecedor */}
        <div className="form-row">
          <select
            name="fornecedorId"
            value={formData.fornecedorId || ''}
            onChange={handleChange}
            style={{ flex: 1, padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="">Fornecedor / Parceiro (Opcional)...</option>
            {clientes?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
          <button type="submit" className="btn-primary">
            {produtoEmEdicaoId ? 'Salvar Alterações' : 'Cadastrar Produto'}
          </button>
          {produtoEmEdicaoId && (
            <button type="button" className="btn-action" onClick={cancelarEdicao}>
              Cancelar Edição
            </button>
          )}
        </div>
      </form>

      <hr className="divider" />

      <h2 className="section-title">Estoque de Produtos</h2>

      {loading ? (
        <p>Carregando produtos do estoque...</p>
      ) : (
        <div className="client-list">
          {produtos.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Nenhum produto em estoque no momento.</p>
          ) : (
            produtos.map((p) => {
              // 3. Busca o fornecedor pelo ID caso o produto tenha um vinculado
              const fornecedor = clientes?.find((c) => Number(c.id) === Number(p.fornecedorId));

              return (
                <div key={p.id} className="client-card">
                  <div className="client-info">
                    <strong>{p.nome}</strong> ({p.categoria || 'Geral'}) – R$ {Number(p.preco || 0).toFixed(2)} | <strong>Qtd:</strong> {p.quantidadeEstoque} un.
                    {fornecedor && (
                      <span style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>
                        📦 Fornecedor: {fornecedor.nome}
                      </span>
                    )}
                  </div>
                  <div className="client-actions">
                    <button 
                      className="btn-action btn-edit" 
                      onClick={() => prepararEdicao(p)}
                    >
                      Editar
                    </button>
                    <button 
                      className="btn-action btn-delete" 
                      onClick={() => excluirProduto(p.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}