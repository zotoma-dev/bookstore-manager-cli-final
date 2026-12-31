import { Emprestimo } from "../models/Emprestimo";
import { EmprestimoRepository } from "../repositories/EmprestimoRepository";

export class EmprestimoService {
    private readonly emprestimoRepository = new EmprestimoRepository();

    async create(livroId: number, clienteId: number): Promise<Emprestimo> {
        this.validarId(livroId, "livro");
        this.validarId(clienteId, "cliente");
        return this.emprestimoRepository.create(livroId, clienteId);
    }

    async findAll(): Promise<Emprestimo[]> {
        return this.emprestimoRepository.findAll();
    }

    async findById(id: number): Promise<Emprestimo> {
        this.validarId(id, "empréstimo");
        const emprestimo = await this.emprestimoRepository.findById(id);
        if (!emprestimo) throw new Error("Empréstimo não encontrado.");
        return emprestimo;
    }

    async findActive(): Promise<Emprestimo[]> {
        return this.emprestimoRepository.findActive();
    }

    async returnLoan(id: number): Promise<Emprestimo> {
        this.validarId(id, "empréstimo");
        return this.emprestimoRepository.returnLoan(id);
    }

    private validarId(id: number, entidade: string): void {
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error(`O ID do ${entidade} deve ser um número inteiro positivo.`);
        }
    }
}
