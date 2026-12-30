// Aplica o tema antes de desenhar a página, para ela não piscar. O tema do endereço vale mais que o guardado.
// O endereço sem tema abre o último usado; por isso o Locadora, o visual padrão, também tem o seu.
(() => {
  const conhecido = t => /^(locadora|noite|vintage|neon|cinema|terror|cemiterio|america)$/.test(t), pagina = document.documentElement;
  const raiz = new URL('.', document.baseURI).pathname, doEndereco = location.pathname.slice(raiz.length).split('/')[0];
  const usar = t => { if (t !== 'locadora') pagina.dataset.tema = t; };
  if (conhecido(doEndereco)) { usar(doEndereco); return; }
  try {
    const guardado = localStorage.getItem('tema');
    if (!conhecido(guardado)) return;
    usar(guardado);
    history.replaceState(history.state, '', `${raiz}${guardado}/${location.search}${location.hash}`);
  } catch { /* sem acesso ao armazenamento: fica o tema padrão */ }
})();
