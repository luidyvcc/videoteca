# Videoteca Luidy

Catálogo online do meu acervo pessoal de mídia física: mais de 370 fitas VHS, do cinema mudo aos anos 2000, com muito terror no meio. Cada fita tem foto própria, e quase todas têm a ficha do filme.

### [Visitar a videoteca →](https://luidyvcc.github.io/videoteca/)

[![Capas de fitas VHS com o nome Videoteca Luidy no centro](compartilhar.jpg)](https://luidyvcc.github.io/videoteca/)

## O que dá para fazer

- **Buscar** pelo título nacional ou original, com ou sem acento.
- **Filtrar** por gênero, ano ou década, distribuidora e áudio, combinando os filtros.
- **Abrir uma fita** para ver a foto ampliada, os dados da cópia e, quando o filme está identificado, sinopse, direção e elenco.
- **Seguir para outros sites**, com links para IMDb, Filmow, TMDB e trailer.
- **Compartilhar** o que está na tela: o link guarda o tema, os filtros e a fita aberta. Por exemplo, [as fitas de terror da América Vídeo](https://luidyvcc.github.io/videoteca/america/?genero=Terror&distribuidora=Am%C3%A9rica+V%C3%ADdeo).

## Temas

O site tem oito visuais, cada um com seu endereço.

| | |
|:---:|:---:|
| [![Tema Locadora](compartilhar.jpg)](https://luidyvcc.github.io/videoteca/)<br>**Locadora** | [![Tema Locadora à noite](compartilhar-noite.jpg)](https://luidyvcc.github.io/videoteca/noite/)<br>**Locadora à noite** |
| [![Tema América Vídeo](compartilhar-america.jpg)](https://luidyvcc.github.io/videoteca/america/)<br>**América Vídeo** | [![Tema Vintage](compartilhar-vintage.jpg)](https://luidyvcc.github.io/videoteca/vintage/)<br>**Vintage** |
| [![Tema Neon](compartilhar-neon.jpg)](https://luidyvcc.github.io/videoteca/neon/)<br>**Neon** | [![Tema Cinema](compartilhar-cinema.jpg)](https://luidyvcc.github.io/videoteca/cinema/)<br>**Cinema** |
| [![Tema Terror](compartilhar-terror.jpg)](https://luidyvcc.github.io/videoteca/terror/)<br>**Terror** | [![Tema Cemitério](compartilhar-cemiterio.jpg)](https://luidyvcc.github.io/videoteca/cemiterio/)<br>**Cemitério** |

## Como funciona

É um site estático em HTML, CSS e JavaScript puro, sem framework nem etapa de build, publicado no GitHub Pages.

| Arquivo | Conteúdo |
|---|---|
| `colecao.json` | Todas as fitas e as fichas dos filmes |
| `fotos/` | Fotos em WebP, em três tamanhos |
| `site.js` | A página: grade, filtros e fita aberta |
| `filtro.js` | Regras de busca, filtro e ordem |
| `temas.css`, `temas.js` | Cores, letras e seletor dos temas |
| `neon/`, `terror/` e outras | Uma página por tema, geradas a partir de `index.html` |

O cadastro das fitas é feito em um programa próprio, em Python, que roda no meu computador e não faz parte deste repositório. Ele prepara as fotos, busca as fichas no TMDB e publica as mudanças aqui.

### Rodar no computador

Com o Python instalado, dentro da pasta do repositório:

```sh
python -m http.server 8000
```

Depois, abra <http://localhost:8000>. Abrir o `index.html` direto não funciona, porque o navegador bloqueia a leitura da coleção.

## Créditos

<a href="https://www.themoviedb.org/"><img src="tmdb.svg" alt="TMDB" width="120"></a>

As fichas dos filmes vêm do TMDB. *This product uses the TMDB API but is not endorsed or certified by TMDB.*

As fotos são do meu acervo. As artes das capas e os nomes dos filmes pertencem aos seus donos; este é um catálogo pessoal, e nada aqui está à venda.
