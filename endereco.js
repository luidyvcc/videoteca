// Cada tema tem o seu endereço: /videoteca/neon/. O tema Locadora fica em /videoteca/.
const raiz = new URL('.', document.baseURI).pathname;
export function caminho() {
  const tema = document.documentElement.dataset.tema;
  return raiz + (tema ? `${tema}/` : '');
}
