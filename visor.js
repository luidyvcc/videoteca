// Foto em tela cheia, com zoom por clique, roda do mouse, dois dedos, botões e teclado.
import { $, el } from './dom.js';

const MAXIMO = 5;
let escala = 1, x = 0, y = 0, dedos = new Map(), inicio = null, moveu = false;

const img = el('img', { alt: '', draggable: 'false' });
const palco = el('div', { class: 'palco' }, img);
const valor = el('output', {}, '100%');
const inteira = el('button', { type: 'button', class: 'inteira', onclick: () => document.fullscreenElement ? document.exitFullscreen() : visor.requestFullscreen() }, 'Tela inteira');
const barra = el('div', { class: 'barra' },
  el('button', { type: 'button', 'aria-label': 'Diminuir', onclick: () => zoom(escala / 1.5) }, '−'), valor,
  el('button', { type: 'button', 'aria-label': 'Aumentar', onclick: () => zoom(escala * 1.5) }, '+'),
  el('button', { type: 'button', onclick: () => zoom(1) }, 'Ajustar'), inteira);
const visor = el('dialog', { class: 'visor', 'aria-label': 'Foto ampliada' }, palco, barra,
  el('button', { type: 'button', class: 'sair', onclick: () => visor.close() }, 'Fechar'));
inteira.hidden = !document.fullscreenEnabled;
document.body.append(visor);

function desenhar(suave) {
  const sobraX = Math.max(0, (img.offsetWidth * escala - palco.clientWidth) / 2), sobraY = Math.max(0, (img.offsetHeight * escala - palco.clientHeight) / 2);
  x = Math.min(sobraX, Math.max(-sobraX, x)); y = Math.min(sobraY, Math.max(-sobraY, y));
  img.style.transition = suave ? 'transform .2s' : 'none';
  img.style.transform = `translate(${x}px,${y}px) scale(${escala})`;
  palco.classList.toggle('perto', escala > 1);
  valor.textContent = `${Math.round(escala * 100)}%`;
}
// Aumenta mantendo parado o ponto indicado (em relação ao centro da tela).
function zoom(nova, px = 0, py = 0, suave = true) {
  nova = Math.min(MAXIMO, Math.max(1, nova));
  x = px - (px - x) * nova / escala; y = py - (py - y) * nova / escala;
  escala = nova;
  desenhar(suave);
}
const doCentro = e => { const r = palco.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
const meio = () => { const p = [...dedos.values()]; return p.length < 2 ? p[0] : [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; };
const abertura = () => { const p = [...dedos.values()]; return p.length < 2 ? 0 : Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); };
const marcar = () => { inicio = dedos.size ? { meio: meio(), abertura: abertura(), escala, x, y } : null; };

palco.addEventListener('wheel', e => { e.preventDefault(); zoom(escala * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0025), ...doCentro(e), false); }, { passive: false });
palco.addEventListener('pointerdown', e => {
  if (e.button) return;
  if (!dedos.size) moveu = false;
  palco.setPointerCapture(e.pointerId); dedos.set(e.pointerId, doCentro(e)); marcar();
});
palco.addEventListener('pointermove', e => {
  if (!dedos.has(e.pointerId)) return;
  dedos.set(e.pointerId, doCentro(e));
  const m = meio();
  if (dedos.size > 1 || Math.hypot(m[0] - inicio.meio[0], m[1] - inicio.meio[1]) > 6) moveu = true;
  if (!moveu) return;
  const nova = dedos.size > 1 ? Math.min(MAXIMO, Math.max(1, inicio.escala * abertura() / inicio.abertura)) : inicio.escala;
  x = m[0] - (inicio.meio[0] - inicio.x) * nova / inicio.escala; y = m[1] - (inicio.meio[1] - inicio.y) * nova / inicio.escala;
  escala = nova;
  desenhar(false);
});
palco.addEventListener('pointerup', e => {
  if (!dedos.delete(e.pointerId)) return;
  if (!moveu && !dedos.size) zoom(escala > 1 ? 1 : 2.5, ...doCentro(e));
  marcar();
});
palco.addEventListener('pointercancel', e => { dedos.delete(e.pointerId); marcar(); });
visor.addEventListener('keydown', e => {
  // Esc fecha só a foto, não o card que está atrás.
  if (e.key === 'Escape') e.stopPropagation();
  const passo = 80, acao = { '+': () => zoom(escala * 1.5), '=': () => zoom(escala * 1.5), '-': () => zoom(escala / 1.5), 0: () => zoom(1),
    ArrowLeft: () => { x += passo; desenhar(true); }, ArrowRight: () => { x -= passo; desenhar(true); }, ArrowUp: () => { y += passo; desenhar(true); }, ArrowDown: () => { y -= passo; desenhar(true); } }[e.key];
  if (acao) { e.preventDefault(); acao(); }
});
visor.addEventListener('close', () => { if (document.fullscreenElement) document.exitFullscreen(); dedos.clear(); img.removeAttribute('src'); if (history.state?.foto) history.back(); });
// No celular, o botão Voltar fecha a foto e mantém o card aberto.
addEventListener('popstate', () => { if (visor.open && !history.state?.foto) visor.close(); });
if (history.state?.foto) history.back();
addEventListener('resize', () => { if (visor.open) desenhar(false); });

export function abrirVisor(pequena, grande, alt) {
  img.alt = alt; img.src = pequena;
  const melhor = new Image();
  melhor.onload = () => { if (visor.open && img.getAttribute('src') === pequena) img.src = grande; };
  melhor.src = grande;
  history.pushState({ ...history.state, foto: true }, '');
  visor.showModal();
  escala = 1; x = y = 0; desenhar(false);
}