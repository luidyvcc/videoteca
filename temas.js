// Seletor de temas. As cores e letras de cada tema ficam em temas.css.
import { $, el } from './dom.js';
import { caminho, fitaDoEndereco } from './endereco.js?v=3';

const TEMAS = [
  { id: 'locadora', nome: 'Locadora', barra: '#FFCE1F', cores: ['#2038A6', '#FFCE1F', '#D4202A'],
    icone: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.4"/><circle cx="16" cy="12" r="2.4"/><path d="M8 16.5h8"/>' },
  { id: 'noite', nome: 'Locadora à noite', barra: '#070B26', cores: ['#0B1238', '#FFCE1F', '#D4202A'],
    icone: '<path d="M19.5 14.5A8.5 8.5 0 1 1 10 3.6a7 7 0 0 0 9.5 10.9z"/><path class="cheio" d="m17 2 1 2.8L21 6l-3 1.1L17 10l-1-2.900L13 6l3-1.200z"/>' },
  { id: 'america', nome: 'América Vídeo', barra: '#1F55AE', cores: ['#1F55AE', '#D93A2B', '#FFE11A'],
    icone: '<path d="M12.0 2.5L14.5 9.1L21.5 9.4L16.0 13.8L17.9 20.6L12.0 16.7L6.1 20.6L8.0 13.8L2.5 9.4L9.5 9.1z"/>' },
  { id: 'vintage', nome: 'Vintage', barra: '#3B1C0E', cores: ['#3B1C0E', '#DDA94F', '#1E655F'],
    icone: '<path d="m8 2 4 5 4-5"/><rect x="2" y="7" width="20" height="13" rx="3"/><rect x="5" y="10" width="10" height="7" rx="2.5"/><path d="M18.5 11v.01M18.5 14v.01M6 20v2M18 20v2"/>' },
  { id: 'neon', nome: 'Neon', barra: '#170730', cores: ['#170730', '#FF4FA0', '#29D9DE'],
    icone: '<path d="M4 15a8.5 8.5 0 1 1 16 0zM5 11.5h14M6.5 8h11"/><path d="M1 18.500h22M5 22h14"/>' },
  { id: 'cinema', nome: 'Cinema', barra: '#2A0A0E', cores: ['#7A1626', '#F0C463', '#FFF4D9'],
    icone: '<path d="M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4z"/><path class="cheio" d="m12 7.5 1.300 3 3.200.3-2.400 2.100.7 3.200-2.800-1.700-2.800 1.700.7-3.200-2.400-2.100 3.200-.3z"/>' },
  { id: 'terror', nome: 'Terror', barra: '#0C0A0A', cores: ["#0C0A0A", "#D8473B", "#EDE3DA"],
    icone: '<path d="M12 2.500c3.500 5 6 8 6 11.500a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11.500z"/><path d="M9 14.500a3 3 0 0 0 2.500 2.800"/>' },
  { id: 'cemiterio', nome: 'Cemitério', barra: '#1C2420', cores: ["#0C0F0D", "#5D6660", "#A9BE9B"],
    icone: '<path d="M6 20V9a6 6 0 0 1 12 0v11M3 20.500h18M12 7.500v7M9.500 10h5"/>' }
];

const desenho = tema => {
  const caixa = el('span', { class: 'icone', 'aria-hidden': 'true' });
  caixa.innerHTML = `<svg viewBox="0 0 24 24">${tema.icone}</svg>`;
  return caixa;
};

const botao = el('button', { id: 'tema', type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false' });
const menu = el('div', { id: 'tema-menu', role: 'menu', 'aria-label': 'Tema' });
menu.hidden = true;

function usar(tema) {
  // O tema Locadora é o visual padrão e não precisa de marca.
  if (tema === TEMAS[0]) delete document.documentElement.dataset.tema;
  else document.documentElement.dataset.tema = tema.id;
  botao.replaceChildren(desenho(tema));
  botao.setAttribute('aria-label', `Tema: ${tema.nome}`);
  $('meta[name=theme-color]').content = tema.barra;
  [...menu.children].forEach((b, n) => b.setAttribute('aria-checked', String(TEMAS[n] === tema)));
}

function abrir(sim) {
  menu.hidden = !sim;
  botao.setAttribute('aria-expanded', String(sim));
  if (sim) menu.querySelector('[aria-checked=true]').focus();
}

function escolher(tema) {
  abrir(false);
  botao.focus();
  // Em navegação privada o navegador pode recusar guardar; o tema muda mesmo assim.
  try { localStorage.setItem('tema', tema.id); } catch { /* segue sem guardar */ }
  // O endereço acompanha o tema e mantém os filtros e o filme aberto.
  const mudar = () => { usar(tema); history.replaceState(history.state, '', caminho(fitaDoEndereco()) + location.search); };
  if (document.startViewTransition) document.startViewTransition(mudar);
  else mudar();
}

menu.append(...TEMAS.map(tema => el('button', { type: 'button', role: 'menuitemradio', tabindex: '-1', onclick: () => escolher(tema) },
  desenho(tema), el('span', {}, tema.nome),
  el('span', { class: 'cores', 'aria-hidden': 'true' }, tema.cores.map(c => el('i', { style: `background:${c}` }))))));

botao.onclick = () => abrir(menu.hidden);
document.addEventListener('pointerdown', e => { if (!menu.hidden && !e.target.closest('.tema')) abrir(false); });
menu.addEventListener('focusout', e => { if (!menu.hidden && e.relatedTarget && !e.relatedTarget.closest('.tema')) abrir(false); });
menu.addEventListener('keydown', e => {
  const itens = [...menu.children], n = itens.indexOf(document.activeElement);
  const destino = { ArrowDown: (n + 1) % itens.length, ArrowUp: (n - 1 + itens.length) % itens.length, Home: 0, End: itens.length - 1 }[e.key];
  if (destino !== undefined) { e.preventDefault(); itens[destino].focus(); }
  if (e.key === 'Escape') { e.stopPropagation(); abrir(false); botao.focus(); }
});

usar(TEMAS.find(t => t.id === document.documentElement.dataset.tema) || TEMAS[0]);
$('.tema').append(botao, menu);
