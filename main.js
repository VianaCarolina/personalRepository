import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";

const orcamento = new ControleOrcamento(100);
const api = new ComprasApi();

let itens = [];

const listaElement = document.getElementById("lista");
const mensagemElement = document.getElementById("mensagem");
const qtdItensElement = document.getElementById("qtd-itens");
const totalElement = document.getElementById("total");
const saldoElement = document.getElementById("saldo");
const descontoElement = document.getElementById("desconto");
const statusOrcamentoElement = document.getElementById("status-orcamento");

function atualizarTela() {
    listaElement.textContent = "";

    itens.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item.formatarTexto();
        listaElement.appendChild(li);
    });

    const resumo = orcamento.calcularResumo(itens);

    qtdItensElement.textContent = resumo.quantidadeItens;
    totalElement.textContent = `R$ ${resumo.total.toFixed(2)}`;
    saldoElement.textContent = `R$ ${resumo.saldo.toFixed(2)}`;

    if (resumo.estourado) {
        statusOrcamentoElement.textContent = "Orçamento estourado!";
        statusOrcamentoElement.classList.add("alerta");
    } else {
        statusOrcamentoElement.textContent = "Dentro do orçamento";
        statusOrcamentoElement.classList.remove("alerta");
    }

    if (resumo.valorComDesconto !== null) {
        descontoElement.textContent = `Desconto de 10% aplicado! Total final: R$ ${resumo.valorComDesconto.toFixed(2)}`;
    } else {
        descontoElement.textContent = "";
    }
}

async function carregarLista() {
    mensagemElement.textContent = "Carregando lista...";

    try {
        const dados = await api.listar();
        itens = dados.map((dado) => new ItemCompra(dado));

        if (itens.length === 0) {
            mensagemElement.textContent = "Nenhum item na lista.";
        } else {
            mensagemElement.textContent = "";
        }
    } catch (erro) {
        mensagemElement.textContent = erro.message;
    } finally {
        atualizarTela();
    }
}

document.getElementById("btn-adicionar").addEventListener("click", async () => {
    const inputNome = document.getElementById("nome");
    const inputCategoria = document.getElementById("categoria");
    const inputPreco = document.getElementById("preco");
    const inputQtd = document.getElementById("quantidade");

    const nome = inputNome.value.trim();
    const categoriaValor = inputCategoria.value.trim();
    const preco = parseFloat(inputPreco.value);
    const quantidade = parseInt(inputQtd.value, 10);

    if (nome === "") {
        mensagemElement.textContent = "Informe o nome do item.";
        return;
    }

    if (isNaN(preco) || preco <= 0) {
        mensagemElement.textContent = "Informe um preço válido maior que zero.";
        return;
    }

    if (isNaN(quantidade) || quantidade < 1) {
        mensagemElement.textContent = "Informe uma quantidade válida (mínimo 1).";
        return;
    }

    const dadosItem = {
        nome,
        preco,
        quantidade,
        detalhes: categoriaValor ? { categoria: categoriaValor } : null,
    };

    mensagemElement.textContent = "Salvando item...";

    try {
        const itemCriado = await api.criar(dadosItem);
        itens = [...itens, new ItemCompra(itemCriado)];

        mensagemElement.textContent = "";
        atualizarTela();

        inputNome.value = "";
        inputCategoria.value = "";
        inputPreco.value = "";
        inputQtd.value = "1";
    } catch (erro) {
        mensagemElement.textContent = erro.message;
    }
});

document.getElementById("btn-desfazer").addEventListener("click", () => {
    itens = itens.slice(0, -1);
    atualizarTela();
});

document.getElementById("btn-limpar").addEventListener("click", () => {
    itens = [];
    atualizarTela();
});

carregarLista();
