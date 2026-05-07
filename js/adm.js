    import { supabase } from './supabase-config.js';

   
supabase.auth.onAuthStateChange((event, session) => {
    if (!session) {
        window.location.href = "login-adm.html";
    }
});

    // Função de Salvar Preços
window.atualizarPrecoComSweetAlert = async function() {
    // 1. Primeiro passo: Selecionar a Categoria
    const { value: categoria } = await Swal.fire({
        title: 'Selecione a Categoria',
        input: 'select',
        inputOptions: {
            'hamburguers': 'Hambúrgueres',
            'arabe': 'Árabe',
            'batatas': 'Batatas',
            'bebidas': 'Bebidas'
        },
        inputPlaceholder: 'Escolha uma categoria',
        showCancelButton: true
    });

    if (!categoria) return;

    // 2. Buscar produtos dessa categoria no Supabase
    Swal.fire({ title: 'Carregando produtos...', didOpen: () => Swal.showLoading() });
    
    const { data: produtos, error } = await supabase
        .from('produtos-online')
        .select('id, nome')
        .eq('categoria', categoria);

    if (error || !produtos.length) {
        return Swal.fire('Aviso', 'Nenhum produto encontrado nesta categoria.', 'info');
    }

    // Criar as opções para o select de produtos
    let opcoesProdutos = '';
    produtos.forEach(p => {
        opcoesProdutos += `<option value="${p.id}">${p.nome} (ID: ${p.id})</option>`;
    });

    // 3. Segundo passo: Selecionar o Produto e definir o novo preço
    const { value: formValues } = await Swal.fire({
        title: 'Atualizar Preço',
        html: `
            <label>Produto:</label>
            <select id="swal-id-produto" class="swal2-select" style="width: 80%;">
                ${opcoesProdutos}
            </select>
            <label>Novo Preço (R$):</label>
            <input id="swal-novo-preco" type="number" step="0.01" class="swal2-input" placeholder="0.00" style="width: 80%;">
        `,
        focusConfirm: false,
        showCancelButton: true,
        preConfirm: () => {
            const id = document.getElementById('swal-id-produto').value;
            const preco = document.getElementById('swal-novo-preco').value;
            if (!preco) {
                Swal.showValidationMessage('Digite o novo preço!');
                return false;
            }
            return { id, preco };
        }
    });

    // 4. Salvar no Banco
    if (formValues) {
        try {
            const { error: updateError } = await supabase
                .from('produtos-online')
                .update({ preco: parseFloat(formValues.preco) })
                .eq('id', formValues.id);

            if (updateError) throw updateError;

            Swal.fire('Sucesso!', 'Preço atualizado!', 'success');
            
            // Se você tiver a função de listagem na tela, chame-a aqui para atualizar o valor visualmente
            if (typeof renderizarItensPorCategoria === "function") renderizarItensPorCategoria();
            
        } catch (err) {
            Swal.fire('Erro', err.message, 'error');
        }
    }
};

  
//
    
  

    window.mudarAba = function(aba) {
    // 1. Atualiza a classe 'active' nos botões do menu lateral
    const botoes = document.querySelectorAll('.nav-item');
    botoes.forEach(botao => botao.classList.remove('active'));
    
    // Encontra o botão clicado e adiciona a classe 'active'
    const botaoClicado = Array.from(botoes).find(b => b.getAttribute('onclick').includes(aba));
    if (botaoClicado) botaoClicado.classList.add('active');

    // 2. Elementos que vão mudar o conteúdo
    const titulo = document.getElementById('titulo-pagina');
    const contentArea = document.querySelector('.content-area');

    // 3. Renderiza o conteúdo de acordo com a aba selecionada
    if (aba === 'resumo') {
        titulo.innerText = 'Adicionar item';
        contentArea.innerHTML = `
           <div class="dashboard-card">
                <h3>Cadastrar Produto no Cardápio</h3>
                <p>Preencha os dados abaixo para adicionar um novo item ao Smoky One.</p>
                 
            <div class="form-group">
                <label for="categoria-item">Categoria</label>
                <select id="categoria-item">
                    <option value="hamburguers">Hambúrgueres</option>
                    <option value="arabe">Árabe</option>
                    <option value="batatas">Batatas</option>
                    <option value="bebidas">Bebidas</option>
                </select>
            </div>
                
                
                <div class="form-group">
                    <label for="nome-item">Nome do Item</label>
                    <input type="text" id="nome-item" placeholder="Ex: Bacon Burger Especial">
                </div>
                 
                <div class="form-group">
                    <label for="desc-item">Descrição</label>
                    <textarea id="desc-item" placeholder="Detalhes do item, ingredientes, etc..."></textarea>
                </div>

                <div class="form-group">
                    <label for="preco-item">Preço (R$)</label>
                    <input type="number" id="preco-item" step="0.01" placeholder="0.00">
                </div>

             <div class="form-group">
                    <label>Foto do Produto</label>
                    <div class="upload-container" onclick="document.getElementById('foto-item').click()">
                        <span id="upload-label">📸 Clique para selecionar ou arraste a imagem</span>
                        <input type="file" id="foto-item" accept="image/*" style="display: none;" onchange="previewImagem(event)">
                        <img id="preview-img" src="#" alt="Preview" style="display: none; max-width: 100%; border-radius: 8px; margin-top: 10px;">
                    </div>
                </div>

                <button class="btn-acao" onclick="salvarItemComFoto()">Salvar Item</button>
            </div>
        `;
    } else if (aba === 'comandas') {
       titulo.innerText = 'Impressão de Comandas';
        contentArea.innerHTML = `
            <div class="dashboard-card">
                <h3>Imprimir Pedido (WhatsApp)</h3>
                <p>Cole abaixo o texto do pedido enviado pelo cliente:</p>
                <textarea id="texto-pedido" class="textarea-comanda" placeholder="Cole o pedido aqui..."></textarea>
                <button onclick="imprimirComanda()" class="btn-print">🖨️ Imprimir Comanda</button>
            </div>
        `;
    } else if (aba === 'produtos') {
        titulo.innerText = 'Gerenciamento de Produtos';
        contentArea.innerHTML = `
            <div class="dashboard-card">
                <h3>Adicionar / Editar Produtos</h3>
                <p>Cadastre novos itens, altere fotos ou mude os preços do cardápio do Smoky One.</p>
                <br>
                <button onclick="atualizarPrecoComSweetAlert()" style="background-color: var(--success); color: white; padding: 12px; border: none; border-radius: 8px; cursor: pointer; font-weight: bold;">
                    Atualizar Preço Rápido (Prompt)
                </button>
            </div>
        `;
    }
};


