document.addEventListener("DOMContentLoaded", function () {
  // Modelos
  const modelosDeReceitas = {
    "brigadeiro-tradicional": {
      nome: "Brigadeiro Tradicional",
      ingredientes: [
        { nome: "Leite Condensado (lata)", qtd: 1 },
        { nome: "Chocolate em Pó (col. sopa)", qtd: 4 },
        { nome: "Manteiga (col. sopa)", qtd: 1 },
        { nome: "Granulado (g)", qtd: 100 },
      ],
    },
    brownie: {
      nome: "Brownie (Forma 20x20)",
      ingredientes: [
        { nome: "Chocolate Meio Amargo (g)", qtd: 200 },
        { nome: "Manteiga (g)", qtd: 100 },
        { nome: "Açúcar (xícara)", qtd: 1 },
        { nome: "Ovos", qtd: 2 },
        { nome: "Farinha de Trigo (xícara)", qtd: 0.5 },
      ],
    },
  };

  function formatCurrency(value) {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  // Lógica da calculadora
  function adicionarIngrediente(nome = "", qtd = "") {
    const container = document.getElementById("ingredientes-container");
    if (!container) return;

    const div = document.createElement("div");
    div.className = "input-group mb-2";
    div.innerHTML = `
            <input type="text" class="form-control" placeholder="Nome do ingrediente" data-field="nome" value="${nome}">
            <input type="number" class="form-control" placeholder="Qtd" data-field="qtd" min="0" value="${qtd}">
            <input type="number" class="form-control" placeholder="Custo (R$)" data-field="custo" step="0.01" min="0">
            <button class="btn btn-outline-danger btn-remove-ingrediente" type="button"><i class="fas fa-times"></i></button>
        `;
    container.appendChild(div);
  }

  function carregarModelo(event) {
    const modeloId = event.target.value;
    const container = document.getElementById("ingredientes-container");
    container.innerHTML = ""; // Limpa ingredientes existentes

    if (modelosDeReceitas[modeloId]) {
      const modelo = modelosDeReceitas[modeloId];
      modelo.ingredientes.forEach((ing) => {
        adicionarIngrediente(ing.nome, ing.qtd);
      });
    } else {
      adicionarIngrediente(); // Adiciona uma linha vazia se nenhum modelo for selecionado
    }
    calcularPreco(); // Recalcula após carregar o modelo
  }

  function calcularPreco() {
    const ingredientesCustoTotal = Array.from(
      document.querySelectorAll("#ingredientes-container .input-group")
    ).reduce((total, group) => {
      const custoInput = group.querySelector('[data-field="custo"]');
      const custo = parseFloat(custoInput.value) || 0;
      return total + custo;
    }, 0);

    const tempoMaoObra =
      parseFloat(document.getElementById("tempo-mao-obra").value) || 0;
    const valorHora =
      parseFloat(document.getElementById("valor-hora").value) || 0;
    const custoEmbalagem =
      parseFloat(document.getElementById("custo-embalagem").value) || 0;
    const custosFixosPerc =
      parseFloat(document.getElementById("custos-fixos").value) || 0;
    const margemLucroPerc =
      parseFloat(document.getElementById("margem-lucro").value) || 0;
    const quantidade =
      parseInt(document.getElementById("quantidade-unidades").value) || 1;

    const custoMaoObra = tempoMaoObra * valorHora;
    const custoProducao = ingredientesCustoTotal + custoMaoObra + custoEmbalagem;
    const custoComFixos = custoProducao / (1 - custosFixosPerc / 100);
    const precoSugeridoTotal = custoComFixos * (1 + margemLucroPerc / 100);
    const precoPorUnidade = precoSugeridoTotal / quantidade;

    atualizarResultado(
      custoProducao,
      precoSugeridoTotal,
      precoPorUnidade,
      quantidade
    );
  }

  function atualizarResultado(
    custoTotal,
    precoTotal,
    precoUnitario,
    quantidade
  ) {
    const resultadoDiv = document.getElementById("resultado-calculo");
    if (!resultadoDiv) return;

    if (isNaN(precoUnitario) || precoUnitario <= 0) {
      resultadoDiv.innerHTML = `<h6 class="text-muted">Preencha os campos para ver o resultado</h6>`;
      return;
    }
    resultadoDiv.innerHTML = `
            <div class="w-100">
                <p class="text-muted mb-1">Preço Sugerido por Unidade</p>
                <h1 class="display-5 fw-bold" style="color: var(--rosa-escuro);">${formatCurrency(
                  precoUnitario
                )}</h1>
                <hr class="my-3">
                <ul class="list-group list-group-flush text-start">
                    <li class="list-group-item d-flex justify-content-between"><span>Custo Total de Produção:</span> <strong>${formatCurrency(
                      custoTotal
                    )}</strong></li>
                    <li class="list-group-item d-flex justify-content-between"><span>Rendimento:</span> <strong>${quantidade} unidades</strong></li>
                    <li class="list-group-item d-flex justify-content-between"><span>Preço Total da Receita:</span> <strong>${formatCurrency(
                      precoTotal
                    )}</strong></li>
                </ul>
            </div>`;
  }

  // EVENT LISTENERS
  document
    .getElementById("add-ingrediente-btn")
    ?.addEventListener("click", () => adicionarIngrediente());
  document
    .getElementById("modelo-receita")
    ?.addEventListener("change", carregarModelo);

  document
    .querySelector(".calculadora-container")
    ?.addEventListener("input", calcularPreco);

  document
    .getElementById("ingredientes-container")
    ?.addEventListener("click", function (e) {
      if (e.target.closest(".btn-remove-ingrediente")) {
        e.target.closest(".input-group").remove();
        calcularPreco();
      }
    });

  // Inicia com uma linha de ingrediente vazia
  adicionarIngrediente();
});


