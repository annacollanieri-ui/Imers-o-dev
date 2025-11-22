const cardContainer = document.querySelector(".card-container");
const campoBusca = document.querySelector("#campo-busca");
let dados = {};
let todosOsConsoles = [];
let todosOsEmuladores = [];

async function iniciarApp() {
    try {
        const resposta = await fetch("data.json");
        if (!resposta.ok) throw new Error(`HTTP error! status: ${resposta.status}`);
        dados = await resposta.json();

        todosOsConsoles = dados.fabricantes.flatMap(fabricante => 
            fabricante.consoles.map(console => ({...console, fabricante: fabricante.nome}))
        );

        prepararDadosEmuladores();

        const titulo = document.querySelector('header h1');
        if (titulo) {
            titulo.textContent += ' 🎮';
        }

        // Adiciona a dica abaixo da barra de busca
        const dicaBusca = document.createElement('p');
        dicaBusca.className = 'dica-busca';
        dicaBusca.textContent = 'Limpe para retornar à página inicial.';
        campoBusca.parentNode.insertBefore(dicaBusca, campoBusca.nextSibling);

        renderizarTelaInicialFabricantes();
        campoBusca.addEventListener("input", aplicarFiltroBusca);

    } catch (error) {
        console.error("Falha ao buscar dados (data.json não encontrado ou inválido):", error);
        cardContainer.innerHTML = "<h2>Erro ao carregar dados. Verifique o arquivo data.json.</h2>";
    }
}

