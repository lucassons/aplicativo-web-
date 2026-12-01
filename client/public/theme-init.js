// Aplica o tema salvo antes do React carregar (evita "piscar" claro/escuro).
try {
  var prefs = JSON.parse(localStorage.getItem('nexus.preferences') || 'null');
  var theme = prefs && prefs.theme ? prefs.theme : 'dark';
  if (theme === 'system') theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  if (prefs && prefs.accent) document.documentElement.dataset.accent = prefs.accent;
} catch (e) {}
