export interface ILivro {
    id?: number;
    titulo: string;
    ano?: number;
    quantidadeTotal: number;
    quantidadeDisponivel: number;
    autorId: number;
    nomeAutor?: string;
}

export class Livro implements ILivro {
    public id?: number;
    public titulo: string;
    public ano?: number;
    public quantidadeTotal: number;
    public quantidadeDisponivel: number;
    public autorId: number;
    public nomeAutor?: string;

    constructor(
        titulo: string,
        autorId: number,
        ano?: number,
        quantidadeTotal: number = 1,
        quantidadeDisponivel: number = quantidadeTotal,
        id?: number,
        nomeAutor?: string
    ) {
        this.id = id;
        this.titulo = titulo;
        this.autorId = autorId;
        this.ano = ano;
        this.quantidadeTotal = quantidadeTotal;
        this.quantidadeDisponivel = quantidadeDisponivel;
        this.nomeAutor = nomeAutor;
    }
}
