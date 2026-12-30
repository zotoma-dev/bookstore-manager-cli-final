
import { createInterface } from "readline/promises";
import { stdin as input, stdout as output } from "process";
import { AutorController } from "../controllers/AutorController";

export class AutorMenu {
    private readonly autorController = new AutorController();

    async exibir(): Promise<void> {
        const rl = createInterface({ input, output });

        let continuar = true;

        while (continuar) {
            console.log("\n========== GERENCIAR AUTORES ==========");
            console.log("1 - Cadastrar autor");
            console.log("2 - Listar autores");
            console.log("3 - Buscar autor por ID");
            console.log("4 - Atualizar autor");
            console.log("5 - Excluir autor");
            console.log("0 - Voltar");

            const opcao = (await rl.question("\nEscolha uma opção: ")).trim();

            try {
                switch (opcao) {
                    case "1": {
                        const nome = await rl.question("Nome do autor: ");
                        const nacionalidade = await rl.question(
                            "Nacionalidade (opcional): "
                        );

                        await this.autorController.cadastrar(
                            nome,
                            nacionalidade
                        );
                        break;
                    }

                    case "2":
                        await this.autorController.listarTodos();
                        break;

                    case "3": {
                        const id = Number(
                            await rl.question("ID do autor: ")
                        );

                        await this.autorController.buscarPorId(id);
                        break;
                    }

                    case "4": {
                        const id = Number(
                            await rl.question("ID do autor: ")
                        );
                        const nome = await rl.question("Novo nome: ");
                        const nacionalidade = await rl.question(
                            "Nova nacionalidade (opcional): "
                        );

                        await this.autorController.atualizar(
                            id,
                            nome,
                            nacionalidade
                        );
                        break;
                    }

                    case "5": {
                        const id = Number(
                            await rl.question("ID do autor: ")
                        );

                        await this.autorController.excluir(id);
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
                if (error instanceof Error) {
                    console.log(`\nErro: ${error.message}`);
                } else {
                    console.log("\nOcorreu um erro inesperado.");
                }
            }
        }

        rl.close();
    }
}
