$(document).ready(function() {
  let numeroFaturaAtual = null;

  // 1. Obter próximo número de fatura
  $.get("/fatura/novo-numero", function(data) {
    numeroFaturaAtual = data.numero;
    $("#numFat").text(numeroFaturaAtual);
  });

  // 2. Buscar cliente ao digitar documento
  $("#documento").on("keyup", function(e) {
    if (e.key === "Enter" || e.key === "Tab") {
      const doc = $(this).val().trim();
      if (doc) {
        $.get(`/fatura/cliente/${doc}`, function(cliente) {
          if (cliente && cliente.id) {
            $("#nome").val(cliente.nome);
            $("#tel").val(cliente.telefone);
            $("#end").val(cliente.endereco);
            $("#codigo").focus(); // Foca para iniciar venda
          } else {
            $("#nome,#tel,#end").val("");
            alert("Cliente não encontrado.");
          }
        });
      }
    }
  });

  // 3. Buscar produto ao digitar código
  $("#codigo").on("change", function() {
    const cod = $(this).val().trim();
    if (cod) {
      $.get(`/fatura/produto/${cod}`, function(prod) {
        if (prod && prod.codigo) {
          $("#descProd").val(prod.produto);
          $("#descricao").val(prod.descricao);
          $("#precoProd").val(prod.preco);
          $("#quantidade").val(1);
          calcularTotal();
          $("#quantidade").focus(); // Foca na quantidade
        } else {
          $("#descProd,#descricao,#precoProd,#quantidade,#subtotal").val("");
          alert("Produto não encontrado.");
        }
      });
    }
  });

  // 4. Calcular subtotal ao mudar quantidade
  $("#quantidade").on("input", calcularTotal);

  function calcularTotal() {
    const preco = parseFloat($("#precoProd").val()) || 0;
    const qtd = parseInt($("#quantidade").val()) || 0;
    $("#subtotal").val((preco * qtd).toFixed(2));
  }

    // 5.1 Atalho 'p' no campo quantidade para adicionar item
  $("#quantidade").on("keydown", function(e) {
    const tecla = e.key.toLowerCase();
    if (tecla === "p") {
      e.preventDefault();
      adicionarItem();
    }
  });

  // 5. Atalhos no campo #codigo: G para finalizar
  $("#codigo").on("keydown", function(e) {
    const tecla = e.key.toLowerCase();

    if (tecla === "g") {
      e.preventDefault();
      finalizarFatura();
    }
      });

  // 6. Adicionar item à pré-nota
  function adicionarItem() {
    const item = {
      numero_fatura: numeroFaturaAtual,
      documento: $("#documento").val().trim(),
      nome: $("#nome").val().trim(),
      codigo_produto: $("#codigo").val().trim(),
      produto: $("#descProd").val().trim(),
      quantidade: parseInt($("#quantidade").val()) || 0,
      preco: parseFloat($("#precoProd").val()) || 0,
      total: parseFloat($("#subtotal").val()) || 0
    };

    // Validação
    if (!item.documento || !item.nome) {
      alert("Informe o cliente antes de adicionar itens.");
      return;
    }

    if (!item.codigo_produto || !item.quantidade || !item.preco) {
      alert("Preencha os dados do produto corretamente.");
      return;
    }

    $.ajax({
      url: "/fatura/add-pre-nota",
      method: "POST",
      data: item,
      success: function(res) {
        $("#itens").append(`
          <tr>
            <td>${item.codigo_produto}</td>
            <td>${item.produto}</td>
            <td>${item.quantidade}</td>
            <td>${item.preco.toFixed(2)}</td>
            <td>${item.total.toFixed(2)}</td>
          </tr>
        `);
        $("#codigo,#descProd,#descricao,#precoProd,#quantidade,#subtotal").val("");
        $("#codigo").focus(); // Foca para próximo produto
      },
      error: function(err) {
        console.error("Erro ao adicionar item:", err.responseText || err);
        alert("Erro ao gravar pré-nota.");
      }
    });
  }

  // 7. Finalizar fatura
  function finalizarFatura() {
    const documento = $("#documento").val().trim();
    const nome = $("#nome").val().trim();

    if (!documento || !nome) {
      alert("Informe o documento e nome do cliente antes de finalizar.");
      return;
    }

    $.ajax({
      url: "/fatura/finalizar",
      method: "POST",
      data: { documento, nome },
      success: function(res) {
        alert(`Fatura ${res.numero_fatura} finalizada com sucesso!`);
        $("#itens").empty();
        $("#documento,#nome,#tel,#end").val("");
        $("#codigo,#descProd,#descricao,#precoProd,#quantidade,#subtotal").val("");

        $.get("/fatura/novo-numero", function(data) {
          numeroFaturaAtual = data.numero;
          $("#numFat").text(numeroFaturaAtual);
        });

        $("#documento").focus(); // Foca para iniciar nova fatura
      },
      error: function(err) {
        console.error("Erro ao finalizar fatura:", err.responseText || err);
        alert("Erro ao finalizar fatura.");
      }
    });
  }
});