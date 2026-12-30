// Cada tema tem o seu endereço, e cada fita o seu dentro do tema: /videoteca/neon/akira-1988/.
// O Locadora não tem marca na página e fica em /videoteca/locadora/.
const raiz = new URL('.', document.baseURI).pathname;
export function caminho(id) {
  return `${raiz}${document.documentElement.dataset.tema || 'locadora'}/${id ? `${encodeURIComponent(id)}/` : ''}`;
}
// A fita do endereço. Os links antigos guardavam a fita depois do # e continuam abrindo.
export function fitaDoEndereco() {
  try { return decodeURIComponent(location.pathname.slice(raiz.length).split('/')[1] || location.hash.slice(1)); } catch { return ''; }
}
