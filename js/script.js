import { supabase } from './supabase-config.js'

// Inicializa o carrinho com o que estiver no localStorage ou um array vazio
window.carrinho = JSON.parse(localStorage.getItem('pedido')) || [];

// Chama a interface uma vez para exibir itens salvos anteriormente
document.addEventListener('DOMContentLoaded', () => {
    window.atualizarInterfaceCarrinho();
});

// Agora você usa 'supabase' diretamente para buscar os produtos
async function carregarProdutosDoBanco() {
    // 1. Busca todos os produtos do Supabase
    const { data: produtos, error } = await supabase
        .from('produtos-online') // Certifique-se de que o nome da tabela está correto
        .select('*');

    if (error) {
        console.error("Erro ao buscar produtos:", error.message);
        return;
    }

    // 2. Mapeamento das categorias para os IDs das seções no seu HTML
    const conteineres = {
        'hamburguers': document.querySelector('#hamburgers article'),
        'batatas': document.querySelector('#batatas article'),
        'arabe': document.querySelector('#arabe article'),
        'bebidas': document.querySelector('#bebidas article')
    };

    // 3. Limpa o conteúdo estático atual (opcional, se quiser manter apenas o banco)
    Object.values(conteineres).forEach(container => {
        if (container) container.innerHTML = '';
    });

    // 4. Renderiza cada produto na sua respectiva seção
    produtos.forEach(item => {
        const container = conteineres[item.categoria];

        if (container) {
            // Cria o ID dinâmico para o span de preço (ex: db-id-10)
            const idPreco = `db-id-${item.id}`;

            container.innerHTML += `
                <div>
                    <div class="img-container">
                        <img src="${item.imagem_url}" alt="${item.nome}" loading="lazy">
                    </div>
                    <h3>${item.nome}</h3>
                    <p><strong>Descrição:</strong> ${item.descricao || 'Sem descrição'}</p>
                    <p>Preço: R$ <span id="${idPreco}" style="color: green;">${item.preco.toFixed(2).replace('.', ',')}</span></p>
                    <button class="btn-add" onclick="adicionarAoCarrinho('${item.nome}', ${item.preco}, '${idPreco}')">
                        Adicionar
                    </button>
                </div>
            `;
        }
    });
}

// Executa a função ao carregar o script
carregarProdutosDoBanco();


 
 let cardcout=document.getElementById('cart-count')
 const btnFinalizar=document.getElementById('btn-finalizar')


 
//funçao mostrar seçao
 window.mostrarSecao = function mostrarSecao(idDaSecao) {
 
  const secoes = document.querySelectorAll('.conteudo');


  secoes.forEach(secao => {
    secao.style.display = 'none';
  });
  const secaoParaMostrar = document.getElementById(idDaSecao);
  secaoParaMostrar.style.display = 'block';
 }
 
//atualizar interface do carrinho
window.adicionarAoCarrinho = function(nomeItem, precoItemOriginal, idDoElemento) {
    let horaAtual = new Date().getHours(); 
    
    // Validação de horário (18h às 00h)
    if(horaAtual >= 18 && horaAtual < 24) {
        const elementoPreco = document.getElementById(idDoElemento);
        let precoFinal = precoItemOriginal;

        // Se o preço na tela for diferente (ex: editado pelo admin), usa o da tela
        if (elementoPreco) {
            const textoPreco = elementoPreco.innerText.replace('R$', '').replace(',', '.').trim();
            const precoNumerico = parseFloat(textoPreco);
            if (!isNaN(precoNumerico)) {
                precoFinal = precoNumerico;
            }
        }

        const novoItem = {
            idUnique: Date.now() + Math.random(), 
            nome: nomeItem,
            preco: precoFinal,
            quantidade: 1 
        };

        window.carrinho.push(novoItem);
        window.atualizarInterfaceCarrinho(); // Atualiza a lista lateral
        
        // Feedback visual
        Swal.fire({
            title: 'Adicionado!',
            text: `${nomeItem} foi para o carrinho.`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
        });
    } else {
        Swal.fire("A loja está fechada", "Aceitamos pedidos das 18h às 00h.", "error");
    }
}
window.removerDoCarrinho = function(index) {
    window.carrinho.splice(index, 1);
    window.atualizarInterfaceCarrinho();
};




