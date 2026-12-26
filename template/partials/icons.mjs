const svg = (body) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const icons = {
  calendar: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 2.8V7M16 2.8V7"/>'),
  pin: svg('<path d="M12 21.5s7-6.6 7-12a7 7 0 1 0-14 0c0 5.400 7 12 7 12z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  glass: svg('<path d="M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v7M8.500 21h7"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.700"/><path d="M12 7.300V12l3.200 2"/>'),
  car: svg('<path d="M4 16v-3.500l2-5h12l2 5V16zM4 12.500h16"/><circle cx="7.500" cy="17" r="1.700"/><circle cx="16.500" cy="17" r="1.700"/>'),
  lock: svg('<rect x="5" y="10.500" width="14" height="10" rx="1.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'),
  chevron: svg('<path d="M6 9.500l6 6 6-6"/>'),
  left: svg('<path d="M14.500 5.500L8 12l6.500 6.500"/>'),
  right: svg('<path d="M9.500 5.500L16 12l-6.500 6.500"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  play: svg('<path d="M8 5.500v13l10.500-6.500z"/>'),
  pause: svg('<path d="M8.500 5.500v13M15.500 5.500v13"/>'),
  share: svg('<circle cx="6" cy="12" r="2.500"/><circle cx="17.500" cy="5.500" r="2.500"/><circle cx="17.500" cy="18.500" r="2.500"/><path d="M8.300 10.800l7-4M8.300 13.200l7 4"/>'),
  bank: svg('<path d="M3.500 9.500L12 4l8.500 5.500zM5.500 9.500V17M10 9.500V17M14 9.500V17M18.500 9.500V17M3.500 20h17"/>'),
  gift: svg('<rect x="4.500" y="11" width="15" height="9.500"/><path d="M3 7.500h18V11H3zM12 7.500v13M12 7.500c-2-5-7-3.500-4.500 0M12 7.500c2-5 7-3.500 4.500 0"/>'),
  coin: svg('<circle cx="12" cy="12" r="8.700"/><path d="M9.500 8h4a2 2 0 0 1 0 4h-4zM9.500 12h4.500a2 2 0 0 1 0 4H9.500zM9.500 8v8"/>'),
};
