import { LivroService } from "../services/LivroService";

export class LivroController {
    private readonly livroService = new LivroService();

    async cadastrar(
        titulo: string,
        autorId: number,
        ano?: number,
        quantidadeTotal: number = 1
    ): Promise<void> {
        const livro = await this.livroService.create(
            titulo, autorId, ano, quantidadeTotal
        );
        console.log("\nLivro cadastrado com sucesso!");
        this.exibirLivro(livro);
    }

    async listarTodos(): Promise<void> {
        const livros = await this.livroService.findAll();
        if (livros.length === 0) {
            console.log("\nNenhum livro cadastrado.");
            return;
        }
        console.log("\n========== LIVROS CADASTRADOS ==========");
        livros.forEach((livro) => {
            console.log("----------------------------------------");
            this.exibirLivro(livro);
        });
    }

    async buscarPorId(id: number): Promise<void> {
        const livro = await this.livroService.findById(id);
        console.log("\n========== LIVRO ENCONTRADO ==========");
        this.exibirLivro(livro);
    }

    async atualizar(
        id: number,
        titulo?: string,
        autorId?: number,
        ano?: number,
        quantidadeTotal?: number
    ): Promise<void> {
        const livro = await this.livroService.update(
            id, titulo, autorId, ano, quantidadeTotal
        );
        console.log("\nLivro atualizado com sucesso!");
        this.exibirLivro(livro);
    }

    async excluir(id: number): Promise<void> {
        await this.livroService.delete(id);
        console.log("\nLivro excluído com sucesso!");
    }

    private exibirLivro(livro: {
        id?: number;
        titulo: string;
        nomeAutor?: string;
        autorId: number;
        ano?: number;
        quantidadeTotal: number;
        quantidadeDisponivel: number;
    }): void {
        console.log(`ID: ${livro.id}`);
        console.log(`Título: ${livro.titulo}`);
        console.log(`Autor: ${livro.nomeAutor ?? `ID ${livro.autorId}`}`);
        console.log(`Ano: ${livro.ano ?? "Não informado"}`);
        console.log(`Quantidade total: ${livro.quantidadeTotal}`);
        console.log(`Quantidade disponível: ${livro.quantidadeDisponivel}`);
    }
}
