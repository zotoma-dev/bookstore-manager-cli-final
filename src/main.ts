import { pool } from "./database/connection";
import { AutorMenu } from "./menus/AutorMenu";
import { LivroMenu } from "./menus/LivroMenu";
import { ClienteMenu } from "./menus/ClienteMenu";
import { EmprestimoMenu } from "./menus/EmprestimoMenu";
import { terminal } from "./utils/terminal";

async function main(): Promise<void> {
    const autorMenu = new AutorMenu();
    const livroMenu = new LivroMenu();
    const clienteMenu = new ClienteMenu();
    const emprestimoMenu = new EmprestimoMenu();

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
            console.log("2 - Gerenciar livros");
            console.log("3 - Gerenciar clientes");
            console.log("4 - Gerenciar empréstimos");
            console.log("0 - Sair");

            const opcao = (
                await terminal.question("\nEscolha uma op\u00e7\u00e3o: ")
            ).trim();

            switch (opcao) {
                case "1":
                    await autorMenu.exibir();
                    break;
                case "2":
                    await livroMenu.exibir();
                    break;
                case "3":
                    await clienteMenu.exibir();
                    break;
                case "4":
                    await emprestimoMenu.exibir();
                    break;
                case "0":
                    continuar = false;
                    console.log("\nEncerrando o sistema...");
                    break;
                default:
                    console.log("\nOp\u00e7\u00e3o inv\u00e1lida!");
            }
        }
    } catch (error: unknown) {
        console.error("\nErro ao executar a aplica\u00e7\u00e3o:", error);
        process.exitCode = 1;
    } finally {
        terminal.close();
        await pool.end();
    }
}

void main();
