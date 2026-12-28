import { useState, useEffect } from 'react';
import { OrdemServicoModel } from '../models/OrdemServicoModel';
import { ProdutoModel } from '../models/ProdutoModel';
import { EquipamentoModel } from '../models/EquipamentoModel';
import { ClienteModel } from '../models/ClienteModel'; // 1. Importado para exibir o nome do parceiro na agenda

// Função auxiliar para montar Segunda a Sábado da semana atual
const montarAgendaDaSemana = (ordens, clientes, equipamentos) => {
  const nomesDias = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const hoje = new Date();
  const diaSemanaAtual = hoje.getDay(); // 0 = Dom, 1 = Seg, ..., 6 = Sáb

  // Calcula a segunda-feira desta semana
  const diffParaSegunda = diaSemanaAtual === 0 ? -6 : 1 - diaSemanaAtual;
  const segundaFeira = new Date(hoje);
  segundaFeira.setDate(hoje.getDate() + diffParaSegunda);

  const formatarISO = (data) => {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  };

  const hojeISO = formatarISO(hoje);

  return nomesDias.map((nome, index) => {
    const dataDia = new Date(segundaFeira);
    dataDia.setDate(segundaFeira.getDate() + index);

    const dataISO = formatarISO(dataDia); // Ex: "2026-11-18"
    const dataFormatada = `${String(dataDia.getDate()).padStart(2, '0')}/${String(dataDia.getMonth() + 1).padStart(2, '0')}`;

    // Filtra as O.S. marcadas para este dia (aceita tanto 'YYYY-MM-DD' quanto ISO completo)
    const ordensDoDia = ordens
      .filter((os) => os.dataMarcada && os.dataMarcada.startsWith(dataISO))
      .map((os) => {
        const cliente = clientes.find((c) => Number(c.id) === Number(os.clienteId));
        const equipamento = equipamentos.find((e) => Number(e.id) === Number(os.equipamentoId));
        return {
          ...os,
          clienteNome: cliente ? cliente.nome : 'Não identificado',
          equipamentoNome: equipamento ? equipamento.nome : 'Não identificado',
        };
      });

    return {
      nome,
      dataISO,
      dataFormatada,
      ehHoje: dataISO === hojeISO,
      ordens: ordensDoDia,
    };
  });
};

export function useRelatorioController(user) {
  const [loading, setLoading] = useState(false);
  const [resumoKPIs, setResumoKPIs] = useState({
    faturamentoTotal: 0,
    totalOS: 0,
    qtdAbertas: 0,
    qtdConcluidas: 0,
  });
  const [faturamentoPorTipo, setFaturamentoPorTipo] = useState([]);
  const [topPecas, setTopPecas] = useState([]);
  const [alertasEstoque, setAlertasEstoque] = useState([]);
  const [alertasAtraso, setAlertasAtraso] = useState([]);
  const [agendaSemanal, setAgendaSemanal] = useState([]); // 2. Novo estado da agenda

  const carregarRelatorios = async () => {
    setLoading(true);
    try {
      const [ordens, produtos, equipamentos, clientes] = await Promise.all([
        OrdemServicoModel.listarTodas(),
        ProdutoModel.listarTodos(),
        EquipamentoModel.listarTodos(),
        ClienteModel.listarTodos(), // 3. Busca os parceiros/clientes em paralelo
      ]);

      // 1. KPIs de Ordens de Serviço
      const totalOS = ordens.length;
      const concluidas = ordens.filter(
        (os) => os.status && os.status.toLowerCase() === 'concluida'
      );
      const abertas = ordens.filter(
        (os) => os.status && (os.status.toLowerCase() === 'em aberto' || os.status.toLowerCase() === 'aberta')
      );

      // 1.1 Alertas de O.S. em aberto com data anterior a hoje (Atrasadas)
      const hoje = new Date();
      const hojeISO = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
      const inicioHojeMs = new Date(`${hojeISO}T00:00:00`).getTime();

      const atrasadas = abertas
        .filter((os) => {
          if (!os.dataMarcada) return false;
          const dataOsISO = os.dataMarcada.split('T')[0];
          return dataOsISO < hojeISO;
        })
        .map((os) => {
          const dataOsISO = os.dataMarcada.split('T')[0];
          const cliente = clientes.find((c) => Number(c.id) === Number(os.clienteId));
          const equipamento = equipamentos.find((e) => Number(e.id) === Number(os.equipamentoId));
          const diffMs = inicioHojeMs - new Date(`${dataOsISO}T00:00:00`).getTime();
          const diasAtraso = Math.floor(diffMs / (1000 * 60 * 60 * 24));

          return {
            id: os.id,
            clienteNome: cliente ? cliente.nome : 'Não identificado',
            equipamentoNome: equipamento ? equipamento.nome : 'Não identificado',
            dataISO: dataOsISO,
            dataFormatada: dataOsISO.split('-').reverse().join('/'),
            diasAtraso,
            status: os.status,
          };
        })
        .sort((a, b) => a.dataISO.localeCompare(b.dataISO)); // Mais antigas primeiro

      setAlertasAtraso(atrasadas);

      const faturamentoTotal = concluidas.reduce(
        (acc, os) => acc + (Number(os.valorTotal) || 0),
        0
      );

      setResumoKPIs({
        faturamentoTotal,
        totalOS,
        qtdAbertas: abertas.length,
        qtdConcluidas: concluidas.length,
      });

      // 2. Faturamento por Tipo de Equipamento/Serviço
      const agrupadoPorTipo = {};
      concluidas.forEach((os) => {
        const eq = equipamentos.find((e) => Number(e.id) === Number(os.equipamentoId));
        const tipo = eq ? eq.tipo || 'Outros' : 'Geral';

        if (!agrupadoPorTipo[tipo]) {
          agrupadoPorTipo[tipo] = { tipo, qtd: 0, total: 0 };
        }
        agrupadoPorTipo[tipo].qtd += 1;
        agrupadoPorTipo[tipo].total += Number(os.valorTotal) || 0;
      });

      setFaturamentoPorTipo(Object.values(agrupadoPorTipo));

      // 3. Top Peças e Alertas de Estoque
      const alertas = produtos
        .filter((p) => p.quantidadeEstoque <= 3)
        .map((p) => ({
          id: p.id,
          descricao: p.nome,
          quantidade: p.quantidadeEstoque,
        }));

      const pecasFormatadas = produtos.map((p) => ({
        nome: p.nome,
        qtd: p.quantidadeEstoque,
        total: (Number(p.preco) || 0) * (p.quantidadeEstoque || 0),
      }));

      setAlertasEstoque(alertas);
      setTopPecas(pecasFormatadas);

      // 4. Monta a Agenda da Semana (Segunda a Sábado)
      setAgendaSemanal(montarAgendaDaSemana(ordens, clientes, equipamentos));
    } catch (err) {
      console.error('Erro ao processar dados do relatório:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      carregarRelatorios();
    }
  }, [user]);

  return {
          loading,
          resumoKPIs,
          faturamentoPorTipo,
          topPecas,
          alertasEstoque,
          alertasAtraso,
          agendaSemanal,
          carregarRelatorios,
        };
}