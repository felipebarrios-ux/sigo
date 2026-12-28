# SIGO — Sistema Integrado de Gestão de Ordens de Serviço (Desktop)

O **SIGO** foi desenvolvido originalmente no contexto do Projeto Integrador para resolver um problema real de uma empresa parceira: a dificuldade em gerar, acompanhar e manter **ordens de serviço (O.S.)** de forma centralizada, além de permitir que os técnicos em campo acessassem essas informações diretamente pelo celular.

Este repositório contém a **versão Desktop** da aplicação, voltada para o controle operacional, administrativo e acompanhamento de indicadores.

## ⚙️ Principais Funcionalidades
* Gestão de clientes, equipamentos, produtos e estoque.
* Criação, controle e acompanhamento de Ordens de Serviço (O.S.).
* Painel de relatórios com visão operacional, financeira, agenda semanal de O.S. marcadas e alertas (estoque e atrasos).
* Integração com o aplicativo mobile (**SIGO App**), garantindo que o técnico visualize as informações atualizadas em campo.

## 🏗️ Arquitetura e Tecnologias
* **Front-end / Desktop:** React, Vite e Electron.
* **Banco de Dados:** Estruturado com suporte tanto para execução **local/offline** (ideal para ambientes sem internet estável) quanto para sincronização **online** em nuvem (Turso).

## 🚀 Como rodar localmente
```bash
# 1. Instale as dependências
npm install

# 2. Inicie o ambiente de desenvolvimento
npm run dev
