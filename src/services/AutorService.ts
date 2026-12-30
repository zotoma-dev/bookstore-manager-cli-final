
import { Autor } from "../models/Autor";
import { AutorRepository } from "../repositories/AutorRepository";

export class AutorService {
    private readonly autorRepository = new AutorRepository();

    async create(nome: string, nacionalidade?: string): Promise<Autor> {
        const nomeValidado = this.validarNome(nome);
        const nacionalidadeValidada = this.normalizarNacionalidade(nacionalidade);

        return await this.autorRepository.create(
            nomeValidado,
            nacionalidadeValidada
        );
    }

    async findAll(): Promise<Autor[]> {
        return await this.autorRepository.findAll();
    }

    async findById(id: number): Promise<Autor> {
        this.validarId(id);

        const autor = await this.autorRepository.findById(id);

        if (!autor) {
            throw new Error("Autor não encontrado.");
        }

        return autor;
    }

    async update(
        id: number,
        nome: string,
        nacionalidade?: string
    ): Promise<Autor> {
        this.validarId(id);

        const autorExistente = await this.autorRepository.findById(id);

        if (!autorExistente) {
            throw new Error("Autor n�o encontrado.");
        }

        const nomeFinal = nome.trim()
            ? this.validarNome(nome)
            : autorExistente.nome;

        const nacionalidadeFinal = nacionalidade?.trim()
            ? nacionalidade.trim()
            : autorExistente.nacionalidade;

        const autorAtualizado = await this.autorRepository.update(
            id,
            nomeFinal,
            nacionalidadeFinal
        );

        if (!autorAtualizado) {
            throw new Error("N�o foi poss�vel atualizar o autor.");
        }

        return autorAtualizado;
    }

    async delete(id: number): Promise<void> {
        this.validarId(id);

        const autorExistente = await this.autorRepository.findById(id);

        if (!autorExistente) {
            throw new Error("Autor não encontrado.");
        }

        try {
            const excluido = await this.autorRepository.delete(id);

            if (!excluido) {
                throw new Error("Não foi possível excluir o autor.");
            }
        } catch (error: unknown) {
            if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                error.code === "23503"
            ) {
                throw new Error(
                    "Não é possível excluir este autor porque existem livros vinculados a ele."
                );
            }

            throw error;
        }
    }

    private validarNome(nome: string): string {
        if (typeof nome !== "string" || nome.trim().length === 0) {
            throw new Error("O nome do autor é obrigatório.");
        }

        return nome.trim();
    }

    private validarId(id: number): void {
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error("O ID deve ser um número inteiro positivo.");
        }
    }

    private normalizarNacionalidade(
        nacionalidade?: string
    ): string | undefined {
        const normalizada = nacionalidade?.trim();

        return normalizada ? normalizada : undefined;
    }
}
