import { useState, useEffect, useRef } from 'react';
import { ClienteModel } from '../models/ClienteModel';

// Formata CPF (000.000.000-00) ou CNPJ (00.000.000/0000-00)
const formatarCpfCnpj = (valor) => {
  const numeros = valor.replace(/\D/g, '').slice(0, 14);
  if (numeros.length <= 11) {
    return numeros
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return numeros
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
};

// Formata Telefone: (00) 00000-0000 ou (00) 0000-0000
const formatarTelefone = (valor) => {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);
  if (numeros.length <= 10) {
    return numeros
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return numeros
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
};

// Formata CEP: 00000-000
const formatarCep = (valor) => {
  return valor
    .replace(/\D/g, '')
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, '$1-$2');
};

export function useClienteController(user) {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [clienteEmEdicaoId, setClienteEmEdicaoId] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    cpfCnpj: '',
    telefone: '',
    email: '',
    cep: '',
    endereco: '',
    lgpd: false,
  });

  // ✅ Agora dentro do useClienteController
  const ultimoCepConsultado = useRef('');

  const buscarCep = async (cepDigitado) => {
    const cepLimpo = String(cepDigitado || '').replace(/\D/g, '');

    if (cepLimpo.length !== 8) {
      ultimoCepConsultado.current = '';
      return;
    }

    if (ultimoCepConsultado.current === cepLimpo) return;
    ultimoCepConsultado.current = cepLimpo;

    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await resposta.json();

      if (dados.erro) {
        alert('CEP não encontrado.');
        return;
      }

      const enderecoFormatado = `${dados.logradouro}, ${dados.bairro} - ${dados.localidade}/${dados.uf}`;

      setFormData((prev) => ({
        ...prev,
        endereco: enderecoFormatado,
      }));
    } catch (err) {
      console.error('Erro ao buscar CEP:', err);
    }
  };

  const carregarClientes = async () => {
    setLoading(true);
    try {
      const dados = await ClienteModel.listarTodos();
      setClientes(dados);
    } catch (err) {
      console.error('Erro ao carregar clientes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      carregarClientes();
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let valorFinal = type === 'checkbox' ? checked : value;

    if (name === 'cpfCnpj') valorFinal = formatarCpfCnpj(value);
    if (name === 'telefone') valorFinal = formatarTelefone(value);
    if (name === 'cep') valorFinal = formatarCep(value);

    setFormData((prev) => ({
      ...prev,
      [name]: valorFinal,
    }));
  };

  const prepararEdicao = (cliente) => {
    setClienteEmEdicaoId(cliente.id);
    // Evita que busque o CEP antigo ao abrir a edição
    ultimoCepConsultado.current = String(cliente.cep || '').replace(/\D/g, '');
    setFormData({
      nome: cliente.nome || '',
      cpfCnpj: formatarCpfCnpj(cliente.cpfCnpj || ''),
      telefone: formatarTelefone(cliente.telefone || ''),
      email: cliente.email || '',
      cep: formatarCep(cliente.cep || ''),
      endereco: cliente.endereco || '',
      lgpd: Boolean(cliente.lgpd),
    });
  };

  const cancelarEdicao = () => {
    setClienteEmEdicaoId(null);
    ultimoCepConsultado.current = '';
    setFormData({
      nome: '',
      cpfCnpj: '',
      telefone: '',
      email: '',
      cep: '',
      endereco: '',
      lgpd: false,
    });
  };

  const cadastrarCliente = async (e) => {
    e.preventDefault();
    if (!formData.nome.trim()) {
      alert('Informe o nome do parceiro/fornecedor.');
      return;
    }

    try {
      if (clienteEmEdicaoId) {
        await ClienteModel.atualizar(clienteEmEdicaoId, formData);
        alert('Parceiro/Fornecedor atualizado com sucesso!');
      } else {
        await ClienteModel.cadastrar(formData);
        alert('Parceiro/Fornecedor cadastrado com sucesso!');
      }

      cancelarEdicao();
      await carregarClientes();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar registro no banco de dados.');
    }
  };

  const excluirCliente = async (id) => {
    if (!id) {
      alert('ID inválido para exclusão.');
      return;
    }

    if (!window.confirm('Deseja realmente excluir este parceiro/fornecedor?')) return;

    try {
      await ClienteModel.excluir(id);
      alert('Registro excluído com sucesso!');
      await carregarClientes();
    } catch (err) {
      console.error('Erro ao tentar excluir cliente:', err);

      const ehErroFK =
        err.message?.includes('FOREIGN KEY') ||
        err.message?.includes('CONSTRAINT') ||
        err.cause?.message?.includes('FOREIGN KEY');

      if (ehErroFK) {
        alert(
          '⚠️ Não é possível excluir este parceiro/fornecedor!\n\n' +
          'Existem Equipamentos ou Ordens de Serviço vinculados a ele. ' +
          'Para excluí-lo, remova primeiro os registros associados.'
        );
      } else {
        alert('Erro ao excluir registro. Verifique o console para mais detalhes.');
      }
    }
  };

  return {
    clientes,
    loading,
    formData,
    clienteEmEdicaoId,
    handleChange,
    cadastrarCliente,
    prepararEdicao,
    cancelarEdicao,
    excluirCliente,
    buscarCep,
  };
}