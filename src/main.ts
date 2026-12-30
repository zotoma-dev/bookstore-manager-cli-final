
import { pool } from "./database/connection";
import { AutorMenu } from "./menus/AutorMenu";
import { terminal } from "./utils/terminal";

async function main(): Promise<void> {
    const autorMenu = new AutorMenu();

    try {
        await pool.query("SELECT NOW()");

        console.log("================================");
        console.log("     BOOKSTORE MANAGER CLI");
        console.log("================================");
        console.log("PostgreSQL conectado com sucesso!");

        let continuar = true;

        while (continuar) {
            console.log("\n========== MENU PRINCIPAL ==========");
            console.log("1 - Gerenciar autores");
            console.log("0 - Sair");

            const opcao = (
                await terminal.question("\nEscolha uma opção: ")
            ).trim();

            switch (opcao) {
                case "1":
                    await autorMenu.exibir();
                    break;

                case "0":
                    continuar = false;
                    console.log("\nEncerrando o sistema...");
                    break;

                default:
                    console.log("\nOpção inválida!");
            }
        }
    } catch (error: unknown) {
        console.error("\nErro ao executar a aplicação:", error);
        process.exitCode = 1;
    } finally {
        terminal.close();
        await pool.end();
    }
}

void main();
