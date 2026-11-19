/* Forja — estilos visuais inspirados nas referências (resort de esqui, hotéis de luxo,
   torre imobiliária, construtora, produtos 3D, tech, arte/IA) */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  const STYLES = {
    cinematico: {
      name: 'Cinemático Noturno',
      desc: 'Fotos em tela cheia, tons frios e profundos, navegação espaçada. Ref.: resort de esqui.',
      mode: 'dark',
      palettes: [
        { bg: '#070707', surface: '#111112', text: '#f5f5f3', muted: '#8f8f8c', primary: '#ffffff', accent: '#e9c48a', border: '#1f1f21' },
        { bg: '#05070a', surface: '#0e1116', text: '#eef2f6', muted: '#8a93a0', primary: '#dfe9f5', accent: '#7fb2ff', border: '#1a1f27' },
        { bg: '#000000', surface: '#0c0c0c', text: '#ffffff', muted: '#8a8a8a', primary: '#ffffff', accent: '#ff5a1f', border: '#1c1c1c' },
      ],
      fonts: { display: 'Cormorant Garamond', body: 'Inter', label: 'Inter' },
      displayWeight: 500, displayCase: 'none', displayTracking: '-0.01em', labelTracking: '0.32em',
      radius: 2, button: 'square', heroVariant: 'cinematic', overlay: 0.55, imgFilter: 'saturate(.92) contrast(1.05)',
    },
    luxo: {
      name: 'Luxo Quente',
      desc: 'Serifas elegantes, dourado e marrom profundo, zoom suave no scroll. Ref.: hotéis Chesney e Aurelia.',
      mode: 'dark',
      palettes: [
        { bg: '#0a0a0a', surface: '#141414', text: '#f4f1ea', muted: '#9b968d', primary: '#d4b06a', accent: '#efe3c8', border: '#242424' },
        { bg: '#0b0b0c', surface: '#151517', text: '#f2efe8', muted: '#97938b', primary: '#f2efe8', accent: '#c9a45c', border: '#232326' },
        { bg: '#f6f3ee', surface: '#ffffff', text: '#151515', muted: '#6f6b64', primary: '#151515', accent: '#b8924a', border: '#e5e0d7' },
      ],
      fonts: { display: 'Playfair Display', body: 'Jost', label: 'Jost' },
      displayWeight: 400, displayCase: 'none', displayTracking: '-0.015em', labelTracking: '0.28em',
      radius: 0, button: 'square', heroVariant: 'cinematic', overlay: 0.5, imgFilter: 'saturate(1.05) sepia(.08)',
    },
    minimal: {
      name: 'Minimal Claro',
      desc: 'Céu lavanda, tipografia gigante atrás do objeto, muito respiro. Ref.: Empire Metaverse Floor.',
      mode: 'light',
      palettes: [
        { bg: '#f5f5f4', surface: '#ffffff', text: '#0d0d0d', muted: '#6b6b6b', primary: '#0d0d0d', accent: '#2f6bff', border: '#e3e3e1' },
        { bg: '#f4f4f2', surface: '#ffffff', text: '#111111', muted: '#6b6b6b', primary: '#111111', accent: '#ff5a1f', border: '#e2e2de' },
        { bg: '#eef5f3', surface: '#ffffff', text: '#0d1a17', muted: '#5a6d68', primary: '#0d1a17', accent: '#14a37f', border: '#d7e6e2' },
      ],
      fonts: { display: 'Space Grotesk', body: 'Inter', label: 'Space Grotesk' },
      displayWeight: 700, displayCase: 'uppercase', displayTracking: '-0.04em', labelTracking: '0.2em',
      radius: 999, button: 'pill', heroVariant: 'centered', overlay: 0.15, imgFilter: 'none',
    },
    editorial: {
      name: 'Editorial Concreto',
      desc: 'Rótulos monoespaçados, tons de pedra, foco em processo e solidez. Ref.: construtora "Built to last".',
      mode: 'light',
      palettes: [
        { bg: '#f2efe9', surface: '#e8e3da', text: '#151412', muted: '#6e6a62', primary: '#151412', accent: '#e0592a', border: '#d6d0c5' },
        { bg: '#101112', surface: '#1a1b1d', text: '#efede8', muted: '#94918a', primary: '#efede8', accent: '#f2b33d', border: '#2a2b2e' },
        { bg: '#eceae6', surface: '#ffffff', text: '#1b1d1f', muted: '#6b6f73', primary: '#1b1d1f', accent: '#2f6fed', border: '#d9d6d0' },
      ],
      fonts: { display: 'Inter Tight', body: 'Inter', label: 'JetBrains Mono' },
      displayWeight: 600, displayCase: 'none', displayTracking: '-0.045em', labelTracking: '0.14em',
      radius: 4, button: 'square', heroVariant: 'cinematic', overlay: 0.42, imgFilter: 'saturate(.9)',
    },
    tech: {
      name: 'Tech Futurista',
      desc: 'Fundo escuro, anéis HUD, brilho azul e produto em destaque. Ref.: fones 3D "Power Core".',
      mode: 'dark',
      palettes: [
        { bg: '#04060b', surface: '#0b1020', text: '#e8eefc', muted: '#7d89a8', primary: '#4d8bff', accent: '#5ef2e0', border: '#18203a' },
        { bg: '#05060a', surface: '#0d0f16', text: '#eef1f7', muted: '#858ca0', primary: '#ffffff', accent: '#3b82f6', border: '#1a1d28' },
        { bg: '#030806', surface: '#0a1611', text: '#e6fff4', muted: '#78a08f', primary: '#2fe39a', accent: '#c8ff4d', border: '#143024' },
      ],
      fonts: { display: 'Sora', body: 'Inter', label: 'JetBrains Mono' },
      displayWeight: 500, displayCase: 'none', displayTracking: '-0.03em', labelTracking: '0.22em',
      radius: 14, button: 'pill', heroVariant: 'product', overlay: 0.35, imgFilter: 'saturate(1.1) contrast(1.05)',
    },
    vibrante: {
      name: 'Pop Vibrante',
      desc: 'Cores que mudam por seção, produto flutuando, tipografia forte. Ref.: latas CIRO e Alche.',
      mode: 'dark',
      palettes: [
        { bg: '#0a0a0a', surface: '#151515', text: '#ffffff', muted: '#a6a6a6', primary: '#ff1f6b', accent: '#ffd23f', border: '#262626', shift: ['#ff1f6b', '#2f7bff', '#ff7a1a', '#12c2a0'] },
        { bg: '#090b0a', surface: '#131715', text: '#ffffff', muted: '#a3aca7', primary: '#1fe08f', accent: '#ffffff', border: '#232825', shift: ['#1fe08f', '#2f7bff', '#ffcc00', '#ff4f4f'] },
        { bg: '#0b0b0b', surface: '#161616', text: '#ffffff', muted: '#a3a3a3', primary: '#ff7a1a', accent: '#ffd23f', border: '#262626', shift: ['#ff7a1a', '#ff2e63', '#ffcc00', '#00c2a8'] },
      ],
      fonts: { display: 'Anton', body: 'Inter', label: 'Inter' },
      displayWeight: 400, displayCase: 'uppercase', displayTracking: '0', labelTracking: '0.24em',
      radius: 18, button: 'pill', heroVariant: 'product', overlay: 0.3, imgFilter: 'saturate(1.15)',
    },
    organico: {
      name: 'Natural Acolhedor',
      desc: 'Bege, verde e terracota, formas suaves. Ideal para bem-estar, comida e natureza.',
      mode: 'light',
      palettes: [
        { bg: '#f6f1ea', surface: '#efe7dc', text: '#1f2a24', muted: '#6c7569', primary: '#2f5d50', accent: '#c8693e', border: '#e0d6c8' },
        { bg: '#f6f5f1', surface: '#ffffff', text: '#1d1f1b', muted: '#6f6f68', primary: '#2f4a3a', accent: '#c8693e', border: '#e3e2dc' },
        { bg: '#f2f4ee', surface: '#ffffff', text: '#1c2418', muted: '#687262', primary: '#3f6b2f', accent: '#e2a33d', border: '#dde3d5' },
      ],
      fonts: { display: 'Fraunces', body: 'DM Sans', label: 'DM Sans' },
      displayWeight: 500, displayCase: 'none', displayTracking: '-0.02em', labelTracking: '0.18em',
      radius: 22, button: 'pill', heroVariant: 'split', overlay: 0.3, imgFilter: 'saturate(.95) sepia(.05)',
    },
    corporativo: {
      name: 'Corporativo Confiável',
      desc: 'Claro, organizado, azul de confiança. Ideal para advocacia, finanças, saúde e B2B.',
      mode: 'light',
      palettes: [
        { bg: '#ffffff', surface: '#f3f6fa', text: '#0e1b2c', muted: '#5a6b80', primary: '#0f2a4a', accent: '#1f7aec', border: '#e1e8f0' },
        { bg: '#fbfaf7', surface: '#f1efe9', text: '#1a1a1a', muted: '#666158', primary: '#1f3b2d', accent: '#b08a3e', border: '#e5e1d8' },
        { bg: '#ffffff', surface: '#f4f7f6', text: '#10201c', muted: '#5b6e69', primary: '#0b4f45', accent: '#18a58b', border: '#e0ebe8' },
      ],
      fonts: { display: 'Manrope', body: 'Inter', label: 'Manrope' },
      displayWeight: 700, displayCase: 'none', displayTracking: '-0.03em', labelTracking: '0.16em',
      radius: 12, button: 'soft', heroVariant: 'split', overlay: 0.45, imgFilter: 'none',
    },
    artistico: {
      name: 'Galeria de Arte',
      desc: 'Off-white, tipografia expressiva, fibras de luz e cursor personalizado. Ref.: Alche e "curious people".',
      mode: 'light',
      palettes: [
        { bg: '#ecebe7', surface: '#e2e0da', text: '#0e0e0e', muted: '#66645e', primary: '#0e0e0e', accent: '#ff5a1f', border: '#d3d0c8' },
        { bg: '#0c0c0c', surface: '#161616', text: '#f1f0ec', muted: '#8e8c86', primary: '#f1f0ec', accent: '#ff5a1f', border: '#262626' },
        { bg: '#f0eee9', surface: '#ffffff', text: '#121212', muted: '#6b6963', primary: '#121212', accent: '#3b5bff', border: '#dcd9d2' },
      ],
      fonts: { display: 'Syne', body: 'Inter', label: 'JetBrains Mono' },
      displayWeight: 600, displayCase: 'none', displayTracking: '-0.04em', labelTracking: '0.2em',
      radius: 6, button: 'pill', heroVariant: 'centered', overlay: 0.25, imgFilter: 'grayscale(.15) contrast(1.05)',
    },
  };

  const FONT_CHOICES = {
    display: ['Cormorant Garamond', 'Playfair Display', 'Fraunces', 'DM Serif Display', 'Space Grotesk', 'Inter Tight', 'Sora', 'Syne', 'Anton', 'Bebas Neue', 'Manrope', 'Montserrat', 'Poppins', 'Unbounded', 'Archivo Black', 'Italiana', 'Bodoni Moda', 'Outfit'],
    body: ['Inter', 'Jost', 'DM Sans', 'Manrope', 'Montserrat', 'Poppins', 'Outfit', 'Lato', 'Work Sans', 'Nunito Sans', 'IBM Plex Sans'],
  };

  function fontsUrl(fonts) {
    const fams = Array.from(new Set([fonts.display, fonts.body, fonts.label].filter(Boolean)));
    const spec = (f) => {
      const n = f.replace(/ /g, '+');
      if (['Anton', 'Bebas Neue', 'Archivo Black', 'DM Serif Display', 'Italiana'].includes(f)) return n;
      if (['Cormorant Garamond', 'Playfair Display', 'Fraunces', 'Bodoni Moda'].includes(f)) return n + ':ital,wght@0,400;0,500;0,600;1,400;1,500';
      return n + ':wght@300;400;500;600;700;800';
    };
    return 'https://fonts.googleapis.com/css2?' + fams.map((f) => 'family=' + spec(f)).join('&') + '&display=swap';
  }

  function themeFromStyle(styleId, paletteIndex = 0) {
    const s = STYLES[styleId] || STYLES.cinematico;
    const pal = s.palettes[paletteIndex % s.palettes.length];
    return {
      style: styleId,
      palette: paletteIndex % s.palettes.length,
      colors: Object.assign({}, pal),
      fonts: Object.assign({}, s.fonts),
      radius: s.radius,
      button: s.button,
      displayWeight: s.displayWeight,
      displayCase: s.displayCase,
      displayTracking: s.displayTracking,
      labelTracking: s.labelTracking,
      overlay: s.overlay,
      imgFilter: s.imgFilter,
    };
  }

  F.styles = { STYLES, FONT_CHOICES, fontsUrl, themeFromStyle };
})();
