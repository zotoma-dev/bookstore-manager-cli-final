import { Cliente } from "../models/Cliente";
import { ClienteRepository } from "../repositories/ClienteRepository";

export class ClienteService {
    private readonly clienteRepository = new ClienteRepository();

    async create(nome: string, email: string, telefone?: string): Promise<Cliente> {
        const nomeValidado = this.validarNome(nome);
        const emailValidado = this.validarEmail(email);
        try {
            return await this.clienteRepository.create(
                nomeValidado, emailValidado, this.normalizarTelefone(telefone)
            );
        } catch (error: unknown) {
            if (this.temCodigo(error, "23505")) {
                throw new Error("Já existe um cliente cadastrado com este e-mail.");
            }
            throw error;
        }
    }

    async findAll(): Promise<Cliente[]> {
        return this.clienteRepository.findAll();
    }

    async findById(id: number): Promise<Cliente> {
        this.validarId(id);
        const cliente = await this.clienteRepository.findById(id);
        if (!cliente) throw new Error("Cliente não encontrado.");
        return cliente;
    }

    async update(id: number, nome?: string, email?: string, telefone?: string): Promise<Cliente> {
        this.validarId(id);
        const atual = await this.clienteRepository.findById(id);
        if (!atual) throw new Error("Cliente não encontrado.");

        const nomeFinal = nome?.trim() ? this.validarNome(nome) : atual.nome;
        const emailFinal = email?.trim() ? this.validarEmail(email) : atual.email;
        const telefoneFinal = telefone?.trim() ? this.normalizarTelefone(telefone) : atual.telefone;
        try {
            const atualizado = await this.clienteRepository.update(
                id, nomeFinal, emailFinal, telefoneFinal
            );
            if (!atualizado) throw new Error("Cliente não encontrado.");
            return atualizado;
        } catch (error: unknown) {
            if (this.temCodigo(error, "23505")) {
                throw new Error("Já existe um cliente cadastrado com este e-mail.");
            }
            throw error;
        }
    }

    async delete(id: number): Promise<void> {
        this.validarId(id);
        const atual = await this.clienteRepository.findById(id);
        if (!atual) throw new Error("Cliente não encontrado.");
        try {
            const excluido = await this.clienteRepository.delete(id);
            if (!excluido) throw new Error("Não foi possível excluir o cliente.");
        } catch (error: unknown) {
            if (this.temCodigo(error, "23503")) {
                throw new Error("Não é possível excluir este cliente porque existem empréstimos vinculados a ele.");
            }
            throw error;
        }
    }

    private validarNome(nome: string): string {
        if (typeof nome !== "string" || !nome.trim()) throw new Error("O nome do cliente é obrigatório.");
        return nome.trim();
    }

    private validarEmail(email: string): string {
        const normalizado = typeof email === "string" ? email.trim() : "";
        if (!normalizado) throw new Error("O e-mail do cliente é obrigatório.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizado)) {
            throw new Error("Informe um e-mail válido.");
        }
        return normalizado;
    }

    private validarId(id: number): void {
        if (!Number.isInteger(id) || id <= 0) throw new Error("O ID deve ser um número inteiro positivo.");
    }

    private normalizarTelefone(telefone?: string): string | undefined {
        const normalizado = telefone?.trim();
        return normalizado || undefined;
    }

    private temCodigo(error: unknown, codigo: string): boolean {
        return typeof error === "object" && error !== null &&
            "code" in error && error.code === codigo;
    }
}
