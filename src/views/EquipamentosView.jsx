import React from 'react';
import { useEquipamentoController } from '../controllers/useEquipamentoController';

export default function EquipamentosView({ user }) {
  const {
    equipamentos,
    clientes,
    loading,
    formData,
    equipamentoEmEdicaoId,
    handleChange,
    salvarEquipamento,
    prepararEdicao,
    cancelarEdicao,
    excluirEquipamento,
  } = useEquipamentoController(user);

  return (
    <div>
      <h2 className="section-title">
        {equipamentoEmEdicaoId ? 'Editar Equipamento' : 'Cadastro de Equipamento'}
      </h2>

      <form className="client-form" onSubmit={salvarEquipamento}>
        <div className="form-row">
          <input
            type="text"
            name="nome"
            placeholder="Nome / Identificação do Equipamento"
            value={formData.nome}
            onChange={handleChange}
          />
          <input
            type="text"
            name="tipo"
            placeholder="Tipo (ex: Impressora, Nobreak)"
            value={formData.tipo}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <input
            type="text"
            name="marca"
            placeholder="Marca"
            value={formData.marca}
            onChange={handleChange}
          />
          <input
            type="text"
            name="modelo"
            placeholder="Modelo"
            value={formData.modelo}
            onChange={handleChange}
          />
          <input
            type="text"
            name="numeroSerie"
            placeholder="Número de Série"
            value={formData.numeroSerie}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <select
            name="clienteId"
            value={formData.clienteId}
            onChange={handleChange}
            style={{ flex: 1, padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="">Selecione o Parceiro / Proprietário...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
          <button type="submit" className="btn-primary">
            {equipamentoEmEdicaoId ? 'Salvar Alterações' : 'Cadastrar Equipamento'}
          </button>
          {equipamentoEmEdicaoId && (
            <button type="button" className="btn-action" onClick={cancelarEdicao}>
              Cancelar Edição
            </button>
          )}
        </div>
      </form>

      <hr className="divider" />

      <h2 className="section-title">Equipamentos Cadastrados</h2>

      {loading ? (
        <p>Carregando equipamentos...</p>
      ) : (
        <div className="client-list">
          {equipamentos.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Nenhum equipamento cadastrado no momento.</p>
          ) : (
            equipamentos.map((eq) => {
              const clienteDono = clientes.find((c) => Number(c.id) === Number(eq.clienteId));

              return (
                <div key={eq.id} className="client-card">
                  <div className="client-info">
                    <strong>{eq.nome}</strong> ({eq.tipo}) – {eq.marca} / {eq.modelo} | N/S: {eq.numeroSerie}
                    {clienteDono && (
                      <span style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>
                        👤 Parceiro / Proprietário: {clienteDono.nome}
                      </span>
                    )}
                  </div>
                  <div className="client-actions">
                    <button
                      className="btn-action btn-edit"
                      onClick={() => prepararEdicao(eq)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn-action btn-delete"
                      onClick={() => excluirEquipamento(eq.id)}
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