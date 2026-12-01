// Aplica o tema salvo localmente antes do React carregar (evita "piscar" de tema).
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('nexus.appearance') || '{}');
    var theme = saved.theme || 'dark';
    if (theme === 'system') theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme === 'light' ? 'light' : 'dark';
    if (saved.accent === 'cyan' || saved.accent === 'violet' || saved.accent === 'blue') document.documentElement.dataset.accent = saved.accent;
  } catch (e) {
    /* armazenamento indisponível: mantém o tema escuro padrão */
  }
})();
