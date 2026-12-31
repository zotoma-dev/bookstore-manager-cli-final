import { Cliente } from "../models/Cliente";
import { ClienteService } from "../services/ClienteService";

export class ClienteController {
    private readonly clienteService = new ClienteService();

    async cadastrar(nome: string, email: string, telefone?: string): Promise<void> {
        const cliente = await this.clienteService.create(nome, email, telefone);
        console.log("\nCliente cadastrado com sucesso!");
        this.exibirCliente(cliente);
    }

    async listarTodos(): Promise<void> {
        const clientes = await this.clienteService.findAll();
        if (clientes.length === 0) {
            console.log("\nNenhum cliente cadastrado.");
            return;
        }
        console.log("\n========== CLIENTES CADASTRADOS ==========");
        clientes.forEach((cliente) => {
            console.log("------------------------------------------");
            this.exibirCliente(cliente);
        });
    }

    async buscarPorId(id: number): Promise<void> {
        const cliente = await this.clienteService.findById(id);
        console.log("\n========== CLIENTE ENCONTRADO ==========");
        this.exibirCliente(cliente);
    }

    async atualizar(id: number, nome?: string, email?: string, telefone?: string): Promise<void> {
        const cliente = await this.clienteService.update(id, nome, email, telefone);
        console.log("\nCliente atualizado com sucesso!");
        this.exibirCliente(cliente);
    }

    async excluir(id: number): Promise<void> {
        await this.clienteService.delete(id);
        console.log("\nCliente excluído com sucesso!");
    }

    private exibirCliente(cliente: Cliente): void {
        console.log(`ID: ${cliente.id}`);
        console.log(`Nome: ${cliente.nome}`);
        console.log(`E-mail: ${cliente.email}`);
        console.log(`Telefone: ${cliente.telefone ?? "Não informado"}`);
    }
}
