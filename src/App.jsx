import React, { useState, useEffect } from 'react';
import './App.css';

import LoginView from './views/LoginView';
import ClientesView from './views/ClientesView';
import EquipamentosView from './views/EquipamentosView';
import ProdutosView from './views/ProdutosView';
import OrdensServicoView from './views/OrdensServicoView';
import RelatoriosView from './views/RelatoriosView';

import { useAuthController } from './controllers/useAuthController';

function App() {
  const { usuarioLogado, loginForm, erroLogin, handleChange, fazerLogin, fazerLogout } = useAuthController();
  const [activeTab, setActiveTab] = useState('ordens');

  // Se não estiver logado, exibe a tela de login (sem disparar requisições das views)
  if (!usuarioLogado) {
    return (
      <LoginView 
        loginForm={loginForm}
        erroLogin={erroLogin}
        handleChange={handleChange}
        fazerLogin={fazerLogin}
      />
    );
  }

  const isAdmin = usuarioLogado.perfil === 'admin';

  return (
    <div className="app-container">
      {/* Barra com informações do Usuário Logado */}
      <div className="user-bar">
        <span>
          👤 Usuário: <strong>{usuarioLogado.nome}</strong> ({isAdmin ? 'Administrador' : 'Técnico'})
        </span>
        <button onClick={fazerLogout} className="btn-logout">
          Sair / Logout
        </button>
      </div>

      <div className="header-title">
        <span>⚙️</span>
        <h1>SIGO - Sistema Integrado de Gestão de Ordens de Serviço</h1>
      </div>

      {/* Navegação por Abas Filtrada por Perfil */}
      <nav className="tabs-nav">
        {/* Ambos têm acesso a Ordens de Serviço (Agora em 1º lugar) */}
        <button
          className={`tab-btn ${activeTab === 'ordens' ? 'active' : ''}`}
          onClick={() => setActiveTab('ordens')}
        >
          📄 Ordens de Serviço
        </button>

        <button
          className={`tab-btn ${activeTab === 'produtos' ? 'active' : ''}`}
          onClick={() => setActiveTab('produtos')}
        >
          📦 Produtos / Estoque
        </button>

        {/* Se quiser o botão de Equipamentos para todos, adicione aqui: */}
        <button
          className={`tab-btn ${activeTab === 'equipamentos' ? 'active' : ''}`}
          onClick={() => setActiveTab('equipamentos')}
        >
          🛠️ Equipamentos
        </button>

        {/* Administrador vê Clientes */}
        {isAdmin && (
          <button
            className={`tab-btn ${activeTab === 'clientes' ? 'active' : ''}`}
            onClick={() => setActiveTab('clientes')}
          >
            👥 Parceiros e Fornecedores
          </button>
        )}

        {/* Administrador vê Relatórios */}
        {isAdmin && (
          <button
            className={`tab-btn ${activeTab === 'relatorios' ? 'active' : ''}`}
            onClick={() => setActiveTab('relatorios')}
          >
            📊 Visão Geral
          </button>
        )}
</nav>

      <main className="page-content">
        {activeTab === 'clientes' && isAdmin && <ClientesView user={usuarioLogado} />}
        {activeTab === 'equipamentos' && <EquipamentosView user={usuarioLogado} />}
        {activeTab === 'produtos' && <ProdutosView user={usuarioLogado} />}
        {activeTab === 'ordens' && <OrdensServicoView user={usuarioLogado} />}
        {activeTab === 'relatorios' && isAdmin && <RelatoriosView user={usuarioLogado} />}
      </main>
    </div>
  );
}

export default App;