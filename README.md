# Videoteca Luidy

Catálogo online do meu acervo pessoal de mídia física: mais de 370 fitas VHS, do cinema mudo aos anos 2000, com muito terror no meio. Cada fita tem foto própria, e quase todas têm a ficha do filme.

### [Visitar a videoteca →](https://luidyvcc.github.io/videoteca/)

[![Capas de fitas VHS com o nome Videoteca Luidy no centro](compartilhar.jpg)](https://luidyvcc.github.io/videoteca/)

## O que dá para fazer

- **Buscar** pelo título nacional ou original, com ou sem acento.
- **Filtrar** por gênero, ano ou década, distribuidora e áudio, combinando os filtros.
- **Abrir uma fita** para ver a foto ampliada, os dados da cópia e, quando o filme está identificado, sinopse, direção e elenco.
- **Seguir para outros sites**, com links para IMDb, Filmow, TMDB e trailer, ou Discogs, no caso de shows e clipes.
- **Compartilhar** o que está na tela: o link guarda o tema, os filtros e a fita aberta. No WhatsApp e nas redes sociais, o link de uma fita mostra a foto dela, com uma etiqueta nas cores do tema. Por exemplo, [À Beira da Loucura no tema Cinema](https://luidyvcc.github.io/videoteca/cinema/a-beira-da-loucura-1994/) ou [as fitas de terror da América Vídeo](https://luidyvcc.github.io/videoteca/america/?genero=Terror&distribuidora=Am%C3%A9rica+V%C3%ADdeo).

## Temas

O site tem oito visuais, cada um com seu endereço.

| | |
|:---:|:---:|
| [![Tema Locadora](compartilhar.jpg)](https://luidyvcc.github.io/videoteca/locadora/)<br>**Locadora** | [![Tema Locadora à noite](compartilhar-noite.jpg)](https://luidyvcc.github.io/videoteca/noite/)<br>**Locadora à noite** |
| [![Tema América Vídeo](compartilhar-america.jpg)](https://luidyvcc.github.io/videoteca/america/)<br>**América Vídeo** | [![Tema Vintage](compartilhar-vintage.jpg)](https://luidyvcc.github.io/videoteca/vintage/)<br>**Vintage** |
| [![Tema Neon](compartilhar-neon.jpg)](https://luidyvcc.github.io/videoteca/neon/)<br>**Neon** | [![Tema Cinema](compartilhar-cinema.jpg)](https://luidyvcc.github.io/videoteca/cinema/)<br>**Cinema** |
| [![Tema Terror](compartilhar-terror.jpg)](https://luidyvcc.github.io/videoteca/terror/)<br>**Terror** | [![Tema Cemitério](compartilhar-cemiterio.jpg)](https://luidyvcc.github.io/videoteca/cemiterio/)<br>**Cemitério** |

## Telas

Alguns exemplos, no computador e no celular. Cada imagem leva à mesma tela no site.

### No computador

| | |
|:---:|:---:|
| [![Página principal no computador, tema Vintage](telas/vintage-web-inicio.webp)](https://luidyvcc.github.io/videoteca/vintage/)<br>Página principal, tema Vintage | [![Fita A Ambulância aberta no computador, tema Locadora](telas/locadora-web-fita.webp)](https://luidyvcc.github.io/videoteca/locadora/#a-ambulancia-1990)<br>Fita aberta, tema Locadora |
| [![Página principal no computador, tema Neon](telas/neon-web-inicio.webp)](https://luidyvcc.github.io/videoteca/neon/)<br>Página principal, tema Neon | [![Fita Metrópolis aberta no computador, tema Cinema](telas/cinema-web-fita.webp)](https://luidyvcc.github.io/videoteca/cinema/#metropolis-1927)<br>Fita aberta, tema Cinema |

### No celular

| | | | |
|:---:|:---:|:---:|:---:|
| [![Página principal no celular, tema Locadora](telas/locadora-mobile-inicio.webp)](https://luidyvcc.github.io/videoteca/locadora/)<br>Locadora | [![Fita Falcão aberta no celular, tema América Vídeo](telas/america-mobile-fita.webp)](https://luidyvcc.github.io/videoteca/america/#falcao-o-campeao-dos-campeoes-1987)<br>América Vídeo | [![Página principal no celular, tema Terror](telas/terror-mobile-inicio.webp)](https://luidyvcc.github.io/videoteca/terror/)<br>Terror | [![Fita A Noite dos Mortos Vivos aberta no celular, tema Cemitério](telas/cemiterio-mobile-fita.webp)](https://luidyvcc.github.io/videoteca/cemiterio/#a-noite-dos-mortos-vivos-1981)<br>Cemitério |

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Página | HTML, CSS e JavaScript puro, em módulos ES, sem framework nem dependências |
| Dados | Um arquivo JSON, lido pelo navegador |
| Fotos | WebP em três tamanhos, geradas com Pillow |
| Fichas dos filmes | API do TMDB |
| Programa de cadastro | Python, com servidor HTTP da biblioteca padrão e tela em HTML e JavaScript |
| Testes | `unittest` no Python e uma página de testes para as regras de filtro |
| Hospedagem | GitHub Pages, a partir do ramo `main` |

Não há banco de dados, servidor próprio nem etapa de build: os arquivos deste repositório são exatamente os que o navegador recebe.

## Como funciona

O projeto tem duas partes: o programa de cadastro, que roda só no meu computador e não está neste repositório, e o site, que é o que você vê aqui.

```mermaid
flowchart LR
  A[Foto da fita] --> B[Programa de cadastro<br>em Python]
  T[API do TMDB] --> B
  B --> C[colecao.json<br>e fotos WebP]
  C -->|git push| D[Este repositório]
  D --> E[GitHub Pages]
```

1. **Leitura.** O nome do arquivo da foto segue um padrão, `Título (Título original, 1988) [Distribuidora, Áudio, VHS]`, e dele saem os dados da fita.
2. **Fotos.** Cada foto é cortada em quadrado, perde os metadados e é salva em 400, 1000 e até 2000 pixels: para a grade, a fita aberta e a tela cheia.
3. **Fichas.** O programa procura o filme no TMDB e guarda sinopse, direção, elenco, gêneros e trailer. O que fica em dúvida é conferido à mão.
4. **Publicação.** Os dados internos são retirados, o `colecao.json` público é gravado e tudo é enviado ao GitHub com o Git.

No navegador, `site.js` baixa a coleção uma vez e monta a grade. Busca e filtros rodam ali mesmo, sem novas consultas, e as fotos só carregam quando estão para aparecer na tela.

### Estrutura

```text
├── index.html          página principal, no tema Locadora
├── america/, neon/…    uma página por tema e, dentro, uma por fita, geradas a partir de index.html
├── colecao.json        todas as fitas e as fichas dos filmes
├── fotos/              fotos em WebP: <id>-400, <id>-1000 e <id>-2000
├── links/              imagem do link de cada fita, em cada tema
├── fontes/             fontes em WOFF2, servidas pelo próprio site
├── site.js             grade, filtros, fita aberta e endereço
├── filtro.js           regras de busca, filtro e ordem, sem acesso à página
├── visor.js            foto em tela cheia, com zoom
├── temas.js            seletor de temas
├── tema-inicial.js     aplica o tema antes de a página aparecer
├── endereco.js         endereço de cada tema e de cada fita
├── dom.js              funções curtas para criar elementos
├── estilo.css          estrutura visual e tema Locadora
├── temas.css           cores, letras e enfeites dos outros temas
├── telas/              prints usados neste README
└── compartilhar*.jpg   imagem do link da página principal e de cada tema
```

### Formato dos dados

Cada fita é um item de `colecao.json`. Este exemplo está resumido:

```json
{
  "id": "a-ambulancia-1990",
  "midia": "VHS",
  "titulo": "A Ambulância",
  "original": "The Ambulance",
  "ano": 1990,
  "distribuidoras": ["Abril Vídeo"],
  "audio": "Legendado",
  "exemplar": 1,
  "tmdb": { "tipo": "movie", "id": 79509 },
  "filme": {
    "direcao": ["Larry Cohen"],
    "generos": ["Ação", "Thriller", "Comédia"],
    "minutos": 96
  }
}
```

### Algumas escolhas

- **Temas por variáveis CSS.** Todos usam o mesmo HTML; `temas.css` troca principalmente cores, letras e medidas.
- **Uma página por tema e por fita.** WhatsApp e Facebook leem só o HTML fixo e ignoram o que vem depois do `#`. Por isso cada tema e cada fita têm o próprio endereço, com a sua imagem. As páginas e as imagens são geradas em Python, com Pillow, e só o que mudou é refeito. O endereço sem tema abre o último que a pessoa usou.
- **Estado no endereço.** Filtros vão na consulta (`?genero=Terror`) e a fita aberta vai no caminho (`/neon/akira-1988/`). Os links antigos, com `#`, continuam abrindo.
- **Transições nativas.** A foto se move da grade até a fita aberta com a View Transitions API. Onde ela não existe, ou para quem prefere menos movimento, a troca é direta.
- **Acessibilidade.** O site funciona pelo teclado e descreve fotos, filtros e botões para leitores de tela.

## Rodar no computador

### Pré-requisitos

- [Python 3](https://www.python.org/downloads/), só para abrir um servidor local. Qualquer outro servidor de arquivos estáticos também serve.
- [Git](https://git-scm.com/downloads), para baixar o repositório. Sem ele, use **Code → Download ZIP** no GitHub.
- Um navegador atual.
- Cerca de 550 MB livres, por causa das fotos.

Não há nada para instalar com `npm` ou `pip`, nem chave do TMDB para configurar: as fichas já estão em `colecao.json`.

### Passo a passo

```sh
git clone https://github.com/luidyvcc/videoteca.git
cd videoteca
python -m http.server 8000
```

Depois, abra <http://localhost:8000>. No macOS e no Linux, o comando pode ser `python3`. Para encerrar, aperte Ctrl+C.

Abrir o `index.html` direto não funciona, porque o navegador bloqueia os módulos e a leitura da coleção.

## Créditos

<a href="https://www.themoviedb.org/"><img src="tmdb.svg" alt="TMDB" width="120"></a>

As fichas dos filmes vêm do TMDB. *This product uses the TMDB API but is not endorsed or certified by TMDB.*

As fotos são do meu acervo. As artes das capas e os nomes dos filmes pertencem aos seus donos; este é um catálogo pessoal, e nada aqui está à venda.
