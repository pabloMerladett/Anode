$(document).ready(function () {
  // Foco inicial
  $("#doc").focus();

  // ENTER no documento → busca cliente e gera número
  $("#doc").on("keypress", function (e) {
    if (e.which === 13) {
      const doc = $("#doc").val().trim();
      if (!doc) return;
      $.get(`/fatura/cliente/${doc}`, (cli) => {
        if (!cli.id) return alert("Cliente não encontrado");
        $("#nome").val(cli.nome);
        $("#tel").val(cli.telefone);
        $("#end").val(cli.endereco);
        $.get("/fatura/novo-numero", (resp) => {
          $("#numFat").text(resp.numero);
          limparItens();
          $("#codProd").focus();
        });
      });
    }
  });

  // ENTER no código → busca produto, foca QTD
  $("#codProd").on("keypress", function (e) {
    if (e.which === 13) {
      const cod = $("#codProd").val().trim();
      if (!cod) return;
      $.get(`/fatura/produto/${cod}`, (prod) => {
        if (!prod.id) return alert("Produto não encontrado");
        $("#descProd").val(prod.produto);
        $("#precoProd").val(prod.preco);
        $("#qtd").focus();
      });
    }

    // tecla G → finalizar fatura
    if (e.which === 71 || e.which === 103) {
      finalizarFatura();
    }
  });

  // Calcula subtotal na digitação
  $("#qtd").on("input", function () {
    const preco = parseFloat($("#precoProd").val() || 0);
    const qtd = parseFloat($(this).val() || 0);
    $("#subtotal").val((preco * qtd).toFixed(2));
  });

  // tecla P → lança item
  $("#qtd").on("keypress", function (e) {
    if (e.which === 80 || e.which === 112) {
      inserirItem();
    }
  });

  function inserirItem() {
    const numeroFatura = $("#numFat").text();
    const codigo_produto = $("#codProd").val();
    const produto = $("#descProd").val();
    const quantidade = parseFloat($("#qtd").val());
    const preco_unitario = parseFloat($("#precoProd").val());
    const subtotal = parseFloat($("#subtotal").val());
    if (!numeroFatura || !codigo_produto || !quantidade) return;

    $.post("/fatura/add-item",
      { numeroFatura, codigo_produto, produto, quantidade, preco_unitario, subtotal },
      () => {
        carregarItens(numeroFatura);
        limparProduto();
        $("#codProd").focus();
      }
    );
  }

  function carregarItens(numero) {
    $.get(`/fatura/itens/${numero}`, (dados) => {
      let html = "", total = 0;
      dados.forEach(i => {
        html += `<tr>
          <td>${i.codigo_produto}</td>
          <td>${i.produto}</td>
          <td>${i.quantidade}</td>
          <td>${i.preco_unitario}</td>
          <td>${i.subtotal.toFixed(2)}</td>
        </tr>`;
        total += i.subtotal;
      });
      $("#itens").html(html);
      $("#total").text(total.toFixed(2));
    });
  }

  function finalizarFatura() {
    if (!confirm("Gerar fatura oficial?")) return;

    const numeroFatura = $("#numFat").text();
    const documento = $("#doc").val();
    const nome = $("#nome").val();
    const total = $("#total").text();

    $.post("/fatura/finalizar",
      { numeroFatura, documento, nome, total },
      () => {
        alert("Fatura salva com sucesso!");
        limparTudo();
      }
    );
  }

  function limparProduto() {
    $("#codProd,#descProd,#precoProd,#qtd,#subtotal").val("");
  }

  function limparItens() {
    $("#itens").html("");
    $("#total").text("0.00");
  }

  function limparTudo() {
    $("#doc,#nome,#tel,#end").val("");
    limparProduto();
    limparItens();
    $("#numFat").text("-");
    $("#doc").focus();
  }
});