window.abrirFecharCarrinho = function abrirFecharCarrinho(){
    const horaAtual = new Date().getHours(); // Simulando a hora atual para teste. Substitua por: new Date().getHours() para usar a hora real.

 if(horaAtual >= 18 && horaAtual < 24){
    const carLateral=document.getElementById('carrinho-lateral')
     //alterar classe do carinho lateral
     carLateral.classList.toggle('cart-open')
     carLateral.classList.toggle('cart-close')

}else {
    Swal.fire("A loja está fechada. Aceitamos pedidos das 18h às 00h.");
}
}
window.atualizarInterfaceCarrinho = function() {
    const containerItens = document.getElementById('carrinho-itens');
    const totalElemento = document.getElementById('cart-total');
    const cartCount = document.getElementById('cart-count');
    
    containerItens.innerHTML = '';
    let valorTotal = 0;
    let totalItens = 0;

    if (window.carrinho.length === 0) {
        containerItens.innerHTML = '<p style="text-align: center; padding: 20px;">Carrinho vazio</p>';
        totalElemento.innerText = 'R$ 0,00';
        if (cartCount) cartCount.innerText = '0';
        localStorage.setItem('totalpag', '0');
        localStorage.setItem('pedido', JSON.stringify([]));
        return;
    }

    window.carrinho.forEach((item, index) => {
        valorTotal += item.preco * item.quantidade;
        totalItens += item.quantidade;

        containerItens.innerHTML += `
            <div class="item-carrinho" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 5px;">
                <div style="flex: 1;">
                    <p style="margin: 0;"><strong>${item.nome}</strong></p>
                    <p style="margin: 0;"><small>R$ ${item.preco.toFixed(2).replace('.', ',')}</small></p>
                </div>
                <button onclick="removerDoCarrinho(${index})" style="color: red; background: none; border: none; cursor: pointer; font-weight: bold;">Remover</button>
            </div>
        `;
    });
    
    totalElemento.innerText = `R$ ${valorTotal.toFixed(2).replace('.', ',')}`;
    if (cartCount) cartCount.innerText = totalItens;
    localStorage.setItem('totalpag', valorTotal.toFixed(2));
    localStorage.setItem('pedido', JSON.stringify(window.carrinho));
}
//finalizar pedido ir para o pagamento


 //parte pagamento
 document.addEventListener('DOMContentLoaded', () => {
    //atualiza o status da loja 
    statusloja()
  const bairro = document.getElementById('bairro');
  const tpedido = document.getElementById('t-pedido');
  let txEntrega=document.getElementById('tx-entrega')

  
  let total = Number(localStorage.getItem('totalpag')) || 0;

  // mostra subtotal inicial
  if (tpedido) tpedido.innerText = `R$ ${total.toFixed(2)}`;

  // função para recalcular com taxa de entrega
  function atualizarTotalComTaxa() {
    let totalComTaxa = total;
    const bairroValor = bairro ? bairro.value : null;
   

    if (bairroValor === "bairro1") {
      totalComTaxa += 2.00;
      txEntrega.innerHTML=`+2,00`
    } else if (bairroValor === "bairro2") {
      totalComTaxa += 4.00;
      txEntrega.innerHTML=`+4,00`
    } else if (bairroValor === "bairro3") {
      totalComTaxa += 6.00;
        txEntrega.innerHTML=`+6,00`
    }

    if (tpedido){
        tpedido.innerText = `R$ ${totalComTaxa.toFixed(2)}`;
        localStorage.setItem('totalpag', String(totalComTaxa.toFixed(2)))
    }
  }

  // calcula inicialmente (caso já haja uma seleção)
  atualizarTotalComTaxa();

  // atualiza quando o usuário mudar o bairro
  if (bairro) {
    bairro.addEventListener('change', atualizarTotalComTaxa);
  }

});



//confirmar pedido
window.confirmarPedido = function confirmarPedido(){
    
    // usa optional chaining para evitar exceção caso o elemento não exista
    let formaDePagamento = document.getElementById('metodo-pagamento')?.value || '';
    let veriBairro = document.getElementById('bairro')?.value || ''
    let endereco = document.getElementById('endereco')?.value || ''
    let nome = document.getElementById('nome')?.value || ''
    
    // autenticação dos campos
   if (formaDePagamento && nome && endereco && veriBairro) {

        Swal.fire({
        title: "Pedido confirmado!",
        icon: "success",
        draggable: true
        });
        console.log('Pedido confirmado');
      enviarPedido()
   } else {
       Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Preencha todos os campos!",
        footer: '<a href="#">Why do I have this issue?</a>'
});
   }
}

