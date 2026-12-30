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
const chave = i => i.tmdb ? `${i.tmdb.tipo}${i.tmdb.id}${i.tmdb.tipo === 'tv' || i.serie ? normalizar(i.titulo) : ''}` : `${normalizar(i.original || i.titulo)} ${i.ano}`;
export const outrasCopias = (itens, item) => itens.filter(i => i.id !== item.id && chave(i) === chave(item));

// Série e temporadas de uma fita. O campo "serie" existe quando ela mistura temporadas ou tem página própria.
const serieDe = i => i.serie || (i.tmdb?.tipo === 'tv' ? { id: i.tmdb.id, temporadas: i.tmdb.temporada ? [i.tmdb.temporada] : [] } : null);
export const temporadas = item => {
  const n = serieDe(item)?.temporadas || [];
  return n.length ? `${n.map(x => `${x}ª`).join(', ').replace(/, ([^,]*)$/, ' e $1')} temporada${n.length > 1 ? 's' : ''}` : '';
};

// "1º episódio da 2ª temporada", com o título nacional e o original.
export const episodios = item => (item.serie?.episodios || []).map(e => ({
  titulo: e.titulo || e.original, original: e.titulo && e.original !== e.titulo ? e.original : '', posicao: `${e.numero}º ${e.ate ? `e ${e.ate}º episódios` : 'episódio'} da ${e.temporada}ª temporada`
}));

// Fitas diferentes da mesma série: as que têm alguma temporada em comum e as demais, em ordem de temporada.
const daSerie = (itens, item) => serieDe(item)
  ? itens.filter(i => serieDe(i)?.id === serieDe(item).id && chave(i) !== chave(item)) : [];
const emComum = (i, item) => serieDe(i).temporadas.some(n => serieDe(item).temporadas.includes(n));
export const mesmaTemporada = (itens, item) => daSerie(itens, item).filter(i => emComum(i, item));
export const mesmaSerie = (itens, item) => daSerie(itens, item).filter(i => !emComum(i, item))
  .sort((a, b) => (serieDe(a).temporadas[0] || 99) - (serieDe(b).temporadas[0] || 99));

export const seguro = url => /^https:\/\//.test(url || '') ? url : '';

// Só links que levam direto à página do filme. O Discogs é para fitas de música, como shows e clipes. Onde ele não tem página, o link fica vazio e o botão não aparece.
// Fita com episódios de uma série leva à temporada, quando ela é conhecida.
export const links = item => {
  const temporada = item.tmdb?.temporada;
  return {
    imdb: item.filme?.imdb ? `https://www.imdb.com/title/${item.filme.imdb}/${temporada ? `episodes/?season=${temporada}` : ''}` : '',
    filmow: seguro(item.filmow),
    discogs: seguro(item.discogs),
    tmdb: item.tmdb ? `https://www.themoviedb.org/${item.tmdb.tipo}/${item.tmdb.id}${temporada ? `/season/${temporada}` : ''}?language=pt-BR` : ''
  };
};
