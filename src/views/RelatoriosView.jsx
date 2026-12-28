import React from 'react';
import { useRelatorioController } from '../controllers/useRelatorioController';

export default function RelatoriosView({ user }) {
  const {
    loading,
    resumoKPIs,
    faturamentoPorTipo,
    topPecas,
    alertasEstoque,
    alertasAtraso = [], // <-- 1. Recebe a lista da controller
    agendaSemanal = []
  } = useRelatorioController(user);

  if (loading) {
    return <p style={{ padding: '1rem', color: '#94a3b8' }}>Carregando indicadores da visão geral...</p>;
  }

  return (
    <div>
      <h2 className="section-title">📊 Visão Geral — Operacional e Financeira</h2>

      {/* Agenda Semanal de O.S. Marcadas (Segunda a Sábado) */}
      <div className="report-section">
        <h3 className="report-subtitle">📅 Agenda da Semana (O.S. Marcadas)</h3>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: '12px',
          marginTop: '10px'
        }}>
          {agendaSemanal.map((dia) => (
            <div 
              key={dia.nome} 
              style={{ 
                border: '1px solid #334155', 
                borderRadius: '6px', 
                padding: '10px', 
                backgroundColor: dia.ehHoje ? '#172554' : '#1e293b',
                borderTop: dia.ehHoje ? '3px solid #3b82f6' : '3px solid #475569'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong style={{ color: '#f8fafc', fontSize: '0.9rem' }}>{dia.nome}</strong>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{dia.dataFormatada}</span>
              </div>

              {dia.ordens.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>
                  Nenhuma O.S. marcada
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {dia.ordens.map((os) => (
                    <div 
                      key={os.id} 
                      style={{ 
                        backgroundColor: '#0f172a', 
                        border: '1px solid #334155', 
                        borderRadius: '4px', 
                        padding: '8px',
                        fontSize: '0.8rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                        <span style={{ color: '#f1f5f9' }}>O.S. #{os.id}</span>
                        <span style={{ color: '#60a5fa' }}>{os.status}</span>
                      </div>
                      <div style={{ color: '#e2e8f0', marginTop: '3px' }}>
                        👤 {os.clienteNome}
                      </div>
                      <div style={{ color: '#cbd5e1' }}>
                        💻 {os.equipamentoNome}
                      </div>
                      {os.descricaoProblema && (
                        <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '3px' }}>
                          {os.descricaoProblema}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Grid de Cards KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card border-green">
          <span className="kpi-title">Faturamento Concluído</span>
          <span className="kpi-value">R$ {(resumoKPIs?.faturamentoTotal || 0).toFixed(2)}</span>
        </div>

        <div className="kpi-card border-blue">
          <span className="kpi-title">Total de O.S.</span>
          <span className="kpi-value">{resumoKPIs?.totalOS || 0}</span>
        </div>

        <div className="kpi-card border-amber">
          <span className="kpi-title">O.S. Abertas</span>
          <span className="kpi-value">{resumoKPIs?.qtdAbertas || 0}</span>
        </div>

        <div className="kpi-card border-cyan">
          <span className="kpi-title">O.S. Concluídas</span>
          <span className="kpi-value">{resumoKPIs?.qtdConcluidas || 0}</span>
        </div>
      </div>

      {/* 2. Novo Alerta: Ordens de Serviço em Aberto com Data Anterior a Hoje */}
      {alertasAtraso && alertasAtraso.length > 0 && (
        <div className="alert-box" style={{ borderLeft: '4px solid #ef4444' }}>
          <h3 className="alert-title">
            ⏰ Atenção: Ordens de Serviço em Aberto com Data Atrasada ({alertasAtraso.length})
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '4px' }}>
            As O.S. abaixo estão pendentes com data anterior a hoje. Recomenda-se reagendar a data ou concluir o atendimento:
          </p>
          <ul style={{ paddingLeft: '20px', marginTop: '8px', fontSize: '0.9rem' }}>
            {alertasAtraso.map((os) => (
              <li key={os.id} style={{ marginBottom: '4px' }}>
                <strong>O.S. #{os.id}</strong> — {os.clienteNome} ({os.equipamentoNome}): prevista para{' '}
                <strong>{os.dataFormatada}</strong>{' '}
                <span style={{ color: '#f87171', fontWeight: 'bold' }}>
                  [{os.diasAtraso} {os.diasAtraso === 1 ? 'dia' : 'dias'} em atraso]
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Alerta de Peças em Estoque Baixo/Esgotado */}
      {alertasEstoque && alertasEstoque.length > 0 && (
        <div className="alert-box">
          <h3 className="alert-title">⚠️ Atenção: Peças com Estoque Baixo ou Esgotado</h3>
          <ul style={{ paddingLeft: '20px', marginTop: '6px', fontSize: '0.9rem' }}>
            {alertasEstoque.map((item) => (
              <li key={item.id} style={{ marginBottom: '4px' }}>
                <strong>{item.descricao}</strong>: apenas <strong>{item.quantidade}</strong> unidade(s) restante(s).
                {item.quantidade === 0 && <span style={{ color: '#f87171', fontWeight: 'bold' }}> [ESGOTADO]</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tabela: Faturamento por Tipo de Serviço */}
      <div className="report-section">
        <h3 className="report-subtitle">🚘 Faturamento por Tipo de Serviço</h3>
        <table className="report-table">
          <thead>
            <tr>
              <th>Tipo de Serviço</th>
              <th>Qtd. O.S. Concluídas</th>
              <th>Total Faturado (R$)</th>
            </tr>
          </thead>
          <tbody>
            {!faturamentoPorTipo || faturamentoPorTipo.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ color: '#94a3b8' }}>Nenhuma O.S. finalizada até o momento.</td>
              </tr>
            ) : (
              faturamentoPorTipo.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.tipo}</td>
                  <td>{item.qtd}</td>
                  <td>R$ {(item.total || 0).toFixed(2)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Tabela: Top Peças / Produtos Mais Utilizados */}
      <div className="report-section">
        <h3 className="report-subtitle">🔝 Top Peças / Produtos Mais Utilizados</h3>
        <table className="report-table">
          <thead>
            <tr>
              <th>Produto / Peça</th>
              <th>Qtd. em Estoque</th>
              <th>Total Gerado (R$)</th>
            </tr>
          </thead>
          <tbody>
            {!topPecas || topPecas.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ color: '#94a3b8' }}>Nenhum produto cadastrado.</td>
              </tr>
            ) : (
              topPecas.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.nome}</td>
                  <td>{item.qtd}</td>
                  <td>R$ {(item.total || 0).toFixed(2)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}