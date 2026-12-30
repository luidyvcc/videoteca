// Regras de busca, ordem e links. Sem acesso à página.
export const normalizar = texto => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const decada = item => item.ano ? Math.floor(item.ano / 10) * 10 : null;
export const nomeDecada = d => d >= 2000 || d < 1920 ? `Anos ${d}` : `Anos ${d % 100}`;

const noAno = (item, ano) => {
  if (!ano) return true;
  if (ano === 'sem') return !item.ano;
  return ano[0] === 'd' ? decada(item) === Number(ano.slice(1)) : item.ano === Number(ano);
};

// O TMDB dá nomes próprios aos gêneros de séries; aqui eles viram os mesmos dos filmes.
const DE_SERIE = { 'Sci-Fi & Fantasy': ['Ficção científica', 'Fantasia'], 'Action & Adventure': ['Ação', 'Aventura'] };
export const generosDe = item => [...new Set((item.filme?.generos || []).flatMap(g => DE_SERIE[g] || [g]))];
export const audioDe = item => item.importada ? 'Importado' : item.audio;

export function filtrar(itens, { busca = '', genero = '', ano = '', distribuidora = '', audio = '' }) {
  const palavras = normalizar(busca).split(' ');
  return itens.filter(item => {
    const texto = normalizar(`${item.titulo} ${item.original}`);
    return (!genero || generosDe(item).includes(genero)) && (!distribuidora || item.distribuidoras.includes(distribuidora)) &&
      (!audio || audioDe(item) === audio) && noAno(item, ano) && palavras.every(p => texto.includes(p));
  });
}

export const ordenar = itens => {
  const c = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true, ignorePunctuation: true });
  return [...itens].sort((a, b) => c.compare(a.titulo, b.titulo) || (a.ano || 0) - (b.ano || 0) || a.exemplar - b.exemplar);
};

// Fitas de uma série têm episódios diferentes: só são cópias quando o título também é igual.
const chave = i => i.tmdb ? `${i.tmdb.tipo}${i.tmdb.id}${i.tmdb.tipo === 'tv' ? normalizar(i.titulo) : ''}` : `${normalizar(i.original || i.titulo)} ${i.ano}`;
export const outrasCopias = (itens, item) => itens.filter(i => i.id !== item.id && chave(i) === chave(item));

export const seguro = url => /^https:\/\//.test(url || '') ? url : '';

export function links(item) {
  const q = encodeURIComponent(item.original || item.titulo);
  return {
    imdb: item.filme?.imdb ? `https://www.imdb.com/title/${item.filme.imdb}/` : `https://www.imdb.com/find/?q=${q}`,
    filmow: seguro(item.filmow) || `https://filmow.com/buscar/?q=${encodeURIComponent(item.titulo)}`,
    tmdb: item.tmdb ? `https://www.themoviedb.org/${item.tmdb.tipo}/${item.tmdb.id}?language=pt-BR` : `https://www.themoviedb.org/search?query=${q}`
  };
}
