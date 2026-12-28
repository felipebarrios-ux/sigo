import { useState } from 'react';
import { UsuarioModel } from '../models/UsuarioModel';

// Gera o Hash SHA-256 usando a API nativa do navegador (idêntico ao expo-crypto)
async function gerarHashSenha(senha) {
  const encoder = new TextEncoder();
  const data = encoder.encode(senha);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function useAuthController() {
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [loginForm, setLoginForm] = useState({ usuario: '', senha: '' });
  const [erroLogin, setErroLogin] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  };

  const fazerLogin = async (e) => {
    if (e) e.preventDefault();
    setErroLogin('');

    try {
      // Converte a senha para SHA-256 antes de enviar ao banco
      const senhaHash = await gerarHashSenha(loginForm.senha);
      const user = await UsuarioModel.buscarPorCredenciais(loginForm.usuario, senhaHash);
      
      if (!user) {
        setErroLogin('Usuário ou senha incorretos.');
        return;
      }

      setUsuarioLogado(user);
    } catch (err) {
      console.error(err);
      setErroLogin('Falha ao conectar no banco de dados.');
    }
  };

  const fazerLogout = () => {
    setUsuarioLogado(null);
    setLoginForm({ usuario: '', senha: '' });
  };

  return {
    usuarioLogado,
    loginForm,
    erroLogin,
    handleChange,
    fazerLogin,
    fazerLogout,
  };
}