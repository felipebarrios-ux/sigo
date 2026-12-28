import { useState, useEffect } from 'react';
import { OrdemServicoModel } from '../models/OrdemServicoModel';
import { ClienteModel } from '../models/ClienteModel';
import { EquipamentoModel } from '../models/EquipamentoModel';
import { ProdutoModel } from '../models/ProdutoModel';

export function useOrdemServicoController(user) {
  const [ordens, setOrdens] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [osEmEdicaoId, setOsEmEdicaoId] = useState(null);

  const [formData, setFormData] = useState({
    clienteId: '',
    equipamentoId: '',
    produtoId: '',
    descricaoProblema: '',
    valorTotal: '',
    status: 'Em aberto',
    dataMarcada: '',
  });

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [dadosOs, dadosCli, dadosEq, dadosProd] = await Promise.all([
        OrdemServicoModel.listarTodas(),
        ClienteModel.listarTodos(),
        EquipamentoModel.listarTodos(),
        ProdutoModel.listarTodos(),
      ]);
      setOrdens(dadosOs);
      setClientes(dadosCli);
      setEquipamentos(dadosEq);
      setProdutos(dadosProd);
    } catch (err) {
      console.error('Erro ao carregar dados de OS:', err);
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

    setFormData((prev) => {
      const novoForm = { ...prev, [name]: value };

      // Ao escolher um produto no select, preenche/soma automaticamente o preço e a descrição
      if (name === 'produtoId' && value) {
        const prodEncontrado = produtos.find((p) => Number(p.id) === Number(value));
        if (prodEncontrado) {
          novoForm.valorTotal = String(prodEncontrado.preco || '');
          if (!prev.descricaoProblema) {
            novoForm.descricaoProblema = `Uso/Troca de peça: ${prodEncontrado.nome}`;
          }
        }
      }

      return novoForm;
    });
  };

  const prepararEdicao = (os) => {
    setOsEmEdicaoId(os.id);
    setFormData({
      clienteId: os.clienteId ? String(os.clienteId) : '',
      equipamentoId: os.equipamentoId ? String(os.equipamentoId) : '',
      produtoId: '',
      descricaoProblema: os.descricaoProblema || '',
      valorTotal: os.valorTotal !== undefined ? String(os.valorTotal) : '',
      status: os.status || 'Em aberto',
      dataMarcada: os.dataMarcada ? os.dataMarcada.split('T')[0] : '',
    });
  };

  const cancelarEdicao = () => {
    setOsEmEdicaoId(null);
    setFormData({
      clienteId: '',
      equipamentoId: '',
      produtoId: '',
      descricaoProblema: '',
      valorTotal: '',
      status: 'Em aberto',
      dataMarcada: '',
    });
  };

    const salvarOS = async (e) => {
      e.preventDefault();

      // Agora exige apenas o cliente
      if (!formData.clienteId) {
        alert('Selecione um cliente para a O.S.');
        return;
      }

      // Validação de data retroativa (permite manter data antiga apenas se estiver editando uma O.S. sem alterar a data)
      if (formData.dataMarcada) {
        const hoje = new Date();
        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, '0');
        const dia = String(hoje.getDate()).padStart(2, '0');
        const dataAtualFormatada = `${ano}-${mes}-${dia}`;

        if (formData.dataMarcada < dataAtualFormatada) {
          alert('A data marcada não pode ser anterior à data atual.');
          return;
        }
      }

      try {
          const dadosParaSalvar = {
            clienteId: parseInt(formData.clienteId, 10),
            // Se houver equipamento selecionado, converte para inteiro; senão, envia null
            equipamentoId: formData.equipamentoId ? parseInt(formData.equipamentoId, 10) : null,
            descricaoProblema: formData.descricaoProblema,
            status: formData.status,
            valorTotal: parseFloat(formData.valorTotal) || 0,
            dataMarcada: formData.dataMarcada || null,
          };

          if (osEmEdicaoId) {
            await OrdemServicoModel.atualizar(osEmEdicaoId, dadosParaSalvar);
            alert('Ordem de Serviço atualizada com sucesso!');
          } else {
            await OrdemServicoModel.cadastrar(dadosParaSalvar);
            alert('Ordem de Serviço criada com sucesso!');
          }

          cancelarEdicao();
          await carregarDados();
        } catch (err) {
          console.error(err);
          alert('Erro ao salvar Ordem de Serviço.');
        }
      };

  const excluirOS = async (id) => {
    if (!id) return;
    if (!window.confirm('Deseja cancelar/excluir esta O.S.?')) return;

    try {
      await OrdemServicoModel.excluir(id);
      await carregarDados();
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir a O.S.');
    }
  };

  return {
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
  };
}