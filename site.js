import { $, el } from './dom.js';
// O número muda junto com filtro.js: sem ele, o navegador poderia misturar a versão guardada com a nova.
import { audioDe, decada, episodios, filtrar, generosDe, links, mesmaSerie, mesmaTemporada, nomeDecada, ordenar, outrasCopias, seguro, temporadas } from './filtro.js?v=4';
import { abrirVisor } from './visor.js';
import { caminho } from './endereco.js?v=2';

// Um filme identificado sem título original cadastrado tem o mesmo título nos dois.
const tituloOriginal = item => item.original || (item.filme ? item.titulo : '');

const grade = $('#grade'), painel = el('section', { class: 'aberto', 'aria-label': 'Detalhes do filme', hidden: true });
const gaveta = $('#filtro'), botaoFiltro = $('#abrir-filtro');
const filtros = { busca: $('#busca'), genero: $('#genero'), ano: $('#ano'), distribuidora: $('#distribuidora'), audio: {
  get value() { return $('[name=audio]:checked', gaveta)?.value || ''; },
  set value(v) { gaveta.querySelectorAll('[name=audio]').forEach(r => { r.checked = r.value === v; }); }
} };
const cards = new Map();
const NOME = 'Videoteca Luidy';
let itens = [], variasMidias = false, atual = null;

const foto = (item, tamanho, extra = {}) => el('img', {
  src: `fotos/${item.id}-${tamanho}.webp`, alt: `Foto: ${item.titulo}, ${item.midia}`, width: String(tamanho), height: String(tamanho), ...extra
});

const CORES_AUDIO = { Legendado: 'legendado', Dublado: 'dublado', Nacional: 'nacional', Importado: 'importado' };

// Faixa no canto da foto. Um áudio fora dos conhecidos aparece em cinza; a fita importada mostra sempre "Importado".
function faixa(audio) {
  const curto = audio.length > 10 ? `${audio.slice(0, 8).trim()}…` : audio;
  return el('span', { class: `faixa ${CORES_AUDIO[audio] || ''}`, role: 'img', 'aria-label': `Áudio: ${audio}` }, el('b', {}, curto));
}
// Só são exemplares repetidos as fitas da mesma edição: mesmo filme, título, mídia, distribuidora e áudio.
const edicao = i => JSON.stringify([i.titulo, i.midia, i.importada, [...i.distribuidoras].sort(), i.audio]).toLowerCase();
const repetidas = item => outrasCopias(itens, item).filter(c => edicao(c) === edicao(item));
// Posição da fita entre as repetidas, na ordem da grade. Vazio quando só existe uma.
function ordinal(item) {
  const iguais = repetidas(item);
  return iguais.length ? `${iguais.filter(c => itens.indexOf(c) < itens.indexOf(item)).length + 1}º` : '';
}
const bolinha = ano => el('span', { class: 'bolinha', role: 'img', 'aria-label': `Ano: ${ano}`, title: String(ano) }, `’${String(ano).slice(-2)}`);

function criarCard(item) {
  const ordem = ordinal(item);
  return el('article', { class: 'card' }, el('a', { href: `${caminho()}#${item.id}`, 'data-id': item.id },
    el('span', { class: 'foto' }, foto(item, 400, { loading: 'lazy', decoding: 'async' }), variasMidias && el('span', { class: 'selo' }, item.midia),
      ordem && el('span', { class: 'exemplar' }, `${ordem} exemplar`), audioDe(item) && faixa(audioDe(item)), item.ano && bolinha(item.ano)),
    el('h2', {}, item.titulo),
    tituloOriginal(item) && el('p', { class: 'original' }, tituloOriginal(item))));
}

function lista(titulo, linhas) {
  const cheias = linhas.filter(([, valor]) => valor && valor.length);
  return cheias.length > 0 && el('section', { class: 'lado' }, el('h3', {}, titulo),
    el('dl', {}, cheias.map(([nome, valor]) => el('div', {}, el('dt', {}, nome), el('dd', {}, Array.isArray(valor) ? valor.join(', ') : valor)))));
}

const outrasFitas = (titulo, fitas, comTitulo = false) => fitas.length > 0 && el('section', { class: 'copias' }, el('h3', {}, titulo), el('div', {}, fitas.map(c =>
  el('a', { href: `${caminho()}#${c.id}`, 'data-id': c.id }, foto(c, 400), comTitulo && [el('strong', {}, c.titulo), el('br'), temporadas(c), temporadas(c) && el('br')], [c.midia, ...c.distribuidoras].join(', '), el('br'), c.audio, c.audio && ordinal(c) && el('br'), ordinal(c) && `${ordinal(c)} exemplar`))));

