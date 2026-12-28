export class RelatorioModel {
  static calcularResumoFinanceiro(ordens = []) {
    const concluidadas = ordens.filter((o) => o.status === 'Concluída');
    const abertas = ordens.filter((o) => o.status === 'Aberta');

    const faturamentoTotal = concluidadas.reduce((acc, o) => acc + Number(o.total), 0);

    return {
      faturamentoTotal,
      totalOS: ordens.length,
      qtdAbertas: abertas.length,
      qtdConcluidas: concluidadas.length
    };
  }

  static obterEstoqueCritico(produtos = [], limite = 5) {
    return produtos.filter((p) => Number(p.quantidade) <= limite);
  }
}