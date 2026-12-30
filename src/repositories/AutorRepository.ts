
import { pool } from "../database/connection";
import { Autor } from "../models/Autor";

export class AutorRepository {

    // Cadastrar autor
    async create(nome: string, nacionalidade?: string): Promise<Autor> {
        const query = `
            INSERT INTO autores (nome, nacionalidade)
            VALUES ($1, $2)
            RETURNING *
        `;

        const result = await pool.query(query, [
            nome,
            nacionalidade ?? null
        ]);

        const autor = result.rows[0];

        return new Autor(
            autor.nome,
            autor.nacionalidade ?? undefined,
            autor.id
        );
    }

    // Listar todos os autores
    async findAll(): Promise<Autor[]> {
        const query = `
            SELECT * FROM autores
            ORDER BY nome ASC
        `;

        const result = await pool.query(query);

        return result.rows.map(
            (autor) => new Autor(
                autor.nome,
                autor.nacionalidade ?? undefined,
                autor.id
            )
        );
    }

    // Buscar autor por ID
    async findById(id: number): Promise<Autor | null> {
        const query = `
            SELECT * FROM autores
            WHERE id = $1
        `;

        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        const autor = result.rows[0];

        return new Autor(
            autor.nome,
            autor.nacionalidade ?? undefined,
            autor.id
        );
    }

    // Atualizar autor
    async update(
        id: number,
        nome: string,
        nacionalidade?: string
    ): Promise<Autor | null> {
        const query = `
            UPDATE autores
            SET nome = $1,
                nacionalidade = $2
            WHERE id = $3
            RETURNING *
        `;

        const result = await pool.query(query, [
            nome,
            nacionalidade ?? null,
            id
        ]);

        if (result.rows.length === 0) {
            return null;
        }

        const autor = result.rows[0];

        return new Autor(
            autor.nome,
            autor.nacionalidade ?? undefined,
            autor.id
        );
    }

    // Excluir autor
    async delete(id: number): Promise<boolean> {
        const query = `
            DELETE FROM autores
            WHERE id = $1
            RETURNING id
        `;

        const result = await pool.query(query, [id]);

        return result.rowCount !== null && result.rowCount > 0;
    }
}
