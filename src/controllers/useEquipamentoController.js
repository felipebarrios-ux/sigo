import { useState, useEffect } from 'react';
import { EquipamentoModel } from '../models/EquipamentoModel';
import { ClienteModel } from '../models/ClienteModel';

export function useEquipamentoController(user) {
  const [equipamentos, setEquipamentos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [equipamentoEmEdicaoId, setEquipamentoEmEdicaoId] = useState(null);
  
  const [formData, setFormData] = useState({
    nome: '',
    tipo: '',
    marca: '',
    modelo: '',
    numeroSerie: '',
    clienteId: '',
  });

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [dadosEquip, dadosCli] = await Promise.all([
        EquipamentoModel.listarTodos(),
        ClienteModel.listarTodos(),
      ]);
      setEquipamentos(dadosEquip);
      setClientes(dadosCli);
    } catch (err) {
      console.error('Erro ao carregar dados de equipamentos/clientes:', err);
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

  const prepararEdicao = (equipamento) => {
    setEquipamentoEmEdicaoId(equipamento.id);
    setFormData({
      nome: equipamento.nome || '',
      tipo: equipamento.tipo || '',
      marca: equipamento.marca || '',
      modelo: equipamento.modelo || '',
      numeroSerie: equipamento.numeroSerie || '',
      clienteId: equipamento.clienteId ? String(equipamento.clienteId) : '',
    });
  };

  const cancelarEdicao = () => {
    setEquipamentoEmEdicaoId(null);
    setFormData({
      nome: '',
      tipo: '',
      marca: '',
      modelo: '',
      numeroSerie: '',
      clienteId: '',
    });
  };

  const salvarEquipamento = async (e) => {
    e.preventDefault();
    if (!formData.nome.trim()) {
      alert('Informe o nome/descrição do equipamento.');
      return;
    }

    try {
      const dadosParaSalvar = {
        ...formData,
        clienteId: formData.clienteId ? parseInt(formData.clienteId, 10) : null,
      };

      if (equipamentoEmEdicaoId) {
        await EquipamentoModel.atualizar(equipamentoEmEdicaoId, dadosParaSalvar);
        alert('Equipamento atualizado com sucesso!');
      } else {
        await EquipamentoModel.cadastrar(dadosParaSalvar);
        alert('Equipamento cadastrado com sucesso!');
      }

      cancelarEdicao();
      await carregarDados();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar equipamento no banco de dados.');
    }
  };

  const excluirEquipamento = async (id) => {
    if (!id) {
      alert('ID inválido para exclusão.');
      return;
    }

    if (!window.confirm('Deseja excluir este equipamento?')) return;
    
    try {
      await EquipamentoModel.excluir(id);
      await carregarDados();
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir equipamento.');
    }
  };

  return {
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
  };
}