//enviar pedido por whatsapp
window.enviarPedido = function enviarPedido() {
    const telefone = "5585997897202" //telefone que vai ser enviado pedido
    let pedidosalvo=localStorage.getItem('pedido')
    let valorpedido=localStorage.getItem('totalpag')
    const mensagem = document.getElementById('mensagem')?.value|| ''

    

    
    //formatar mensagem pedido
    let produtosPedido =JSON.parse(pedidosalvo)
    let pedidoformatado = produtosPedido.map(item => {
        return `${item.quantidade}x ${item.nome} - R$ ${item.preco}`
    }).join('\n')
   

   let formaDePagamento = document.getElementById('metodo-pagamento')?.value || '';
    let veriBairro = document.getElementById('bairro')?.value || ''
    let endereco = document.getElementById('endereco')?.value || ''
    let nome = document.getElementById('nome')?.value || ''
   
  const texto = `ola! Meu nome é *${nome}*\n*ENDEREÇO:*${endereco}\n*BAIROO:* ${veriBairro}\n\n*PEDIDO* ${pedidoformatado}\n\n *VALOR TOTAL:*${valorpedido} \n \n *forma de pagamento* ${formaDePagamento}\n \n *OBSERVAÇÔES*${mensagem}`

const urlWaMe = `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;

window.open(urlWaMe, '_blank');
localStorage.clear()
}
//funçao atuaçizar preços

//funçao mostrar seçao pagamento retirada ou entrega
window.retiradaEntrega = function(idsDaSecao) {
    // 1. Esconde as duas seções primeiro
    document.getElementById('pg-entrega').style.display = 'none';
    document.getElementById('pg-retirada').style.display = 'none';

    // 2. Mostra apenas a que foi clicada
    const secaoParaMostrar = document.getElementById(idsDaSecao);
    if (secaoParaMostrar) {
        secaoParaMostrar.style.display = 'block';
    }
}


//enviar pedido retirada
window.enviarPedidoRetirada = function enviarPedidoRetirada() {
    const telefone = "5585997897202" //telefone que vai ser enviado pedido
    let pedidosalvo=localStorage.getItem('pedido')
    let valorpedido=localStorage.getItem('totalpag')
    const mensagem = document.getElementById('mensagemRetirada')?.value|| ''
 

    

    
    //formatar mensagem pedido
    let produtosPedido =JSON.parse(pedidosalvo)
    let pedidoformatado = produtosPedido.map(item => {
        return `${item.quantidade}x ${item.nome} - R$ ${item.preco}`
    }).join('\n')
       
       let nome = document.getElementById('nomeRetirada')?.value || ''
       let formaDePagamento = document.getElementById('metodo-pagamentoRetirada')?.value || '';

   
    const texto = `ola! Meu nome é *${nome}*\n\n*PEDIDO* ${pedidoformatado}\n\n *VALOR TOTAL:*${valorpedido} \n \n *forma de pagamento* ${formaDePagamento}\n \n *OBSERVAÇÔES*${mensagem}`

    const urlWaMe = `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;

    window.open(urlWaMe, '_blank');
    localStorage.clear()
    
  
}


window.confirmarPedidoRetirada = function confirmarPedidoRetirada(){
      let formaDePagamento = document.getElementById('metodo-pagamentoRetirada')?.value || '';
      let nome = document.getElementById('nomeRetirada')?.value || ''
   
  if (formaDePagamento && nome) {
      alert('Pedido confirmado');
      enviarPedidoRetirada()
   } else {
     alert('Preencha todos os campos');
   }
}

window.statusloja = function statusloja(){
    let status = document.getElementById('status');
    let horaAtual = new Date().getHours();

    if(horaAtual >= 0 && horaAtual < 18){
       status.innerText = 'loja fechada ⛔';
       status.style.backgroundColor = 'red';
    } else if (horaAtual >= 23 && horaAtual < 24){
         status.innerText = 'loja fecha em breve 00 hrs ⚠️ ';
         status.style.backgroundColor = 'orange';


}
}


