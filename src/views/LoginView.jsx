import React from 'react';
import logoSigo from '../assets/logo-sigo.png';

export default function LoginView({ loginForm, erroLogin, handleChange, fazerLogin }) {
  return (
    <div className="login-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div 
        className="login-box" 
        style={{ 
          width: '100%',
          maxWidth: '420px',
          borderRadius: '16px',
          background: '#ffffff',
          boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
          textAlign: 'center'
        }}
      >
        {/* Topo Enxuto com Logo Cortando Espaços Mortos */}
        <div style={{ 
          width: '100%', 
          background: '#ffffff',
          paddingTop: '0.5rem',
          paddingBottom: '0rem',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden'
        }}>
          <img 
            src={logoSigo} 
            alt="SIGO Logo" 
            style={{ 
              width: '100%', 
              maxWidth: '360px',
              height: 'auto',
              transform: 'scale(1.35)', // Elimina o espaço vazio da arte original
              mixBlendMode: 'multiply',
              display: 'block',
              marginTop: '-15px',
              marginBottom: '-10px'
            }} 
          />
        </div>

        {/* Formulário de Login */}
        <div style={{ padding: '0.8rem 2.2rem 1.4rem 2.2rem' }}>
          <h2 style={{ fontSize: '1.2rem', color: '#0f172a', marginTop: 0, marginBottom: '0.2rem', fontWeight: 700 }}>
            Acesso ao Sistema
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 0, marginBottom: '1.2rem' }}>
            Identifique-se para gerenciar ordens de serviço
          </p>

          {erroLogin && (
            <div style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fca5a5',
              color: '#b91c1c',
              padding: '0.6rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              marginBottom: '1rem',
              fontWeight: 500
            }}>
              {erroLogin}
            </div>
          )}

          <form onSubmit={fazerLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.3rem' }}>
                Usuário
              </label>
              <input 
                type="text" 
                name="usuario"
                value={loginForm.usuario}
                onChange={handleChange}
                required
                style={{ 
                  width: '100%', 
                  padding: '0.75rem 0.9rem', 
                  borderRadius: '8px', 
                  border: '1px solid #cbd5e1', 
                  boxSizing: 'border-box',
                  fontSize: '0.95rem',
                  outline: 'none',
                  backgroundColor: '#f8fafc'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.3rem' }}>
                Senha
              </label>
              <input 
                type="password" 
                name="senha"
                value={loginForm.senha}
                onChange={handleChange}
                required
                style={{ 
                  width: '100%', 
                  padding: '0.75rem 0.9rem', 
                  borderRadius: '8px', 
                  border: '1px solid #cbd5e1', 
                  boxSizing: 'border-box',
                  fontSize: '0.95rem',
                  outline: 'none',
                  backgroundColor: '#f8fafc'
                }}
              />
            </div>

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ 
                marginTop: '0.4rem',
                padding: '0.8rem', 
                borderRadius: '8px', 
                fontWeight: 600, 
                fontSize: '0.95rem',
                cursor: 'pointer',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)'
              }}
            >
              Entrar
            </button>
          </form>

          <div style={{ marginTop: '1.4rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.8rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              SIGO &copy; {new Date().getFullYear()} &bull; Todos os direitos reservados
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}