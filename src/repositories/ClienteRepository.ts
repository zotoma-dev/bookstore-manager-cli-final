import type { QueryResultRow } from "pg";
import { pool } from "../database/connection";
import { Cliente } from "../models/Cliente";

interface ClienteRow extends QueryResultRow {
    id: number;
    nome: string;
    email: string;
    telefone: string | null;
}

export class ClienteRepository {
    private mapearCliente(row: ClienteRow): Cliente {
        return new Cliente(row.nome, row.email, row.telefone ?? undefined, row.id);
    }

    async create(nome: string, email: string, telefone?: string): Promise<Cliente> {
        const result = await pool.query<ClienteRow>(
            `INSERT INTO clientes (nome, email, telefone)
             VALUES ($1, $2, $3) RETURNING *`,
            [nome, email, telefone ?? null]
        );
        return this.mapearCliente(result.rows[0]);
    }

    async findAll(): Promise<Cliente[]> {
        const result = await pool.query<ClienteRow>(
            `SELECT * FROM clientes ORDER BY nome ASC, id ASC`
        );
        return result.rows.map((row) => this.mapearCliente(row));
    }

    async findById(id: number): Promise<Cliente | null> {
        const result = await pool.query<ClienteRow>(
            `SELECT * FROM clientes WHERE id = $1`, [id]
        );
        return result.rows[0] ? this.mapearCliente(result.rows[0]) : null;
    }

    async update(id: number, nome: string, email: string, telefone?: string): Promise<Cliente | null> {
        const result = await pool.query<ClienteRow>(
            `UPDATE clientes SET nome = $1, email = $2, telefone = $3
             WHERE id = $4 RETURNING *`,
            [nome, email, telefone ?? null, id]
        );
        return result.rows[0] ? this.mapearCliente(result.rows[0]) : null;
    }

    async delete(id: number): Promise<boolean> {
        const result = await pool.query(`DELETE FROM clientes WHERE id = $1 RETURNING id`, [id]);
        return (result.rowCount ?? 0) > 0;
    }
}
