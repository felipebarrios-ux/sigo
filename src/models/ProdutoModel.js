import { db, parseRows } from '../config/database';

export const ProdutoModel = {
  listarTodos: async () => {
    const result = await db.execute('SELECT * FROM Produtos');
    const rows = parseRows(result);

    return rows.map((p) => ({
      id: p.Id,
      nome: p.Nome || '',
      categoria: p.Categoria || '',
      preco: p.Preco || 0,
      quantidadeEstoque: p.QuantidadeEstoque || 0,
    }));
  },

  cadastrar: async (produto) => {
    const result = await db.execute({
      sql: `INSERT INTO Produtos (Nome, Categoria, Preco, QuantidadeEstoque) 
            VALUES (?, ?, ?, ?) RETURNING *`,
      args: [
        produto.nome || '',
        produto.categoria || '',
        produto.preco ? parseFloat(produto.preco) : 0,
        produto.quantidadeEstoque ? parseInt(produto.quantidadeEstoque, 10) : 0,
      ],
    });

    const p = parseRows(result)[0];
    return {
      id: p.Id,
      nome: p.Nome,
      categoria: p.Categoria,
      preco: p.Preco,
      quantidadeEstoque: p.QuantidadeEstoque,
    };
  },

  atualizar: async (id, produto) => {
    await db.execute({
      sql: `UPDATE Produtos 
            SET Nome = ?, Categoria = ?, Preco = ?, QuantidadeEstoque = ? 
            WHERE Id = ?`,
      args: [
        produto.nome || '',
        produto.categoria || '',
        produto.preco ? parseFloat(produto.preco) : 0,
        produto.quantidadeEstoque ? parseInt(produto.quantidadeEstoque, 10) : 0,
        Number(id),
      ],
    });
    return true;
  },

  excluir: async (id) => {
    await db.execute({
      sql: 'DELETE FROM Produtos WHERE Id = ?',
      args: [Number(id)],
    });
    return true;
  },
};