window.imprimirComanda = function() {
    const texto = document.getElementById('texto-pedido').value;
    if (!texto.trim()) {
        alert("Por favor, cole um pedido para imprimir.");
        return;
    }

    const printArea = document.getElementById('printable-area');
    // Formata o texto para manter as quebras de linha
    printArea.innerHTML = `
        <div class="ticket-header">
            <h2>Cardapio ONLINE</h2>
            <p>PEDIDO DE VENDA</p>
            <p>----------------------------</p>
        </div>
        <pre>${texto}</pre>
        <div class="ticket-footer">
            <p>----------------------------</p>
            <p>Obrigado pela preferência!</p>
        </div>
    `;

    window.print();
};
window.salvarItemComFoto = async function() {
    const nome = document.getElementById('nome-item').value;
    const descricao = document.getElementById('desc-item').value;
    const preco = parseFloat(document.getElementById('preco-item').value);

    const categoriaSelect = document.getElementById('categoria-item');
    const categoria = categoriaSelect ? categoriaSelect.value : 'hamburgers';
    const fotoArquivo = document.getElementById('foto-item').files[0];

    if (!nome || !preco || !fotoArquivo) {
        return Swal.fire("Atenção", "Preencha o nome, preço e selecione uma foto!", "warning");
    }

    try {
        Swal.fire({ title: 'Salvando...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        // 1. Upload da Foto para o Storage
        const nomeArquivo = `${Date.now()}_${fotoArquivo.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('imagens-cardapio')
            .upload(nomeArquivo, fotoArquivo);

        if (uploadError) throw uploadError;

        // 2. Pegar a URL Pública da foto
        const { data: urlData } = supabase.storage
            .from('imagens-cardapio')
            .getPublicUrl(nomeArquivo);

        const urlFinalDaImagem = urlData.publicUrl;

        // 3. Inserir na Tabela de Produtos
        const { error: dbError } = await supabase
            .from('produtos-online')
            .insert([{
                nome,
                descricao,
                preco,
                imagem_url: urlFinalDaImagem,
                categoria: categoria // Você pode tornar isso dinâmico depois
            }]);

        if (dbError) throw dbError;

        Swal.fire("Sucesso!", "Produto cadastrado com foto!", "success");
        // Limpar formulário ou recarregar lista
        
    } catch (err) {
        Swal.fire("Erro no processo", err.message, "error");
    }
};  

window.previewImagem = function(event) {
    const input = event.target;
    const preview = document.getElementById('preview-img');
    const label = document.getElementById('upload-label');

    if (input.files && input.files[0]) {
        const reader = new FileReader();

        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block'; // Mostra a imagem
            label.style.display = 'none';    // Esconde o texto "Clique para selecionar"
        };

        reader.readAsDataURL(input.files[0]);
    }
};