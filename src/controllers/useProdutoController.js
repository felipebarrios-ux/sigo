import { useState, useEffect } from 'react';
import { ProdutoModel } from '../models/ProdutoModel';
import { ClienteModel } from '../models/ClienteModel'; // 1. Importe o ClienteModel

export function useProdutoController(user) {
  const [produtos, setProdutos] = useState([]);
  const [clientes, setClientes] = useState([]); // 2. Estado para listar parceiros/fornecedores
  const [loading, setLoading] = useState(false);
  const [produtoEmEdicaoId, setProdutoEmEdicaoId] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    categoria: '',
    preco: '',
    quantidadeEstoque: '',
    fornecedorId: '', // 3. Campo opcional inicializado
  });

  const carregarDados = async () => {
    setLoading(true);
    try {
      // Busca produtos e parceiros/fornecedores ao mesmo tempo
      const [dadosProdutos, dadosClientes] = await Promise.all([
        ProdutoModel.listarTodos(),
        ClienteModel.listarTodos(),
      ]);
      setProdutos(dadosProdutos);
      setClientes(dadosClientes);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      carregarDados();
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const prepararEdicao = (produto) => {
    setProdutoEmEdicaoId(produto.id);
    setFormData({
      nome: produto.nome || '',
      categoria: produto.categoria || '',
      preco: produto.preco !== undefined ? String(produto.preco) : '',
      quantidadeEstoque: produto.quantidadeEstoque !== undefined ? String(produto.quantidadeEstoque) : '',
      fornecedorId: produto.fornecedorId ? String(produto.fornecedorId) : '', // Carrega o fornecedor se existir
    });
  };

  const cancelarEdicao = () => {
    setProdutoEmEdicaoId(null);
    setFormData({
      nome: '',
      categoria: '',
      preco: '',
      quantidadeEstoque: '',
      fornecedorId: '', // Reseta o campo
    });
  };

  const salvarProduto = async (e) => {
    e.preventDefault();
    if (!formData.nome.trim()) {
      alert('Informe o nome do produto.');
      return;
    }

    try {
      const dadosParaSalvar = {
        ...formData,
        preco: parseFloat(formData.preco) || 0,
        quantidadeEstoque: parseInt(formData.quantidadeEstoque, 10) || 0,
        // 4. Se não selecionou fornecedor, envia null; se selecionou, converte para número (ou remova o Number() se seus IDs forem strings/UUID)
        fornecedorId: formData.fornecedorId ? Number(formData.fornecedorId) : null,
      };

      if (produtoEmEdicaoId) {
        await ProdutoModel.atualizar(produtoEmEdicaoId, dadosParaSalvar);
        alert('Produto atualizado com sucesso!');
      } else {
        await ProdutoModel.cadastrar(dadosParaSalvar);
        alert('Produto cadastrado com sucesso!');
      }

      cancelarEdicao();
      await carregarDados();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar produto no banco de dados.');
    }
  };

  const excluirProduto = async (id) => {
    if (!id) {
      alert('ID inválido para exclusão.');
      return;
    }

    if (!window.confirm('Deseja excluir este produto?')) return;

    try {
      await ProdutoModel.excluir(id);
      await carregarDados();
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir produto.');
    }
  };

  return {
    produtos,
    clientes, // Exportado para a ProdutosView montar o <select> e exibir o nome
    loading,
    formData,
    produtoEmEdicaoId,
    handleChange,
    salvarProduto,
    prepararEdicao,
    cancelarEdicao,
    excluirProduto,
  };
}