function preencher(item) {
  const f = item.filme || {}, l = links(item), copias = outrasCopias(itens, item), trailer = seguro(f.trailer);
  const classificacao = f.classificacao === 'L' ? 'Livre' : /^\d+$/.test(f.classificacao || '') ? `${f.classificacao} anos` : f.classificacao;
  const fora = (texto, href) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, texto);
  const sites = [['IMDb', l.imdb], ['Filmow', l.filmow], ['TMDB', l.tmdb], ['Discogs', l.discogs], ['Ver trailer', trailer]].filter(([, href]) => href).map(([nome, href]) => fora(nome, href));
  const arquivo = tamanho => `fotos/${item.id}-${tamanho}.webp`;
  const grande = el('div', { class: 'grande' }, el('button', { class: 'ampliar', type: 'button', 'aria-label': `Ampliar a foto de ${item.titulo}`,
    onclick: () => abrirVisor(arquivo(1000), arquivo(2000), `Foto: ${item.titulo}, ${item.midia}`) }, foto(item, 1000), el('span', { class: 'dica' }, 'Ampliar')));
  grande.style.backgroundImage = `url("fotos/${item.id}-400.webp")`;
  painel.classList.toggle('com-filme', Boolean(item.filme));
  painel.replaceChildren(
    el('button', { class: 'fechar', type: 'button', onclick: fechar }, 'Fechar'), grande,
    el('div', { class: 'dados' },
      el('header', {}, el('h2', { tabindex: '-1' }, item.titulo), tituloOriginal(item) && el('p', { class: 'original' }, tituloOriginal(item)),
        item.ano && el('p', { class: 'ano' }, String(item.ano))),
      f.sinopse && el('p', { class: 'sinopse' }, f.sinopse),
      episodios(item).length > 0 && el('section', { class: 'episodios' }, el('h3', {}, 'Episódios desta fita'), el('ul', {}, episodios(item).map(e =>
        el('li', {}, el('strong', {}, e.titulo), e.original && ` (${e.original})`, el('span', {}, e.posicao))))),
      lista('O filme', [['Direção', f.direcao], ['Roteiro', f.roteiro], ['Elenco', f.elenco], ['Gênero', f.generos],
        ['Duração', f.minutos && `${f.minutos} min`], ['País', f.paises], ['Classificação', classificacao]]),
      lista('A cópia', [['Mídia', item.midia + (item.importada ? ' importada' : '')], ['Distribuidora', item.distribuidoras], ['Áudio', item.audio],
        ['Exemplar', ordinal(item) ? `${ordinal(item)} de ${repetidas(item).length + 1}` : String(item.exemplar)], ['Conservação', item.conservacao], ['Local', item.local], ['Observações', item.observacoes]]),
      outrasFitas('Outras cópias', copias),
      outrasFitas('Mais episódios da mesma temporada', mesmaTemporada(itens, item), true),
      outrasFitas('Outras fitas da mesma série', mesmaSerie(itens, item), true),
      sites.length > 0 && el('nav', { class: 'links', 'aria-label': 'Este filme em outros sites' }, sites)));
}

// Leva a foto do card até o cartão aberto, e de volta.
function animar(de, mudar, para) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return mudar();
  const marcadas = [];
  const marcar = img => { if (img) { img.style.viewTransitionName = 'foto'; marcadas.push(img); } };
  marcar(de());
  const t = document.startViewTransition(() => {
    marcadas.forEach(i => { i.style.viewTransitionName = ''; });
    mudar();
    marcar(para());
  });
  t.ready.catch(() => {});
  t.finished.catch(() => {}).finally(() => marcadas.forEach(i => { i.style.viewTransitionName = ''; }));
}

const imagemDo = id => cards.get(id)?.querySelector('img');
const imagemAberta = () => painel.querySelector('.grande img');

function mostrar(id) {
  if (id === atual) return;
  const anterior = atual, item = itens.find(i => i.id === id);
  atual = item ? id : null;
  if (item) {
    if (!filtrar([item], valores()).length) limparFiltros();
    animar(() => anterior ? null : imagemDo(id), () => {
      if (anterior) cards.get(anterior).hidden = false;
      preencher(item);
      cards.get(id).after(painel);
      cards.get(id).hidden = true;
      painel.hidden = false;
      painel.scrollIntoView({ block: 'start' });
      $('h2', painel).focus({ preventScroll: true });
    }, imagemAberta);
  } else if (anterior) {
    animar(imagemAberta, () => {
      painel.hidden = true;
      const card = cards.get(anterior);
      card.hidden = !filtrar([itens.find(i => i.id === anterior)], valores()).length;
      card.scrollIntoView({ block: 'center' });
      if (!card.hidden && document.activeElement?.tagName !== 'INPUT') $('a', card).focus({ preventScroll: true });
    }, () => imagemDo(anterior));
  }
  document.title = item ? `${item.titulo} | ${NOME}` : NOME;
}

