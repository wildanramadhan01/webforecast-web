// Tailwind config for the Kestrel kit. Load after the Tailwind script and before using classes.
// Production: build with the Tailwind CLI using this file instead of the Play CDN.
tailwind.config = {
  darkMode: 'class',
  future: { hoverOnlyWhenSupported: true }, // hover: only under @media (hover: hover), so a tap never leaves a stuck hover state
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: Object.fromEntries(['bg','side','card','line','hover','mute','field','raise','active','fg','soft','dim','strong','onstrong','line2','line3'].map(n => [n, 'rgb(var(--' + n + ') / <alpha-value>)']).concat([['accent', 'rgb(var(--accent) / <alpha-value>)'], ['accenthover', 'rgb(var(--accent-hover) / <alpha-value>)']])),
    }
  }
};
