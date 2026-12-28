import { db, parseRows } from '../config/database';

export const ClienteModel = {
  listarTodos: async () => {
    const result = await db.execute('SELECT * FROM Clientes');
    const rows = parseRows(result);

    return rows.map((c) => ({
      id: c.Id,
      nome: c.Nome || '',
      cpfCnpj: c.CpfCnpj || '',
      telefone: c.Telefone || '',
      email: c.Email || '',
      cep: c.Cep || '',
      endereco: c.Endereco || '',
      lgpd: Boolean(c.Lgpd),
    }));
  },

  cadastrar: async (cliente) => {
    const result = await db.execute({
      sql: `INSERT INTO Clientes (Nome, CpfCnpj, Telefone, Email, Cep, Endereco, Lgpd) 
            VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *`,
      args: [
        cliente.nome || '',
        cliente.cpfCnpj || '',
        cliente.telefone || '',
        cliente.email || '',
        cliente.cep || '',
        cliente.endereco || '',
        cliente.lgpd ? 1 : 0,
      ],
    });

    const c = parseRows(result)[0];
    return {
      id: c.Id,
      nome: c.Nome,
      cpfCnpj: c.CpfCnpj,
      telefone: c.Telefone,
      email: c.Email,
      cep: c.Cep,
      endereco: c.Endereco,
      lgpd: Boolean(c.Lgpd),
    };
  },

  atualizar: async (id, cliente) => {
    await db.execute({
      sql: `UPDATE Clientes 
            SET Nome = ?, CpfCnpj = ?, Telefone = ?, Email = ?, Cep = ?, Endereco = ?, Lgpd = ? 
            WHERE Id = ?`,
      args: [
        cliente.nome || '',
        cliente.cpfCnpj || '',
        cliente.telefone || '',
        cliente.email || '',
        cliente.cep || '',
        cliente.endereco || '',
        cliente.lgpd ? 1 : 0,
        Number(id),
      ],
    });
    return true;
  },

  excluir: async (id) => {
    await db.execute({
      sql: 'DELETE FROM Clientes WHERE Id = ?',
      args: [Number(id)],
    });
    return true;
  },
};