const daPagina = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
// O endereço guarda o tema, os filtros e o filme aberto: quem recebe o link vê a mesma tela.
function endereco(id) {
  const usados = new URLSearchParams(Object.entries(valores()).filter(([, v]) => v)).toString();
  return caminho() + (usados && `?${usados}`) + (id ? `#${id}` : '');
}
const enderecar = () => history.replaceState(history.state, '', endereco(atual));
// Espera a pessoa parar de digitar: o Safari recusa muitas trocas de endereço seguidas.
let espera;
const agendar = () => { clearTimeout(espera); espera = setTimeout(enderecar, 250); };
// Liga os filtros que vieram no endereço. Diz se algum mudou; um valor desconhecido é ignorado.
function lerFiltros() {
  const antes = JSON.stringify(valores()), pedidos = new URLSearchParams(location.search);
  for (const [nome, f] of Object.entries(filtros)) {
    const v = pedidos.get(nome) || '';
    f.value = v;
    if (f.value !== v) f.value = '';
  }
  return JSON.stringify(valores()) !== antes;
}
// Os links dos cartões e do nome do site seguem o tema em uso.
function atualizarLinks() {
  $('h1 a').href = caminho();
  document.querySelectorAll('a[data-id]').forEach(a => { a.href = `${caminho()}#${a.dataset.id}`; });
}

function abrir(id) {
  // Trocar de um filme para outro não acumula páginas no botão Voltar.
  if (atual) history.replaceState(history.state, '', endereco(id));
  else { enderecar(); history.pushState({ daLista: true }, '', endereco(id)); }
  mostrar(id);
}
function fechar() {
  if (!atual) return;
  if (history.state?.daLista) history.back();
  else { history.replaceState(null, '', endereco(null)); mostrar(null); }
}

const valores = () => Object.fromEntries(Object.entries(filtros).map(([nome, f]) => [nome, f.value.trim()]));
const nomeDoFiltro = { busca: v => `“${v}”`, genero: v => v, ano: v => v === 'sem' ? 'Sem ano' : v[0] === 'd' ? nomeDecada(Number(v.slice(1))) : v, distribuidora: v => v, audio: v => v };
// Cada filtro ligado vira um botão ao lado da contagem; tocar nele desliga o filtro.
function mostrarUsados() {
  const v = valores(), usados = Object.keys(v).filter(k => v[k]);
  $('#usados').replaceChildren(...usados.map(k => el('button', { type: 'button', 'aria-label': `Remover filtro ${nomeDoFiltro[k](v[k])}`,
    onclick: () => { filtros[k].value = ''; filtrou(); botaoFiltro.focus(); } }, nomeDoFiltro[k](v[k]))));
  $('#zerar').disabled = !usados.length;
  botaoFiltro.dataset.n = usados.length || '';
  botaoFiltro.setAttribute('aria-label', usados.length ? `Filtrar, ${usados.length} em uso` : 'Filtrar');
}
function aplicar() {
  const visiveis = filtrar(itens, valores()), ids = new Set(visiveis.map(i => i.id));
  cards.forEach((card, id) => { card.hidden = !ids.has(id) || id === atual; });
  const tipos = new Set(visiveis.map(i => i.midia)), n = visiveis.length;
  const nome = tipos.size !== 1 ? ['item', 'itens'] : tipos.has('VHS') ? ['fita', 'fitas'] : tipos.has('DVD') ? ['DVD', 'DVDs'] : ['item', 'itens'];
  const total = `${n} ${nome[n === 1 ? 0 : 1]}`;
  $('#contagem').textContent = total;
  $('#ver').textContent = n ? `Ver ${total}` : 'Nenhum resultado';
  $('#vazio').hidden = n > 0;
  mostrarUsados();
  agendar();
}
function limparFiltros() { Object.values(filtros).forEach(f => { f.value = ''; }); aplicar(); }
function filtrou() {
  if (atual) {
    const anterior = atual;
    atual = null; painel.hidden = true; document.title = NOME;
    cards.get(anterior).hidden = false;
    history.replaceState(null, '', endereco(null));
  }
  aplicar();
  // Quem filtra lá embaixo volta ao começo dos resultados.
  scrollTo(0, 0);
}

