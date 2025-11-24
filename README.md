Dev.: Anna Cristina Collanieri 

🕹️ Base de Conhecimento Retrô: Plataforma Interativa de Consoles Clássicos

📄 Visão Geral do Projeto
A Base de Conhecimento Retrô é uma aplicação web desenvolvida em HTML, CSS e JavaScript Vanilla, que simula uma Single Page Application (SPA). O objetivo é catalogar e organizar de forma inteligente informações essenciais sobre fabricantes, consoles e jogos icônicos das eras 8-bit, 16-bit e 3D inicial (Atari, Sega, Nintendo, Sony).

A aplicação transforma dados estruturados em JSON em uma plataforma de consulta fluida, altamente pesquisável e com foco na usabilidade.

✨ Funcionalidades Técnicas e Destaques
O projeto foi construído para demonstrar o domínio de conceitos avançados de JavaScript e arquitetura web, excedendo os requisitos básicos de uma simples filtragem de dados.
A busca realiza uma filtragem multicritério (por Fabricante, Console, Jogo e Descrição).
Identifica o termo e extrai um trecho da frase onde a palavra foi encontrada, exibindo-o nos resultados.

Guia de Emuladores Dinâmico:

Toda a navegação (inicial, listagem de consoles e resultados de busca) é gerenciada via JavaScript, garantindo uma transição de tela rápida e a experiência de uma aplicação moderna.

Design e Responsividade:

Apresenta um design coeso em Dark Mode, utilizando tipografia temática e um layout totalmente adaptável (100% responsivo) construído com CSS Grid, garantindo a qualidade visual em qualquer dispositivo.

🛠️ Tecnologias Utilizadas
Estrutura: HTML5

Estilização: CSS3 (Incluindo CSS Grid e Variáveis CSS)

Lógica: JavaScript (Vanilla)

Dados: JSON (Estrutura de Dados Complexa)


👨‍💻 Modo de Uso da Aplicação
A Plataforma Interativa foi projetada para uma navegação rápida e intuitiva, operando como um Single Page Application (SPA), o que significa que as transições de tela ocorrem sem recarregar a página.

1. Navegação Base e Telas Principais
Ao abrir a aplicação, a Tela Inicial exibe cards de Fabricantes (como Nintendo, Sega, etc.) e um card dedicado ao Guia de Emuladores.

Para ver os Consoles de um Fabricante: Clique no botão "Saiba Mais" no card desejado. A tela será atualizada para mostrar todos os consoles daquela empresa.

Para acessar o Guia de Emuladores: Clique no botão "Ver Lista" no card de Emuladores.

2. Utilizando a Busca Avançada
O campo de busca (#campo-busca) é o filtro principal e aceita diferentes tipos de termos.

Busca Direta: Se você digitar o nome exato de um console ou fabricante (ex: PlayStation 2 ou Sega), a tela é atualizada imediatamente para mostrar os cards dos consoles correspondentes.

Busca Multicritério por Palavra-Chave: Digite um termo genérico, como uma característica (portátil) ou o nome de um jogo específico (Mario).

O sistema exibirá uma Lista de Resultados em cards de texto.

Cada resultado indicará o tipo de informação encontrada (Console, Jogo ou Descrição), mostrará um snippet de contexto da frase onde a palavra foi localizada e fornecerá um link para Acessar o Console em questão.

Acesso Rápido ao Guia: Para ir diretamente para a lista de emuladores a partir de qualquer tela, digite a palavra-chave especial: emuladores.

3. Visualizando Detalhes do Jogo
Ao visualizar os cards de um console:

Localize a seção "Jogos Famosos" no card do console.

Clique em qualquer um dos botões de jogo.

Um Card de Detalhes Flutuante aparecerá, contendo o objetivo do jogo, o nível de dificuldade e um link direto para o Gameplay (YouTube).

Para fechar o card de detalhes, use o (×) no canto superior.

Dica: Para retornar à tela inicial principal a partir de qualquer visualização, basta limpar completamente o campo de busca.
