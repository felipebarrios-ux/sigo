import { db, parseRows } from '../config/database';

export const UsuarioModel = {
  buscarPorCredenciais: async (username, senhaHash) => {
    const result = await db.execute({
      sql: 'SELECT Id, Nome, Username, Perfil FROM Usuarios WHERE Username = ? AND Senha = ?',
      args: [username, senhaHash],
    });

    if (result.rows.length === 0) {
      return null;
    }

    const raw = parseRows(result)[0];

    // Mapeamento explícito da entidade Usuario
    return {
      id: raw.Id,
      username: raw.Username,
      nome: raw.Nome || raw.Username,
      perfil: raw.Perfil ? raw.Perfil.toLowerCase() : '',
    };
  },
};