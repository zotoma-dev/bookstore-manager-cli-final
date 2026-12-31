import { ClienteController } from "../controllers/ClienteController";
import { terminal } from "../utils/terminal";

export class ClienteMenu {
    private readonly clienteController = new ClienteController();

    async exibir(): Promise<void> {
        let continuar = true;
        while (continuar) {
            console.log("\n========== GERENCIAR CLIENTES ==========");
            console.log("1 - Cadastrar cliente");
            console.log("2 - Listar clientes");
            console.log("3 - Buscar cliente por ID");
            console.log("4 - Atualizar cliente");
            console.log("5 - Excluir cliente");
            console.log("0 - Voltar");
            const opcao = (await terminal.question("\nEscolha uma opção: ")).trim();

            try {
                switch (opcao) {
                    case "1": {
                        const nome = await terminal.question("Nome do cliente: ");
                        const email = await terminal.question("E-mail do cliente: ");
                        const telefone = await terminal.question("Telefone (opcional): ");
                        await this.clienteController.cadastrar(nome, email, telefone);
                        break;
                    }
                    case "2":
                        await this.clienteController.listarTodos();
                        break;
                    case "3": {
                        const id = Number(await terminal.question("ID do cliente: "));
                        await this.clienteController.buscarPorId(id);
                        break;
                    }
                    case "4": {
                        const id = Number(await terminal.question("ID do cliente: "));
                        const nome = await terminal.question("Novo nome (Enter para manter): ");
                        const email = await terminal.question("Novo e-mail (Enter para manter): ");
                        const telefone = await terminal.question("Novo telefone (Enter para manter): ");
                        await this.clienteController.atualizar(id, nome, email, telefone);
                        break;
                    }
                    case "5": {
                        const id = Number(await terminal.question("ID do cliente: "));
                        await this.clienteController.excluir(id);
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
