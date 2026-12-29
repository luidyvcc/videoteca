// Aplica o tema guardado antes de desenhar a página, para ela não piscar.
try {
  const guardado = localStorage.getItem('tema');
  if (/^(noite|vintage|neon|cinema|terror|cemiterio|america)$/.test(guardado)) document.documentElement.dataset.tema = guardado;
} catch { /* sem acesso ao armazenamento: fica o tema padrão */ }
