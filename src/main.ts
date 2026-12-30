import { pool } from "./database/connection";

async function main(): Promise<void> {
    try {
        const requiredVariables = [
            "DB_HOST",
            "DB_USER",
            "DB_NAME"
        ];

        const missingVariables = requiredVariables.filter(
            (variable) => !process.env[variable]
        );

        if (missingVariables.length > 0) {
            throw new Error(
                `Variáveis ausentes no .env: ${missingVariables.join(", ")}`
            );
        }

        const result = await pool.query(
            "SELECT NOW() AS horario"
        );

        console.log("================================");
        console.log("     BOOKSTORE MANAGER CLI");
        console.log("================================");
        console.log("PostgreSQL conectado com sucesso!");
        console.log(`Horário do servidor: ${result.rows[0].horario}`);

    } catch (error: unknown) {
        console.error("Erro ao iniciar a aplicação:", error);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

void main();