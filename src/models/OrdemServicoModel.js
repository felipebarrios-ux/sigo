import { db, parseRows } from '../config/database';

export const OrdemServicoModel = {
  listarTodas: async () => {
    const result = await db.execute('SELECT * FROM OrdensServico');
    const rows = parseRows(result);

    return rows.map((os) => ({
      id: os.Id,
      clienteId: os.ClienteId || null,
      equipamentoId: os.EquipamentoId || null,
      descricaoProblema: os.DescricaoProblema || '',
      status: os.Status || 'Em aberto',
      valorTotal: os.ValorTotal || 0,
      dataAbertura: os.DataAbertura || new Date().toISOString().split('T')[0],
      dataMarcada: os.DataMarcada || '',
    }));
  },

  cadastrar: async (os) => {
    const result = await db.execute({
      sql: `INSERT INTO OrdensServico (ClienteId, EquipamentoId, DescricaoProblema, Status, ValorTotal, DataAbertura, DataMarcada) 
            VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *`,
      args: [
        os.clienteId ? Number(os.clienteId) : null,
        os.equipamentoId ? Number(os.equipamentoId) : null,
        os.descricaoProblema || '',
        os.status || 'Em aberto',
        os.valorTotal ? parseFloat(os.valorTotal) : 0,
        os.dataAbertura || new Date().toISOString(),
        os.dataMarcada || null,
      ],
    });

    const o = parseRows(result)[0];
    return {
      id: o.Id,
      clienteId: o.ClienteId,
      equipamentoId: o.EquipamentoId,
      descricaoProblema: o.DescricaoProblema,
      status: o.Status,
      valorTotal: o.ValorTotal,
      dataAbertura: o.DataAbertura,
      dataMarcada: o.DataMarcada || '',
    };
  },

  atualizar: async (id, os) => {
    await db.execute({
      sql: `UPDATE OrdensServico 
            SET ClienteId = ?, EquipamentoId = ?, DescricaoProblema = ?, Status = ?, ValorTotal = ?, DataMarcada = ? 
            WHERE Id = ?`,
      args: [
        os.clienteId ? Number(os.clienteId) : null,
        os.equipamentoId ? Number(os.equipamentoId) : null,
        os.descricaoProblema || '',
        os.status || 'Em aberto',
        os.valorTotal ? parseFloat(os.valorTotal) : 0,
        os.dataMarcada || null,
        Number(id),
      ],
    });
    return true;
  },

  excluir: async (id) => {
    await db.execute({
      sql: 'DELETE FROM OrdensServico WHERE Id = ?',
      args: [Number(id)],
    });
    return true;
  },
};