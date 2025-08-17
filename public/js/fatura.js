$(document).ready(function() {
  let numeroFaturaAtual = null;

  // 1. Obter próximo número de fatura do servidor
  $.get("/fatura/novo-numero", function(data) {
    numeroFaturaAtual = data.numero;
    $("#numFat").text(numeroFaturaAtual);
  });

// Buscar cliente ao digitar documento
$("#documento").on("keyup", function(e) {
  // Se pressionou Enter ou Tab, faz a busca
  if(e.key === "Enter" || e.key === "Tab") {
    const doc = $(this).val().trim();
    if(doc) {
      $.get(`/fatura/cliente/${doc}`, function(cliente) {
        if(cliente && cliente.id) {
          $("#nome").val(cliente.nome);
          $("#tel").val(cliente.telefone);
          $("#end").val(cliente.endereco);
        } else {
          $("#nome,#tel,#end").val("");
        }
      });
    }
  }
});


  // 3. Buscar produto ao digitar código
  $("#codigo").on("change", function() {
    const cod = $(this).val().trim();
    if(cod) {
      $.get(`/fatura/produto/${cod}`, function(prod) {
        if(prod && prod.codigo) {
          $("#descProd").val(prod.produto);
          $("#descricao").val(prod.descricao);
          $("#precoProd").val(prod.preco);
          $("#quantidade").val(1);
          calcularTotal();
        } else {
          $("#descProd,#descricao,#precoProd,#quantidade,#subtotal").val("");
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

  // 5. Adicionar item ao pré-nota ao pressionar P
  $("#quantidade").on("keydown", function(e) {
    if(e.key.toLowerCase() === "p") {
      e.preventDefault();
      adicionarItem();
    }
  });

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

    // Validação mínima
    if(!item.documento || !item.codigo_produto || !item.quantidade) {
      alert("Preencha todos os campos obrigatórios.");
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
        // limpa campos produto
        $("#codigo,#descProd,#descricao,#precoProd,#quantidade,#subtotal").val("");
      },
      error: function(err) {
        console.error("Erro ao adicionar item à pre_nota:", err.responseText || err);
        alert("Erro ao gravar pré-nota");
      }
    });
  }

});
