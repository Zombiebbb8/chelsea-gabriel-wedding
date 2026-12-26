/**
 * What a customer can plant. flowers: [kind, colours, size] in the order they repeat.
 * night is the hedge that closes each dark section, so it is always a green.
 */
const shared = { paper: '#ffffff', seal: '#b3203a' };

export const BEDS = {
  meadow: {
    label: 'Wild meadow', note: 'poppies, daisies and cornflowers', leaf: 'slim',
    greens: ['#2f7d4f', '#1d5c3c', '#5fa05c'],
    flowers: [
      ['poppy', { main: '#ee3b24', dark: '#c4231a', core: '#2a1420' }, 1],
      ['daisy', { main: '#ffffff', dark: '#dcdcef', core: '#f8b51e' }, 0.95],
      ['cornflower', { main: '#3459d6', dark: '#1f379c', core: '#f29bd0' }, 0.95],
      ['poppy', { main: '#ff8a5c', dark: '#e8623a', core: '#2a1420' }, 0.8],
      ['daisy', { main: '#ffd84d', dark: '#eeb422', core: '#8a3f12' }, 0.8],
    ],
    colors: {
      ground: '#d5cdf2', groundInk: '#1b3a2b', night: '#17402e', ink: '#17301f', muted: '#4d6153',
      primary: '#2f7d4f', primaryDark: '#1f5a3b', primaryLight: '#74ab7c', primaryPale: '#d5e8d2',
      accent: '#ee3b24', accentDark: '#b7270f', accentLight: '#ffcf5a', paperAlt: '#efebfb', paperDeep: '#dcd5f4', ...shared,
    },
  },
  tulips: {
    label: 'Spring tulips', note: 'tulips and lavender', leaf: 'blade',
    greens: ['#3d8a55', '#246443', '#77b26a'],
    flowers: [
      ['tulip', { main: '#ff6f91', dark: '#d93f6b', core: '#ffb3c4' }, 1],
      ['lavender', { main: '#8d6fd1', dark: '#6547ab' }, 1],
      ['tulip', { main: '#ffd15c', dark: '#f0a92b', core: '#fff0bf' }, 0.95],
      ['tulip', { main: '#fff3ec', dark: '#f7cfc4', core: '#ff9d92' }, 0.9],
      ['tulip', { main: '#e8412f', dark: '#b7261f', core: '#ff8b76' }, 1.05],
    ],
    colors: {
      ground: '#c2e5b4', groundInk: '#173c2d', night: '#1b4a38', ink: '#17301f', muted: '#4d6153',
      primary: '#3d8a55', primaryDark: '#1f5a3f', primaryLight: '#83bb86', primaryPale: '#d9ecd0',
      accent: '#d93f6b', accentDark: '#b0204c', accentLight: '#ffc2d0', paperAlt: '#ecf7e6', paperDeep: '#d3ebc8', ...shared,
    },
  },
  tropics: {
    label: 'Tropical', note: 'hibiscus and bird of paradise', leaf: 'palm',
    greens: ['#2c9468', '#1c6e50', '#58b37c'],
    flowers: [
      ['hibiscus', { main: '#ff5a6e', dark: '#cf2447', core: '#ffd35a' }, 1],
      ['strelitzia', { main: '#ff9a2e', dark: '#d9680f', core: '#3f63e0' }, 0.95],
      ['hibiscus', { main: '#ffc3a8', dark: '#f0745a', core: '#d92a4a' }, 0.9],
      ['hibiscus', { main: '#ffd35a', dark: '#ef8f24', core: '#c72443' }, 0.85],
    ],
    colors: {
      ground: '#0d3b34', groundInk: '#ffe0d2', night: '#0b2f2a', ink: '#12302a', muted: '#4a625b',
      primary: '#2c9468', primaryDark: '#17594a', primaryLight: '#73bd9a', primaryPale: '#cbe9dc',
      accent: '#ff5a6e', accentDark: '#b81f3f', accentLight: '#ffbe9c', paperAlt: '#fdeee6', paperDeep: '#f8dccd', ...shared,
    },
  },
};

export const DEFAULT_BED = 'meadow';
