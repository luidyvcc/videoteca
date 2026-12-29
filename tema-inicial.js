// Aplica o tema antes de desenhar a página, para ela não piscar. O tema do endereço vale mais que o guardado.
(() => {
  const conhecido = t => /^(noite|vintage|neon|cinema|terror|cemiterio|america)$/.test(t), pagina = document.documentElement;
  const raiz = new URL('.', document.baseURI).pathname, doEndereco = location.pathname.slice(raiz.length).split('/')[0];
  if (conhecido(doEndereco)) { pagina.dataset.tema = doEndereco; return; }
  try {
    const guardado = localStorage.getItem('tema');
    if (!conhecido(guardado)) return;
    pagina.dataset.tema = guardado;
    history.replaceState(history.state, '', `${raiz}${guardado}/${location.search}${location.hash}`);
  } catch { /* sem acesso ao armazenamento: fica o tema padrão */ }
})();
