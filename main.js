import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";

const orcamento = new ControleOrcamento(100);
const api = new ComprasApi();

let itens = [];

const listaEl = document.getElementById("lista");
const mensagemEl = document.getElementById("mensagem");
const qtdItensEl = document.getElementById("qtd-itens");
const totalEl = document.getElementById("total");
const saldoEl = document.getElementById("saldo");
const descontoEl = document.getElementById("desconto");
const statusOrcamentoEl = document.getElementById("status-orcamento");

function atualizarTela() {
    listaEl.textContent = "";

    itens.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item.formatarTexto();
        listaEl.appendChild(li);
    });

    const resumo = orcamento.calcularResumo(itens);

    qtdItensEl.textContent = resumo.quantidadeItens;
    totalEl.textContent = `R$ ${resumo.total.toFixed(2)}`;
    saldoEl.textContent = `R$ ${resumo.saldo.toFixed(2)}`;

    if (resumo.estourado) {
        statusOrcamentoEl.textContent = "Orçamento estourado!";
        statusOrcamentoEl.classList.add("alerta");
    } else {
        statusOrcamentoEl.textContent = "Dentro do orçamento";
        statusOrcamentoEl.classList.remove("alerta");
    }

    if (resumo.valorComDesconto !== null) {
        descontoEl.textContent = `Desconto de 10% aplicado! Total final: R$ ${resumo.valorComDesconto.toFixed(2)}`;
    } else {
        descontoEl.textContent = "";
    }
}

async function carregarLista() {
    mensagemEl.textContent = "Carregando lista...";

    try {
        const dados = await api.listar();
        itens = dados.map((dado) => new ItemCompra(dado));

        if (itens.length === 0) {
            mensagemEl.textContent = "Nenhum item na lista.";
        } else {
            mensagemEl.textContent = "";
        }
    } catch (erro) {
        mensagemEl.textContent = erro.message;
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
        mensagemEl.textContent = "Informe o nome do item.";
        return;
    }

    if (isNaN(preco) || preco <= 0) {
        mensagemEl.textContent = "Informe um preço válido maior que zero.";
        return;
    }

    if (isNaN(quantidade) || quantidade < 1) {
        mensagemEl.textContent = "Informe uma quantidade válida (mínimo 1).";
        return;
    }

    const payload = {
        nome,
        preco,
        quantidade,
        detalhes: categoriaValor ? { categoria: categoriaValor } : null,
    };

    mensagemEl.textContent = "Salvando item...";

    try {
        const itemCriado = await api.criar(payload);
        itens = [...itens, new ItemCompra(itemCriado)];

        mensagemEl.textContent = "";
        atualizarTela();

        inputNome.value = "";
        inputCategoria.value = "";
        inputPreco.value = "";
        inputQtd.value = "1";
    } catch (erro) {
        mensagemEl.textContent = erro.message;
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
