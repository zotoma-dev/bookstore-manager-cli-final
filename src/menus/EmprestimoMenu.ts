import { EmprestimoController } from "../controllers/EmprestimoController";
import { terminal } from "../utils/terminal";

export class EmprestimoMenu {
    private readonly emprestimoController = new EmprestimoController();

    async exibir(): Promise<void> {
        let continuar = true;
        while (continuar) {
            console.log("\n========== GERENCIAR EMPRÉSTIMOS ==========");
            console.log("1 - Registrar empréstimo");
            console.log("2 - Listar todos os empréstimos");
            console.log("3 - Buscar empréstimo por ID");
            console.log("4 - Listar empréstimos ativos");
            console.log("5 - Registrar devolução");
            console.log("0 - Voltar");
            const opcao = (await terminal.question("\nEscolha uma opção: ")).trim();

            try {
                switch (opcao) {
                    case "1": {
                        const livroId = Number(await terminal.question("ID do livro: "));
                        const clienteId = Number(await terminal.question("ID do cliente: "));
                        await this.emprestimoController.registrar(livroId, clienteId);
                        break;
                    }
                    case "2":
                        await this.emprestimoController.listarTodos();
                        break;
                    case "3": {
                        const id = Number(await terminal.question("ID do empréstimo: "));
                        await this.emprestimoController.buscarPorId(id);
                        break;
                    }
                    case "4":
                        await this.emprestimoController.listarAtivos();
                        break;
                    case "5": {
                        const id = Number(await terminal.question("ID do empréstimo: "));
                        await this.emprestimoController.registrarDevolucao(id);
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
                console.log(error instanceof Error
                    ? `\nErro: ${error.message}`
                    : "\nOcorreu um erro inesperado.");
            }
        }
    }
}
