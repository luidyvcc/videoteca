// Cada tema tem o seu endereço: /videoteca/neon/. O Locadora não tem marca na página e fica em /videoteca/locadora/.
const raiz = new URL('.', document.baseURI).pathname;
export function caminho() {
  return `${raiz}${document.documentElement.dataset.tema || 'locadora'}/`;
}
