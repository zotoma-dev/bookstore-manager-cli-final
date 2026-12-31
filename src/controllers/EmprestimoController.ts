import { Emprestimo } from "../models/Emprestimo";
import { EmprestimoService } from "../services/EmprestimoService";

export class EmprestimoController {
    private readonly emprestimoService = new EmprestimoService();

    async registrar(livroId: number, clienteId: number): Promise<void> {
        const emprestimo = await this.emprestimoService.create(livroId, clienteId);
        console.log("\nEmpréstimo registrado com sucesso!");
        this.exibirEmprestimo(emprestimo);
    }

    async listarTodos(): Promise<void> {
        this.exibirLista(await this.emprestimoService.findAll(), "EMPRÉSTIMOS");
    }

    async buscarPorId(id: number): Promise<void> {
        const emprestimo = await this.emprestimoService.findById(id);
        console.log("\n========== EMPRÉSTIMO ENCONTRADO ==========");
        this.exibirEmprestimo(emprestimo);
    }

    async listarAtivos(): Promise<void> {
        this.exibirLista(await this.emprestimoService.findActive(), "EMPRÉSTIMOS ATIVOS");
    }

    async registrarDevolucao(id: number): Promise<void> {
        const emprestimo = await this.emprestimoService.returnLoan(id);
        console.log("\nDevolução registrada com sucesso!");
        this.exibirEmprestimo(emprestimo);
    }

    private exibirLista(emprestimos: Emprestimo[], titulo: string): void {
        if (emprestimos.length === 0) {
            console.log("\nNenhum empréstimo encontrado.");
            return;
        }
        console.log(`\n========== ${titulo} ==========`);
        emprestimos.forEach((emprestimo) => {
            console.log("------------------------------------------");
            this.exibirEmprestimo(emprestimo);
        });
    }

    private exibirEmprestimo(emprestimo: Emprestimo): void {
        console.log(`ID: ${emprestimo.id}`);
        console.log(`Livro: ${emprestimo.tituloLivro}`);
        console.log(`Cliente: ${emprestimo.nomeCliente}`);
        console.log(`Data do empréstimo: ${emprestimo.dataEmprestimo}`);
        console.log(`Data da devolução: ${emprestimo.dataDevolucao ?? "Não devolvido"}`);
        console.log(`Status: ${emprestimo.status}`);
    }
}
