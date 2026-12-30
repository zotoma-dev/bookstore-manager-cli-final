import { AutorRepository } from "../repositories/AutorRepository";
import { Livro } from "../models/Livro";
import { LivroRepository } from "../repositories/LivroRepository";

export class LivroService {
    private readonly livroRepository = new LivroRepository();
    private readonly autorRepository = new AutorRepository();

    async create(
        titulo: string,
        autorId: number,
        ano?: number,
        quantidadeTotal: number = 1
    ): Promise<Livro> {
        const tituloValidado = this.validarTitulo(titulo);
        this.validarId(autorId, "autor");
        this.validarAno(ano);
        this.validarQuantidadeTotal(quantidadeTotal);
        await this.validarAutor(autorId);
        return this.livroRepository.create(
            tituloValidado, autorId, ano, quantidadeTotal
        );
    }

    async findAll(): Promise<Livro[]> {
        return this.livroRepository.findAll();
    }

    async findById(id: number): Promise<Livro> {
        this.validarId(id, "livro");
        const livro = await this.livroRepository.findById(id);
        if (!livro) throw new Error("Livro não encontrado.");
        return livro;
    }

    async update(
        id: number,
        titulo?: string,
        autorId?: number,
        ano?: number,
        quantidadeTotal?: number
    ): Promise<Livro> {
        this.validarId(id, "livro");
        const atual = await this.livroRepository.findById(id);
        if (!atual) throw new Error("Livro não encontrado.");

        const tituloFinal = titulo?.trim()
            ? this.validarTitulo(titulo)
            : atual.titulo;
        const autorIdFinal = autorId === undefined ? atual.autorId : autorId;
        const anoFinal = ano === undefined ? atual.ano : ano;
        const quantidadeTotalFinal = quantidadeTotal === undefined
            ? atual.quantidadeTotal
            : quantidadeTotal;

        if (autorId !== undefined) {
            this.validarId(autorId, "autor");
            await this.validarAutor(autorId);
        }
        if (ano !== undefined) this.validarAno(ano);
        if (quantidadeTotal !== undefined) {
            this.validarQuantidadeTotal(quantidadeTotal);
        }

        const atualizada = await this.livroRepository.update(
            id,
            tituloFinal,
            autorIdFinal,
            anoFinal,
            quantidadeTotalFinal
        );
        if (!atualizada) throw new Error("Livro não encontrado.");
        return atualizada;
    }

    async delete(id: number): Promise<void> {
        this.validarId(id, "livro");
        const existe = await this.livroRepository.findById(id);
        if (!existe) throw new Error("Livro não encontrado.");
        try {
            const excluido = await this.livroRepository.delete(id);
            if (!excluido) throw new Error("Não foi possível excluir o livro.");
        } catch (error: unknown) {
            if (this.temCodigo(error, "23503")) {
                throw new Error(
                    "Não é possível excluir este livro porque existem empréstimos vinculados a ele."
                );
            }
            throw error;
        }
    }

    private validarTitulo(titulo: string): string {
        if (typeof titulo !== "string" || titulo.trim().length === 0) {
            throw new Error("O título do livro é obrigatório.");
        }
        return titulo.trim();
    }

    private validarId(id: number, entidade: string): void {
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error(`O ID do ${entidade} deve ser um inteiro positivo.`);
        }
    }

    private validarAno(ano?: number): void {
        if (ano !== undefined && (!Number.isInteger(ano) || ano <= 0)) {
            throw new Error("O ano deve ser um inteiro positivo quando informado.");
        }
    }

    private validarQuantidadeTotal(quantidade: number): void {
        if (!Number.isInteger(quantidade) || quantidade <= 0) {
            throw new Error("A quantidade total deve ser um inteiro positivo.");
        }
    }

    private async validarAutor(autorId: number): Promise<void> {
        const autor = await this.autorRepository.findById(autorId);
        if (!autor) throw new Error("Autor não encontrado.");
    }

    private temCodigo(error: unknown, codigo: string): boolean {
        return typeof error === "object" && error !== null &&
            "code" in error && error.code === codigo;
    }
}
