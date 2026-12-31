export interface IEmprestimo {
    id?: number;
    livroId: number;
    tituloLivro: string;
    clienteId: number;
    nomeCliente: string;
    dataEmprestimo: string;
    dataDevolucao?: string;
    status: "ATIVO" | "DEVOLVIDO";
}

export class Emprestimo implements IEmprestimo {
    public id?: number;
    public livroId: number;
    public tituloLivro: string;
    public clienteId: number;
    public nomeCliente: string;
    public dataEmprestimo: string;
    public dataDevolucao?: string;
    public status: "ATIVO" | "DEVOLVIDO";

    constructor(
        livroId: number,
        tituloLivro: string,
        clienteId: number,
        nomeCliente: string,
        dataEmprestimo: string,
        dataDevolucao: string | undefined,
        status: "ATIVO" | "DEVOLVIDO",
        id?: number
    ) {
        this.id = id;
        this.livroId = livroId;
        this.tituloLivro = tituloLivro;
        this.clienteId = clienteId;
        this.nomeCliente = nomeCliente;
        this.dataEmprestimo = dataEmprestimo;
        this.dataDevolucao = dataDevolucao;
        this.status = status;
    }
}
