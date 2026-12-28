import React, { useState } from 'react';
import { useOrdemServicoController } from '../controllers/useOrdemServicoController';

export default function OrdensServicoView({ user }) {
  const {
    ordens,
    clientes,
    equipamentos,
    produtos,
    loading,
    formData,
    osEmEdicaoId,
    handleChange,
    salvarOS,
    prepararEdicao,
    cancelarEdicao,
    excluirOS,
  } = useOrdemServicoController(user);

  // Formata YYYY-MM-DD para DD/MM/YYYY na exibição da lista
  const formatarDataBR = (dataISO) => {
    if (!dataISO) return '';
    const [ano, mes, dia] = dataISO.split('T')[0].split('-');
    return `${dia}/${mes}/${ano}`;
  };

const getStatusColor = (status) => {
    const texto = String(status || '').toLowerCase();

    if (texto.includes('conclu')) return '#16a34a';    // Verde
    if (texto.includes('cancel')) return '#dc2626';    // Vermelho
    if (texto.includes('andamento')) return '#ca8a04'; // Amarelo
    if (texto.includes('aguardando') || texto.includes('peca') || texto.includes('peça')) {
      return '#f97316'; // Laranja
    }

    return '#0369a1'; // Azul ('Em aberto')
  };

  // Estado para controlar a ordenação: 'id_asc' (padrão), 'id_desc' ou 'data_desc'
  const [ordenacao, setOrdenacao] = useState('data_desc'); // Já começa pelas mais novas, se preferir

  // Cria uma cópia da lista para ordenar sem modificar o array original
  const ordensOrdenadas = [...ordens].sort((a, b) => {
    if (ordenacao === 'data_desc') {
      // Ordena pela DataAbertura (mais recentes primeiro); usa Id como desempate
      const dataA = a.dataAbertura ? new Date(a.dataAbertura).getTime() : 0;
      const dataB = b.dataAbertura ? new Date(b.dataAbertura).getTime() : 0;
      return dataB - dataA || b.id - a.id;
    }
    if (ordenacao === 'id_desc') {
      return b.id - a.id; // O.S. maior primeiro
    }
    return a.id - b.id; // 'id_asc': ordem crescente de O.S. (#1, #2, #3...)
  });

  return (
    <div>
      <h2 className="section-title">
        {osEmEdicaoId ? 'Editar Ordem de Serviço (O.S.)' : 'Abertura de Ordem de Serviço (O.S.)'}
      </h2>

      <form className="client-form" onSubmit={salvarOS}>
        {/* Linha 1: Parceiro/Cliente e Equipamento */}
        <div className="form-row" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <select
            name="clienteId"
            value={formData.clienteId}
            onChange={handleChange}
            style={{ flex: '1 1 200px', minWidth: 0, padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="">Selecione o Cliente / Parceiro...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome} {c.cpfCnpj ? `(${c.cpfCnpj})` : ''}
              </option>
            ))}
          </select>

          <select
            name="equipamentoId"
            value={formData.equipamentoId}
            onChange={handleChange}
            style={{ flex: '1 1 200px', minWidth: 0, padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="">Selecione o Equipamento (Opcional)...</option>
            {equipamentos.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.nome} ({eq.modelo})
              </option>
            ))}
          </select>
        </div>

        {/* Linha 2: Produto/Peça Opcional + Data Marcada */}
        <div className="form-row" style={{ display: 'flex', gap: '10px', marginTop: '0.8rem', flexWrap: 'wrap' }}>
          <select
            name="produtoId"
            value={formData.produtoId}
            onChange={handleChange}
            style={{ flex: '2 1 240px', minWidth: 0, padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="">Selecione o Produto / Peça (Opcional)...</option>
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} - R$ {Number(p.preco || 0).toFixed(2)} (Estoque: {p.quantidadeEstoque})
              </option>
            ))}
          </select>

          <div style={{ flex: '1 1 180px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <label htmlFor="dataMarcada" style={{ fontSize: '0.85rem', color: '#475569', whiteSpace: 'nowrap' }}>
              📅 Data Marcada:
            </label>
            <input
              id="dataMarcada"
              type="date"
              name="dataMarcada"
              min={new Date().toLocaleDateString('en-CA')}
              value={formData.dataMarcada || ''}
              onChange={handleChange}
              style={{ flex: 1, minWidth: 0, padding: '0.55rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>
        </div>

        {/* Linha 3: Descrição, Valor e Status */}
        <div className="form-row" style={{ display: 'flex', gap: '10px', marginTop: '0.8rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            name="descricaoProblema"
            placeholder="Descrição do Problema / Defeito Relatado"
            style={{ flex: '2 1 220px', minWidth: 0, padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }}
            value={formData.descricaoProblema}
            onChange={handleChange}
          />
          <input
            type="number"
            step="0.01"
            name="valorTotal"
            placeholder="Valor Estimado (R$)"
            style={{ flex: '1 1 130px', minWidth: 0, padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }}
            value={formData.valorTotal}
            onChange={handleChange}
          />
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            style={{ flex: '1 1 130px', minWidth: 0, padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="Em aberto">Em aberto</option>
            <option value="Em andamento">Em andamento</option>
            <option value="Aguardando peca">Aguardando peça</option>
            <option value="Concluida">Concluída</option>
            <option value="Cancelada">Cancelada</option>
          </select>
        </div>
          <div className="form-buttons">
            <button type="submit" className="btn-primary">
              {osEmEdicaoId ? 'Salvar Alterações' : 'Abrir Ordem de Serviço'}
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={cancelarEdicao}
            >
              {osEmEdicaoId ? 'Cancelar Edição' : 'Limpar Campos'}
            </button>
          </div>
      </form>

      <hr className="divider" />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '1rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>Ordens de Serviço Registradas</h2>

        <button
          type="button"
          className="btn-action"
          onClick={() =>
            setOrdenacao((prev) => (prev === 'data_desc' ? 'id_asc' : 'data_desc'))
          }
          style={{
            padding: '0.5rem 0.9rem',
            borderRadius: '6px',
            cursor: 'pointer',
            backgroundColor: '#334155', // Fundo cinza-escuro/azul-ardósia
            color: '#ffffff',           // Texto branco bem legível
            fontWeight: '600',
            border: 'none',
          }}
        >
          {ordenacao === 'data_desc'
            ? '📅 Ordem: Mais Recentes Primeiro'
            : '🔢 Ordem: Número da O.S. (1 → 9)'}
        </button>
      </div>

      {loading ? (
        <p>Carregando ordens de serviço...</p>
      ) : (
        <div className="client-list">
          {ordensOrdenadas.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Nenhuma O.S. cadastrada no momento.</p>
          ) : (
            ordensOrdenadas.map((os) => {
              // ... resto do código do card continua igual
              const clienteDono = clientes.find((c) => Number(c.id) === Number(os.clienteId));
              const equipamentoDono = equipamentos.find((e) => Number(e.id) === Number(os.equipamentoId));
              const produtoAssociado = produtos.find((p) => Number(p.id) === Number(os.produtoId));

              return (
                <div key={os.id} className="client-card">
                  <div className="client-info">
                    <strong>O.S. #{os.id}</strong> – Status: <span style={{ color: getStatusColor(os.status), fontWeight: 'bold' }}>{os.status}</span> | Valor: R$ {Number(os.valorTotal || 0).toFixed(2)}
                    {os.dataMarcada && (
                      <> | 📅 <strong>Agendada:</strong> {formatarDataBR(os.dataMarcada)}</>
                    )}
                    <br />
                    👤 <strong>Cliente / Parceiro:</strong> {clienteDono ? clienteDono.nome : 'Não identificado'}
                      {equipamentoDono && (
                        <> | 💻 <strong>Equipamento:</strong> {equipamentoDono.nome}</>
                      )}
                    <br />
                    <small style={{ color: '#64748b' }}>Problema: {os.descricaoProblema || 'Sem descrição'}</small>
                  </div>
                  <div className="client-actions">
                    <button
                      className="btn-action btn-edit"
                      onClick={() => prepararEdicao(os)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn-action btn-delete"
                      onClick={() => excluirOS(os.id)}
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