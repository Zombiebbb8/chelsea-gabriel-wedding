/**
 * Four aso-oke cloths. Alaari (magenta), etu (guinea-fowl indigo) and sanyan (wild-silk tan) are the
 * three classic prestige cloths; "shine-shine" is the later taste for metallic thread.
 * strips: sewn side by side in this order. dyes: the thread colours, which a customer can replace.
 * swatches: the two dyes shown as the colours of the day.
 * colors: the page around the cloth, in the same names every design's theme uses.
 */
export const CLOTHS = {
  shine: {
    label: 'Shine-shine', colours: 'marigold and plum', swatches: ['main', 'dark'],
    strips: ['shineDark', 'shineBright', 'shineAccent', 'shineBright'],
    dyes: { main: '#efa02a', second: '#8c2447', dark: '#35121f', light: '#fff0cf', accent: '#c22f4e', shine: '#dfe5ea', shineDark: '#8b98a5' },
    colors: {
      ground: '#f7ab2c', groundInk: '#451329',
      primary: '#8c2447', primaryDark: '#5c1833', primaryLight: '#c9677f', primaryPale: '#f3c9cf',
      accent: '#f2a52b', accentDark: '#a01f42', accentLight: '#f9b94a',
      paper: '#fff8ea', paperAlt: '#fdebc6', paperDeep: '#f8d48c', night: '#451329', ink: '#35121f', muted: '#6d4350', seal: '#a3152f',
    },
  },
  alaari: {
    label: 'Alaari', colours: 'magenta and white', swatches: ['main', 'light'],
    strips: ['alaariStripe', 'alaariInlay', 'alaariStripe', 'alaariIkat'],
    dyes: { main: '#a31862', second: '#6a5590', dark: '#20131f', light: '#f4e9d8', pale: '#a9bfd6', accent: '#5f8a72' },
    colors: {
      ground: '#8e1254', groundInk: '#fdeee2',
      primary: '#a31862', primaryDark: '#7a0e47', primaryLight: '#d56ba0', primaryPale: '#f3cbdf',
      accent: '#d0488e', accentDark: '#98155a', accentLight: '#f8b9d6',
      paper: '#fff8f3', paperAlt: '#fbe6ec', paperDeep: '#f2c6d7', night: '#4a0b2e', ink: '#2b0d1e', muted: '#6b4459', seal: '#a3152f',
    },
  },
  etu: {
    label: 'Etu', colours: 'indigo and pale blue', swatches: ['second', 'light'],
    strips: ['etuCheck', 'etuIkat', 'etuCheck', 'etuCarried'],
    dyes: { main: '#151c46', second: '#3f5fae', dark: '#10163a', light: '#8fb0e4', pale: '#e8effb' },
    colors: {
      ground: '#141a40', groundInk: '#d3e1f8',
      primary: '#2c438f', primaryDark: '#1d2a66', primaryLight: '#6f92d2', primaryPale: '#c7d8f5',
      accent: '#5f87d0', accentDark: '#2c4fa3', accentLight: '#a9c4ec',
      paper: '#f6f9fe', paperAlt: '#e2eaf9', paperDeep: '#c3d4f0', night: '#141a40', ink: '#10163a', muted: '#475079', seal: '#9b2c3a',
    },
  },
  sanyan: {
    label: 'Sanyan', colours: 'tan and gold', swatches: ['main', 'shine'],
    strips: ['sanyanShine', 'sanyanOpenwork', 'sanyanShine', 'sanyanStripe'],
    dyes: { main: '#b98d5c', dark: '#2f1f16', light: '#f6ead2', accent: '#3d5670', shine: '#eac24e', shineDark: '#a97a1c' },
    colors: {
      ground: '#ecdabb', groundInk: '#43260f',
      primary: '#8a5f33', primaryDark: '#5e3c1a', primaryLight: '#b98d5c', primaryPale: '#ecd9bd',
      accent: '#c9962c', accentDark: '#80500f', accentLight: '#ecc25a',
      paper: '#fcf6ea', paperAlt: '#f4e8d2', paperDeep: '#e4cfa9', night: '#352012', ink: '#2f1f16', muted: '#674f3b', seal: '#94321f',
    },
  },
};

export const DEFAULT_CLOTH = 'shine';
