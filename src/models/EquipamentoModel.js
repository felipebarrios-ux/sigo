import { db, parseRows } from '../config/database';

export const EquipamentoModel = {
  listarTodos: async () => {
    const result = await db.execute('SELECT * FROM Equipamentos');
    const rows = parseRows(result);

    return rows.map((eq) => ({
      id: eq.Id,
      nome: eq.Nome || '',
      tipo: eq.Tipo || '',
      marca: eq.Marca || '',
      modelo: eq.Modelo || '',
      numeroSerie: eq.NumeroSerie || '',
      clienteId: eq.ClienteId || null,
    }));
  },

  cadastrar: async (equipamento) => {
    const result = await db.execute({
      sql: `INSERT INTO Equipamentos (Nome, Tipo, Marca, Modelo, NumeroSerie, ClienteId) 
            VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
      args: [
        equipamento.nome || '',
        equipamento.tipo || '',
        equipamento.marca || '',
        equipamento.modelo || '',
        equipamento.numeroSerie || '',
        equipamento.clienteId ? Number(equipamento.clienteId) : null,
      ],
    });

    const eq = parseRows(result)[0];
    return {
      id: eq.Id,
      nome: eq.Nome,
      tipo: eq.Tipo,
      marca: eq.Marca,
      modelo: eq.Modelo,
      numeroSerie: eq.NumeroSerie,
      clienteId: eq.ClienteId,
    };
  },

  atualizar: async (id, equipamento) => {
    await db.execute({
      sql: `UPDATE Equipamentos 
            SET Nome = ?, Tipo = ?, Marca = ?, Modelo = ?, NumeroSerie = ?, ClienteId = ? 
            WHERE Id = ?`,
      args: [
        equipamento.nome || '',
        equipamento.tipo || '',
        equipamento.marca || '',
        equipamento.modelo || '',
        equipamento.numeroSerie || '',
        equipamento.clienteId ? Number(equipamento.clienteId) : null,
        Number(id),
      ],
    });
    return true;
  },

  excluir: async (id) => {
    await db.execute({
      sql: 'DELETE FROM Equipamentos WHERE Id = ?',
      args: [Number(id)],
    });
    return true;
  },
};