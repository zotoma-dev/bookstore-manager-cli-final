
import { AutorService } from "../services/AutorService";

export class AutorController {
    private readonly autorService = new AutorService();

    async cadastrar(
        nome: string,
        nacionalidade?: string
    ): Promise<void> {
        const autor = await this.autorService.create(nome, nacionalidade);

        console.log("\nAutor cadastrado com sucesso!");
        console.log(`ID: ${autor.id}`);
        console.log(`Nome: ${autor.nome}`);
        console.log(`Nacionalidade: ${autor.nacionalidade ?? "Não informada"}`);
    }

    async listarTodos(): Promise<void> {
        const autores = await this.autorService.findAll();

        if (autores.length === 0) {
            console.log("\nNenhum autor cadastrado.");
            return;
        }

        console.log("\n========== AUTORES CADASTRADOS ==========");

        autores.forEach((autor) => {
            console.log("-----------------------------------------");
            console.log(`ID: ${autor.id}`);
            console.log(`Nome: ${autor.nome}`);
            console.log(`Nacionalidade: ${autor.nacionalidade ?? "Não informada"}`);
        });
    }

    async buscarPorId(id: number): Promise<void> {
        const autor = await this.autorService.findById(id);

        console.log("\n========== AUTOR ENCONTRADO ==========");
        console.log(`ID: ${autor.id}`);
        console.log(`Nome: ${autor.nome}`);
        console.log(`Nacionalidade: ${autor.nacionalidade ?? "Não informada"}`);
    }

    async atualizar(
        id: number,
        nome: string,
        nacionalidade?: string
    ): Promise<void> {
        const autor = await this.autorService.update(
            id,
            nome,
            nacionalidade
        );

        console.log("\nAutor atualizado com sucesso!");
        console.log(`ID: ${autor.id}`);
        console.log(`Nome: ${autor.nome}`);
        console.log(`Nacionalidade: ${autor.nacionalidade ?? "Não informada"}`);
    }

    async excluir(id: number): Promise<void> {
        await this.autorService.delete(id);

        console.log("\nAutor excluído com sucesso!");
    }
}