function montarFiltros() {
  const porAno = new Map(), porDecada = new Map();
  itens.filter(i => i.ano).forEach(i => {
    porAno.set(i.ano, (porAno.get(i.ano) || 0) + 1);
    porDecada.set(decada(i), (porDecada.get(decada(i)) || 0) + 1);
  });
  const opcao = (valor, texto) => el('option', { value: valor }, texto);
  [...porDecada.keys()].sort((a, b) => b - a).forEach(d => filtros.ano.append(el('optgroup', { label: nomeDecada(d) },
    opcao(`d${d}`, `${nomeDecada(d)}, todos (${porDecada.get(d)})`),
    [...porAno.keys()].filter(a => a >= d && a < d + 10).sort((a, b) => b - a).map(a => opcao(String(a), `${a} (${porAno.get(a)})`)))));
  const semAno = itens.filter(i => !i.ano).length;
  if (semAno) filtros.ano.append(opcao('sem', `Sem ano (${semAno})`));
  const contar = lista => itens.flatMap(lista).reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  const listar = (campo, nomes) => [...contar(nomes)].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR')).forEach(([x, n]) => campo.append(opcao(x, `${x} (${n})`)));
  listar(filtros.genero, generosDe);
  listar(filtros.distribuidora, i => i.distribuidoras);
  const audios = contar(i => audioDe(i) || []);
  $('#audios').append(...['', ...Object.keys(CORES_AUDIO).filter(a => audios.has(a))].map(a => el('label', {},
    el('input', { type: 'radio', name: 'audio', value: a, checked: !a }), el('span', {}, a || 'Todos', a && el('small', {}, String(audios.get(a)))))));
}

function ligarGaveta() {
  botaoFiltro.addEventListener('click', () => {
    gaveta.showModal();
    botaoFiltro.setAttribute('aria-expanded', 'true');
    // No celular, o teclado só aparece quando a pessoa toca na busca.
    (matchMedia('(pointer:fine)').matches ? filtros.busca : gaveta).focus({ preventScroll: true });
  });
  gaveta.addEventListener('close', () => { botaoFiltro.setAttribute('aria-expanded', 'false'); botaoFiltro.focus({ preventScroll: true }); });
  gaveta.addEventListener('input', filtrou);
  gaveta.addEventListener('click', e => { if (e.target === gaveta) gaveta.close(); });
  // Esc fecha só a gaveta, e não o filme aberto atrás dela.
  gaveta.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); gaveta.close(); } });
  $('form', gaveta).addEventListener('submit', e => { e.preventDefault(); gaveta.close(); });
  $('#fechar-filtro').addEventListener('click', () => gaveta.close());
  $('#zerar').addEventListener('click', () => { limparFiltros(); filtrou(); });
}

// Cabeçalho que encolhe na rolagem: mede a frase que some e onde o nome e os botões devem parar.
const topo = $('.topo'), raiz = document.documentElement;
function medir() {
  const px = nome => parseFloat(getComputedStyle(raiz).getPropertyValue(nome)) || 0, sobe = $('.sobre').offsetHeight, fica = topo.offsetHeight - sobe;
  const meio = sobe + (px('--teto') + fica - px('--fundo')) / 2, descer = e => meio - (e.offsetTop + e.offsetHeight / 2);
  Object.entries({ '--topo-h': fica, '--sobe': sobe, '--desce-nome': descer($('h1')), '--desce-bt': descer($('.botoes')) })
    .forEach(([nome, valor]) => raiz.style.setProperty(nome, `${valor}px`));
  rolar();
}
function rolar() {
  raiz.style.setProperty('--rolou', Math.min(1, Math.max(0, scrollY / ($('.sobre').offsetHeight || 1))));
}
medir();
new ResizeObserver(medir).observe(topo);
new MutationObserver(() => { medir(); atualizarLinks(); }).observe(raiz, { attributeFilter: ['data-tema'] });
atualizarLinks();
// Onde o navegador anima pela rolagem sozinho, o CSS cuida disso.
if (!CSS.supports('animation-timeline', 'scroll()') || matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('scroll', rolar, { passive: true });

try {
  const resposta = await fetch('colecao.json', { cache: 'no-cache' });
  if (!resposta.ok) throw new Error(resposta.status);
  itens = ordenar((await resposta.json()).itens);
  variasMidias = new Set(itens.map(i => i.midia)).size > 1;
  montarFiltros();
  lerFiltros();
  itens.forEach(i => cards.set(i.id, criarCard(i)));
  grade.append(...cards.values(), painel);
  aplicar();
  history.scrollRestoration = 'manual';
  ligarGaveta();
  $('#limpar').addEventListener('click', () => { limparFiltros(); botaoFiltro.focus(); });
  grade.addEventListener('click', e => {
    const a = e.target.closest('a[data-id]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    abrir(a.dataset.id);
  });
  addEventListener('popstate', () => {
    const id = daPagina();
    if (lerFiltros()) aplicar();
    mostrar(id || null);
    enderecar();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  if (daPagina()) mostrar(daPagina());
} catch (erro) {
  console.error(erro);
  $('#contagem').textContent = 'Não foi possível carregar a coleção. Confira a internet e recarregue a página.';
}
