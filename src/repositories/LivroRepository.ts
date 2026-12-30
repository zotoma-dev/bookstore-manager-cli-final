import type { QueryResultRow } from "pg";
import { pool } from "../database/connection";
import { Livro } from "../models/Livro";

interface LivroRow extends QueryResultRow {
    id: number;
    titulo: string;
    autor_id: number;
    ano: number | null;
    quantidade_total: number;
    quantidade_disponivel: number;
    nome_autor?: string;
}

export class LivroRepository {
    private mapearLivro(row: LivroRow): Livro {
        return new Livro(
            row.titulo,
            row.autor_id,
            row.ano ?? undefined,
            row.quantidade_total,
            row.quantidade_disponivel,
            row.id,
            row.nome_autor
        );
    }

    async create(
        titulo: string,
        autorId: number,
        ano?: number,
        quantidadeTotal: number = 1
    ): Promise<Livro> {
        const query = `
            INSERT INTO livros (
                titulo, autor_id, ano, quantidade_total, quantidade_disponivel
            )
            VALUES ($1, $2, $3, $4, $4)
            RETURNING *
        `;
        const result = await pool.query<LivroRow>(query, [
            titulo, autorId, ano ?? null, quantidadeTotal
        ]);
        return this.mapearLivro(result.rows[0]);
    }

    async findAll(): Promise<Livro[]> {
        const query = `
            SELECT l.*, a.nome AS nome_autor
            FROM livros l
            INNER JOIN autores a ON a.id = l.autor_id
            ORDER BY l.titulo ASC, l.id ASC
        `;
        const result = await pool.query<LivroRow>(query);
        return result.rows.map((row) => this.mapearLivro(row));
    }

    async findById(id: number): Promise<Livro | null> {
        const query = `
            SELECT l.*, a.nome AS nome_autor
            FROM livros l
            INNER JOIN autores a ON a.id = l.autor_id
            WHERE l.id = $1
        `;
        const result = await pool.query<LivroRow>(query, [id]);
        return result.rows[0] ? this.mapearLivro(result.rows[0]) : null;
    }

    async update(
        id: number,
        titulo: string,
        autorId: number,
        ano: number | undefined,
        quantidadeTotal: number
    ): Promise<Livro | null> {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const atualResult = await client.query<LivroRow>(
                `SELECT * FROM livros WHERE id = $1 FOR UPDATE`,
                [id]
            );
            const atual = atualResult.rows[0];
            if (!atual) {
                await client.query("ROLLBACK");
                return null;
            }

            const emprestimosResult = await client.query<{ total: string } & QueryResultRow>(
                `SELECT COUNT(*)::text AS total
                 FROM emprestimos
                 WHERE livro_id = $1 AND status = 'ATIVO'`,
                [id]
            );
            const emprestimosAtivos = Number(emprestimosResult.rows[0].total);
            if (quantidadeTotal < emprestimosAtivos) {
                throw new Error(
                    `A quantidade total não pode ser menor que os ${emprestimosAtivos} exemplares emprestados.`
                );
            }

            const quantidadeDisponivel =
                atual.quantidade_disponivel + quantidadeTotal - atual.quantidade_total;
            if (quantidadeDisponivel < 0 || quantidadeDisponivel > quantidadeTotal) {
                throw new Error(
                    "A alteração do total não é compatível com o estoque disponível atual."
                );
            }

            const result = await client.query<LivroRow>(
                `UPDATE livros
                 SET titulo = $1,
                     autor_id = $2,
                     ano = $3,
                     quantidade_total = $4,
                     quantidade_disponivel = $5
                 WHERE id = $6
                 RETURNING *`,
                [titulo, autorId, ano ?? null, quantidadeTotal, quantidadeDisponivel, id]
            );
            await client.query("COMMIT");
            return result.rows[0] ? this.mapearLivro(result.rows[0]) : null;
        } catch (error: unknown) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    async delete(id: number): Promise<boolean> {
        const result = await pool.query(
            `DELETE FROM livros WHERE id = $1 RETURNING id`,
            [id]
        );
        return (result.rowCount ?? 0) > 0;
    }
}
