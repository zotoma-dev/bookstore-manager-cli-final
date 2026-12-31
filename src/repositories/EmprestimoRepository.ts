import type { QueryResultRow } from "pg";
import { pool } from "../database/connection";
import { Emprestimo } from "../models/Emprestimo";

interface EmprestimoRow extends QueryResultRow {
    id: number;
    livro_id: number;
    titulo_livro: string;
    cliente_id: number;
    nome_cliente: string;
    data_emprestimo: string;
    data_devolucao: string | null;
    status: "ATIVO" | "DEVOLVIDO";
}

export class EmprestimoRepository {
    private readonly selectComRelacoes = `
        SELECT e.id, e.livro_id, l.titulo AS titulo_livro,
               e.cliente_id, c.nome AS nome_cliente,
               e.data_emprestimo::text AS data_emprestimo,
               e.data_devolucao::text AS data_devolucao, e.status
        FROM emprestimos e
        INNER JOIN livros l ON l.id = e.livro_id
        INNER JOIN clientes c ON c.id = e.cliente_id`;

    private mapear(row: EmprestimoRow): Emprestimo {
        return new Emprestimo(
            row.livro_id,
            row.titulo_livro,
            row.cliente_id,
            row.nome_cliente,
            row.data_emprestimo,
            row.data_devolucao ?? undefined,
            row.status,
            row.id
        );
    }

    async create(livroId: number, clienteId: number): Promise<Emprestimo> {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Serializa os empréstimos do mesmo livro antes de consultar o estoque.
            const livroResult = await client.query<{ quantidade_disponivel: number } & QueryResultRow>(
                `SELECT quantidade_disponivel FROM livros WHERE id = $1 FOR UPDATE`,
                [livroId]
            );
            const livro = livroResult.rows[0];
            if (!livro) throw new Error("Livro não encontrado.");

            const clienteResult = await client.query<{ id: number } & QueryResultRow>(
                `SELECT id FROM clientes WHERE id = $1`, [clienteId]
            );
            if (!clienteResult.rows[0]) throw new Error("Cliente não encontrado.");
            if (livro.quantidade_disponivel <= 0) {
                throw new Error("Não há exemplares disponíveis deste livro.");
            }

            const estoqueResult = await client.query(
                `UPDATE livros
                 SET quantidade_disponivel = quantidade_disponivel - 1
                 WHERE id = $1 AND quantidade_disponivel > 0
                 RETURNING id`,
                [livroId]
            );
            if ((estoqueResult.rowCount ?? 0) === 0) {
                throw new Error("Não há exemplares disponíveis deste livro.");
            }

            const emprestimoResult = await client.query(
                `INSERT INTO emprestimos (livro_id, cliente_id, data_emprestimo, status)
                 VALUES ($1, $2, CURRENT_DATE, 'ATIVO') RETURNING id`,
                [livroId, clienteId]
            );
            const id = emprestimoResult.rows[0].id as number;
            const resultado = await client.query<EmprestimoRow>(
                `${this.selectComRelacoes} WHERE e.id = $1`, [id]
            );
            await client.query("COMMIT");
            return this.mapear(resultado.rows[0]);
        } catch (error: unknown) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    async findAll(): Promise<Emprestimo[]> {
        const result = await pool.query<EmprestimoRow>(
            `${this.selectComRelacoes} ORDER BY e.data_emprestimo DESC, e.id DESC`
        );
        return result.rows.map((row) => this.mapear(row));
    }

    async findById(id: number): Promise<Emprestimo | null> {
        const result = await pool.query<EmprestimoRow>(
            `${this.selectComRelacoes} WHERE e.id = $1`, [id]
        );
        return result.rows[0] ? this.mapear(result.rows[0]) : null;
    }

    async findActive(): Promise<Emprestimo[]> {
        const result = await pool.query<EmprestimoRow>(
            `${this.selectComRelacoes}
             WHERE e.status = 'ATIVO'
             ORDER BY e.data_emprestimo DESC, e.id DESC`
        );
        return result.rows.map((row) => this.mapear(row));
    }

    async returnLoan(id: number): Promise<Emprestimo> {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const emprestimoResult = await client.query<{
                livro_id: number;
                status: "ATIVO" | "DEVOLVIDO";
            } & QueryResultRow>(
                `SELECT livro_id, status FROM emprestimos WHERE id = $1 FOR UPDATE`, [id]
            );
            const emprestimo = emprestimoResult.rows[0];
            if (!emprestimo) throw new Error("Empréstimo não encontrado.");
            if (emprestimo.status === "DEVOLVIDO") {
                throw new Error("Este empréstimo já foi devolvido.");
            }

            const livroResult = await client.query<{
                quantidade_disponivel: number;
                quantidade_total: number;
            } & QueryResultRow>(
                `SELECT quantidade_disponivel, quantidade_total
                 FROM livros WHERE id = $1 FOR UPDATE`, [emprestimo.livro_id]
            );
            const livro = livroResult.rows[0];
            if (!livro) throw new Error("Livro vinculado ao empréstimo não encontrado.");
            if (livro.quantidade_disponivel >= livro.quantidade_total) {
                throw new Error("A devolução ultrapassaria a quantidade total disponível do livro.");
            }

            const devolucaoResult = await client.query(
                `UPDATE emprestimos
                 SET status = 'DEVOLVIDO', data_devolucao = CURRENT_DATE
                 WHERE id = $1 AND status = 'ATIVO' RETURNING id`, [id]
            );
            if ((devolucaoResult.rowCount ?? 0) === 0) {
                throw new Error("Este empréstimo já foi devolvido.");
            }
            const estoqueResult = await client.query(
                `UPDATE livros
                 SET quantidade_disponivel = quantidade_disponivel + 1
                 WHERE id = $1 AND quantidade_disponivel < quantidade_total
                 RETURNING id`, [emprestimo.livro_id]
            );
            if ((estoqueResult.rowCount ?? 0) === 0) {
                throw new Error("Não foi possível atualizar o estoque do livro.");
            }

            const resultado = await client.query<EmprestimoRow>(
                `${this.selectComRelacoes} WHERE e.id = $1`, [id]
            );
            await client.query("COMMIT");
            return this.mapear(resultado.rows[0]);
        } catch (error: unknown) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }
}
