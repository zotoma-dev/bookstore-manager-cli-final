import { LivroController } from "../controllers/LivroController";
import { terminal } from "../utils/terminal";

export class LivroMenu {
    private readonly livroController = new LivroController();

    async exibir(): Promise<void> {
        let continuar = true;
        while (continuar) {
            console.log("\n========== GERENCIAR LIVROS ==========");
            console.log("1 - Cadastrar livro");
            console.log("2 - Listar livros");
            console.log("3 - Buscar livro por ID");
            console.log("4 - Atualizar livro");
            console.log("5 - Excluir livro");
            console.log("0 - Voltar");
            const opcao = (await terminal.question("\nEscolha uma opção: ")).trim();

            try {
                switch (opcao) {
                    case "1": {
                        const titulo = await terminal.question("Título do livro: ");
                        const autorId = Number(await terminal.question("ID do autor: "));
                        const anoTexto = (await terminal.question("Ano (opcional): ")).trim();
                        const totalTexto = (await terminal.question(
                            "Quantidade total (Enter para 1): "
                        )).trim();
                        await this.livroController.cadastrar(
                            titulo,
                            autorId,
                            anoTexto ? Number(anoTexto) : undefined,
                            totalTexto ? Number(totalTexto) : 1
                        );
                        break;
                    }
                    case "2":
                        await this.livroController.listarTodos();
                        break;
                    case "3": {
                        const id = Number(await terminal.question("ID do livro: "));
                        await this.livroController.buscarPorId(id);
                        break;
                    }
                    case "4": {
                        const id = Number(await terminal.question("ID do livro: "));
                        const titulo = await terminal.question(
                            "Novo título (Enter para manter): "
                        );
                        const autorTexto = (await terminal.question(
                            "Novo ID do autor (Enter para manter): "
                        )).trim();
                        const anoTexto = (await terminal.question(
                            "Novo ano (Enter para manter): "
                        )).trim();
                        const totalTexto = (await terminal.question(
                            "Nova quantidade total (Enter para manter): "
                        )).trim();
                        await this.livroController.atualizar(
                            id,
                            titulo,
                            autorTexto ? Number(autorTexto) : undefined,
                            anoTexto ? Number(anoTexto) : undefined,
                            totalTexto ? Number(totalTexto) : undefined
                        );
                        break;
                    }
                    case "5": {
                        const id = Number(await terminal.question("ID do livro: "));
                        await this.livroController.excluir(id);
                        break;
                    }
                    case "0":
                        continuar = false;
                        console.log("\nVoltando ao menu principal...");
                        break;
                    default:
                        console.log("\nOpção inválida!");
                }
            } catch (error: unknown) {
                console.log(
                    error instanceof Error
                        ? `\nErro: ${error.message}`
                        : "\nOcorreu um erro inesperado."
                );
            }
        }
    }
}