function aplicarFiltroBusca() {
    const termoBusca = campoBusca.value.toLowerCase();

    if (termoBusca === "") {
        renderizarTelaInicialFabricantes();
        return;
    }

    if (termoBusca === "emuladores") {
        renderizarPaginaEmuladores();
        return;
    }

    const consolesFiltradosPorNome = todosOsConsoles.filter(console =>
        console.nome.toLowerCase().includes(termoBusca) || console.fabricante.toLowerCase().includes(termoBusca)
    );

    if (consolesFiltradosPorNome.length > 0 && dados.fabricantes.some(f => f.nome.toLowerCase() === termoBusca)) {
        renderizarConsoles(consolesFiltradosPorNome);
        return;
    }

    // Função auxiliar para encontrar o contexto da palavra
    const encontrarContexto = (texto, termo) => {
        const textoLimpo = texto.replace(/\*\*/g, '');
        const termoEscapado = termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(?:\\S+\\s+){0,2}\\b\\w*${termoEscapado}\\w*\\b(?:\\s+\\S+){0,2}`, 'i');
        const match = textoLimpo.match(regex);
        return match ? `...${match[0]}...` : termo;
    };

    let resultados = [];

    todosOsConsoles.forEach(console => {
        if (console.nome.toLowerCase().includes(termoBusca) || console.fabricante.toLowerCase().includes(termoBusca)) {
            const contexto = encontrarContexto(console.nome.toLowerCase().includes(termoBusca) ? console.nome : console.fabricante, termoBusca);
            resultados.push({ tipo: 'Console', termo: termoBusca, contexto: contexto, console: console });
        }
    });

    todosOsConsoles.forEach(console => {
        console.jogos.forEach(jogo => {
            if (jogo.nome.toLowerCase().includes(termoBusca)) {
                const contexto = encontrarContexto(jogo.nome, termoBusca);
                resultados.push({ tipo: 'Jogo', termo: termoBusca, contexto: contexto, console: console, jogo: jogo });
            }
        });
    });

    todosOsConsoles.forEach(console => {
        if (console.descricao.toLowerCase().includes(termoBusca)) {
            if (!resultados.some(r => r.tipo === 'Console' && r.console.nome === console.nome)) {
                const contexto = encontrarContexto(console.descricao, termoBusca);
                resultados.push({ tipo: 'Console (descrição)', termo: termoBusca, contexto: contexto, console: console });
            }
        }
    });

    todosOsEmuladores.forEach(emulador => {
        const mapaPlataformas = {
            pc_download: 'pc',
            android: 'android',
            iphone: 'iphone'
        };
        const plataformasTexto = Array.from(emulador.plataformas).map(p => mapaPlataformas[p] || p).join(' ');
        const textoBusca = `${emulador.nome} ${emulador.descricao} ${plataformasTexto}`;

        if (textoBusca.toLowerCase().includes(termoBusca)) {
            const contexto = encontrarContexto(plataformasTexto.toLowerCase().includes(termoBusca) ? plataformasTexto : textoBusca, termoBusca);
            resultados.push({ tipo: 'Emulador', termo: termoBusca, contexto: contexto, emulador: emulador });
        }
    });

    const resultadosUnicos = resultados.reduce((acc, current) => {
        const x = acc.find(item => item.console?.nome === current.console?.nome && item.emulador?.link === current.emulador?.link);
        if (!x) {
            return acc.concat([current]);
        } else {
            return acc;
        }
    }, []);

    if (resultadosUnicos.length > 0) {
        renderizarResultadosDeBusca(resultadosUnicos, termoBusca);
    } else {
        renderizarConsoles([]);
    }
}

function renderizarTelaInicialFabricantes() {
    cardContainer.innerHTML = "";
    dados.fabricantes.forEach(fabricante => {
        const cardFabricante = document.createElement("div");
        cardFabricante.className = "fabricante-card";
        cardFabricante.innerHTML = `
            <h2 class="logo-${fabricante.nome.toLowerCase()}">${fabricante.nome}</h2>
            <a href="#" class="saiba-mais-btn">Saiba Mais</a>
        `;
        cardFabricante.querySelector('.saiba-mais-btn').addEventListener('click', (e) => {
            e.preventDefault();
            campoBusca.value = fabricante.nome;
            aplicarFiltroBusca();
        });
        cardContainer.appendChild(cardFabricante);
    });
    const cardEmuladores = document.createElement("div");
    cardEmuladores.className = "fabricante-card";
    cardEmuladores.innerHTML = `
        <h2 class="logo-emuladores">Emuladores</h2>
        <a href="#" class="saiba-mais-btn">Ver Lista</a>
    `;
    cardEmuladores.querySelector('.saiba-mais-btn').addEventListener('click', (e) => {
        e.preventDefault();
        campoBusca.value = 'emuladores';
        aplicarFiltroBusca();
    });
    cardContainer.appendChild(cardEmuladores);
}

function renderizarConsoles(consolesParaRenderizar, termoParaDestacar = '') {
    cardContainer.innerHTML = "";

    if (consolesParaRenderizar.length === 0) {
        cardContainer.innerHTML = `<div class="fabricante-card"><h2>Nenhum resultado encontrado.</h2></div>`;
        return;
    }

    consolesParaRenderizar.forEach(consoleInfo => {
        const article = document.createElement("article");
        article.classList.add("card");

        const botoesContainer = document.createElement('div');
        botoesContainer.className = 'botoes-jogos-grid';
        consoleInfo.jogos.forEach(jogo => {
            const botao = document.createElement('button');
            botao.className = 'botao-jogo';

            if (termoParaDestacar && jogo.nome.toLowerCase().includes(termoParaDestacar.toLowerCase())) {
                const regex = new RegExp(`(${termoParaDestacar})`, 'gi');
                botao.innerHTML = jogo.nome.replace(regex, `<mark class="highlight">$1</mark>`);
            } else {
                botao.textContent = jogo.nome;
            }

            botao.dataset.nome = jogo.nome;
            botao.dataset.descricao = jogo.descricao_objetivo;
            botao.dataset.dificuldade = jogo.dificuldade;
            botao.dataset.linkVideo = jogo.link_video;
            botao.dataset.consoleNome = consoleInfo.nome;
            botao.addEventListener('click', (e) => mostrarDetalhesJogo(e.target.closest('button').dataset, article));
            botoesContainer.appendChild(botao);
        });
        article.innerHTML = `
            <div class="card-header">
                <h2>${consoleInfo.nome}</h2>
            </div>
            <a href="${consoleInfo.link_oficial}" target="_blank" class="saiba-mais-console">Sobre o console</a>
            <p><strong>Lançamento:</strong> ${consoleInfo.data_criacao}</p>
            <p class="descricao-console">${consoleInfo.descricao}</p>
            <div class="jogos-container">
                <h3>Jogos Famosos (Clique para ver no YouTube):</h3>
            </div>
        `;

        if (termoParaDestacar) {
            const descricaoElemento = article.querySelector('.descricao-console');
            const regex = new RegExp(`(${termoParaDestacar})`, 'gi');
            descricaoElemento.innerHTML = descricaoElemento.innerHTML.replace(regex, `<mark class="highlight">$1</mark>`);
        }

        article.querySelector('.jogos-container').appendChild(botoesContainer);

        cardContainer.appendChild(article);
    });
}

function mostrarDetalhesJogo(dadosJogo, cardOrigem) {
    const cardDetalheExistente = document.getElementById('card-detalhe-jogo');
    if (cardDetalheExistente) {
        cardDetalheExistente.remove();
    }

    const cardDetalhe = document.createElement('div');
    cardDetalhe.id = 'card-detalhe-jogo';
    cardDetalhe.className = 'card-detalhe-jogo';

    cardDetalhe.innerHTML = `
        <div class="card-detalhe-conteudo">
            <button class="card-detalhe-fechar">&times;</button>
            <h2>${dadosJogo.nome}</h2>
            <h3 class="console-nome-detalhe">${dadosJogo.consoleNome}</h3>
            <p><strong>Objetivo:</strong> ${dadosJogo.descricao}</p>
            <p><strong>Dificuldade:</strong> ${dadosJogo.dificuldade}</p>
            <a href="${dadosJogo.linkVideo}" class="saiba-mais-btn" target="_blank">Ver Gameplay</a>
        </div>
    `;

    cardDetalhe.querySelector('.card-detalhe-fechar').addEventListener('click', () => {
        cardDetalhe.remove();
    });

    cardContainer.appendChild(cardDetalhe);

    cardDetalhe.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderizarResultadosDeBusca(resultados, termoBusca) {
    cardContainer.innerHTML = "";

    const tituloResultados = document.createElement('h2');
    tituloResultados.className = 'titulo-resultados';
    tituloResultados.innerHTML = `Resultados da busca por: "<strong>${termoBusca}</strong>"`;
    cardContainer.appendChild(tituloResultados);

    resultados.forEach(resultado => {
        const card = document.createElement("div");
        card.className = "card-resultado-texto";
        let conteudoHTML = '';

        switch (resultado.tipo) {
            case 'Console':
            case 'Console (descrição)':
            case 'Jogo':
                conteudoHTML = `
                    <p><strong>Tipo:</strong> ${resultado.tipo}</p>
                    <p><strong>Contexto:</strong> ${resultado.contexto}</p>
                    <p><strong>Caminho:</strong> Fabricante: ${resultado.console.fabricante} > Console: ${resultado.console.nome}</p>
                    <a href="#" class="saiba-mais-btn" 
                       onclick="event.preventDefault(); renderizarConsoles([dados.fabricantes.find(f => f.nome === '${resultado.console.fabricante}').consoles.find(c => c.nome === '${resultado.console.nome}')], '${resultado.termo}')">
                       Acessar Console
                    </a>
                `;
                break;
            case 'Emulador':
                conteudoHTML = `
                    <p><strong>Tipo:</strong> ${resultado.tipo}</p>
                    <p><strong>Contexto:</strong> ${resultado.contexto}</p>
                    <p><strong>Caminho:</strong> Emuladores > ${resultado.emulador.nome}</p>
                    <a href="#" class="saiba-mais-btn" 
                       onclick="event.preventDefault(); renderizarPaginaEmuladores('${resultado.termo}')">
                       Acessar Emuladores
                    </a>
                `;
                break;
        }
        card.innerHTML = conteudoHTML;
        cardContainer.appendChild(card);
    });
}

function prepararDadosEmuladores() {
    const emuladoresMap = new Map();
    const descricoes = obterDescricoesEmuladores();

    todosOsConsoles.forEach(console => {
        if (console.emuladores) {
            Object.entries(console.emuladores).forEach(([plataforma, link]) => {
                if (!emuladoresMap.has(link)) {
                    const nome = new URL(link).hostname.replace('www.', '').split('.')[0];
                    emuladoresMap.set(link, {
                        nome: nome.charAt(0).toUpperCase() + nome.slice(1),
                        descricao: descricoes[link] || "Um emulador popular para diversos sistemas.",
                        plataformas: new Set([plataforma])
                    });
                } else {
                    const emuExistente = emuladoresMap.get(link);
                    emuExistente.plataformas.add(plataforma);
                }
            });
        }
    });
    todosOsEmuladores = Array.from(emuladoresMap.values());
}

function obterDescricoesEmuladores() {
    return {
        "https://www.retroarch.com/": "Uma interface para vários emuladores (cores), capaz de rodar jogos de dezenas de consoles. Altamente recomendado.",
        "https://stella-emu.github.io/": "O emulador de referência para o Atari 2600, com alta compatibilidade e precisão.",
        "https://www.snes9x.com/": "Um dos emuladores mais antigos e confiáveis para Super Nintendo (SNES), conhecido por sua portabilidade e compatibilidade.",
        "https://www.duckstation.org/": "Um emulador moderno de PlayStation focado em jogabilidade, velocidade e recursos de longo prazo.",
        "https://pcsx2.net/": "O emulador de PlayStation 2 mais completo e compatível, permitindo rodar a maioria dos jogos do console em alta definição.",
        "https://flycast.dev/": "Um emulador de Dreamcast, Naomi e Atomiswave. É um fork do Reicast com foco em melhorias e correções.",
        "https://altstore.io/": "Uma loja de aplicativos alternativa para iOS que permite a instalação de apps como o Delta, um emulador multi-sistema.",
        "https://playjs.purei.org/": "Um emulador de PlayStation 2 que roda diretamente no navegador, ideal para testes rápidos (ainda em desenvolvimento)."
    };
}

function renderizarPaginaEmuladores(termoParaDestacar = '') {
    cardContainer.innerHTML = "";

    const emuladoresUnicos = new Map();
    todosOsConsoles.forEach(console => {
        if (console.emuladores) {
            Object.entries(console.emuladores).forEach(([plataforma, link]) => {
                if (!emuladoresUnicos.has(link)) {
                    const nome = new URL(link).hostname.replace('www.', '').split('.')[0];
                    const descricoes = obterDescricoesEmuladores();
                    emuladoresUnicos.set(link, {
                        nome: nome.charAt(0).toUpperCase() + nome.slice(1),
                        link: link,
                        descricao: descricoes[link] || "Um emulador popular para diversos sistemas.",
                        plataformas: new Set([plataforma])
                    });
                } else {
                    const emuExistente = emuladoresUnicos.get(link);
                    emuExistente.plataformas.add(plataforma);
                }
            });
        }
    });

    if (emuladoresUnicos.size === 0) {
        cardContainer.innerHTML = `<h2>Nenhum emulador encontrado nos dados.</h2>`;
        return;
    }

    emuladoresUnicos.forEach(emu => {
        const mapaPlataformas = {
            pc_download: 'PC',
            android: 'Android',
            iphone: 'iPhone'
        };
        const plataformasTexto = Array.from(emu.plataformas).map(p => mapaPlataformas[p] || p).join(', ');

        const card = document.createElement("div");
        card.className = "card-emulador";
        card.innerHTML = `
            <h2>${emu.nome}</h2>
            <p class="descricao-emulador">${emu.descricao}</p>
            <p><strong>Plataformas:</strong> ${plataformasTexto}</p>
            <a href="${emu.link}" target="_blank" class="saiba-mais-btn">Acessar Site Oficial</a>
        `;

        if (termoParaDestacar) {
            const descricaoElemento = card.querySelector('.descricao-emulador');
            const regex = new RegExp(`(${termoParaDestacar})`, 'gi');
            descricaoElemento.innerHTML = descricaoElemento.innerHTML.replace(regex, `<mark class="highlight">$1</mark>`);
        }

        cardContainer.appendChild(card);
    });
}

iniciarApp();
