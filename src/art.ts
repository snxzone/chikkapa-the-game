const paths: Record<string, string> = {
  map: '<path d="M1 5L8 2V19L1 22ZM9 2L15 5V22L9 19ZM16 5L23 2V19L16 22Z"/>',
  moon: '<path d="M14 1A11 11 0 1 0 23 16A10 10 0 0 1 14 1Z"/><path d="M19 2Q19 7 24 7Q19 7 19 12Q19 7 14 7Q19 7 19 2"/>',
  sun: '<circle cx="12" cy="12" r="6"/><path d="M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4" stroke-width="2" stroke="currentColor"/>',
  chime:
    '<path d="M2 18Q6 15 6 9A6 6 0 0 1 18 9Q18 15 22 18ZM9 20A3 3 0 0 0 15 20"/><circle cx="12" cy="3" r="2.5"/>',
  compass: '<path d="M12 1 22 22 12 17 2 22Z M12 8 10 16 14 16Z" fill-rule="evenodd"/>',
  bolt: '<path d="M15 1 3 14h7l-1 9 12-14h-7z"/>',
  lotus:
    '<path d="M12 2Q4 10 12 19Q20 10 12 2ZM1 8Q1 20 11 21Q6 11 1 8ZM23 8Q23 20 13 21Q18 11 23 8Z"/>',
  heart: '<path d="M12 22C11 21 1 14 1 8C1 1 9 1 12 6C16 1 23 1 23 8Q23 14 12 22"/>',
  mana: '<path d="M12 1Q4 11 4 15a8 8 0 0 0 16 0Q20 11 12 1" />',
  diamond: '<path d="M12 1 22 12 12 23 2 12Z M12 6 7 12 12 18 17 12Z" fill-rule="evenodd"/>',
  peak: '<path d="m1 20 8-16 5 10 3-6 6 12z"/>',
  spark:
    '<path d="M11 1Q12 11 22 12Q12 13 11 23Q10 13 1 12Q10 11 11 1M20 1l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
  feather: '<path d="M3 22 17 7 6 15C4 8 13 1 23 1L19 11 15 12H18L13 17 8 18 4 23Z"/>',
  play: '<path d="M5 4Q5 1.7 7.5 3L21 10.5Q23 12 21 13.5L7.5 21Q5 22.3 5 20Z"/>',
  shirt: '<path d="M8 2Q12 8 16 2L23 5.5 20.5 11 18 10V21H6V10L3.5 11 1 5.5Z"/>',
  help: '<path fill="none" stroke="currentColor" stroke-width="3.8" d="M6.8 8a5.25 5.25 0 1 1 8.4 4.1Q12 14 12 15.3"/><circle cx="12" cy="20.3" r="2.1"/>',
  sound:
    '<path d="M2 9H6L12 3V21L6 15H2Z"/><path fill="none" stroke-width="2.6" d="M16 8.5Q19 12 16 15.5M19 5Q25 12 19 19"/>',
  muted:
    '<path d="M2 9H6L12 3V21L6 15H2Z"/><path fill="none" stroke-width="2.6" d="M16 9L22 15M22 9L16 15"/>',
  expand: '<path fill="none" stroke-width="3.3" d="M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16"/>',
  pause:
    '<rect x="5" y="3" width="5" height="18" rx="1"/><rect x="15" y="3" width="5" height="18" rx="1"/>',
  back: '<path fill="none" stroke-width="3.5" d="M11 4L3 12L11 20M3 12H21"/>',
  close: '<path fill="none" stroke-width="3.6" d="M5 5L19 19M5 19L19 5"/>',
  star: '<path d="M12 1L15.4 8 23 9 17.5 14.3 19 22 12 18.5 5 22 6.5 14.3 1 9 8.6 8Z"/>',
  person: '<circle cx="12" cy="7" r="5"/><path d="M3 21Q3 14 12 14Q21 14 21 21Z"/>',
  people:
    '<circle cx="8" cy="8" r="4.2"/><circle cx="17" cy="8.5" r="3.4"/><path d="M1 20Q1 14 8 14T15 20ZM16 14Q23 14 23 20H18Z"/>',
  random:
    '<rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" stroke-width="2.6" fill="none"/><circle cx="8" cy="8" r="1.25"/><circle cx="12" cy="12" r="1.25"/><circle cx="16" cy="16" r="1.25"/>',
  ok: '<path d="M3 12L9 18L21 5" fill="none" stroke-width="4"/>',
  retry: '<path d="M20 12A8 8 0 1 1 17.5 6" fill="none" stroke-width="3.4"/><path d="M20 1V9H12Z"/>',
  up: '<path fill="none" stroke-width="3.6" d="M4 11L12 3L20 11M12 4V21"/>',
  home: '<path d="M1 11L12 2L23 11H20V22H15V14H9V22H4V11Z"/>',
  hat: '<path d="M4 13Q4 4 12 4Q20 4 20 13ZM2 16H22Q25 20 12 20Q-1 20 2 16"/>',
}
export function icon(id: string) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
    paths[id] +
    '</svg>'
  )
}
export function bows(n: number) {
  return (
    '<div class="bows" aria-label="' +
    n +
    ' of 3 bows">' +
    ['#ffbc1a', '#f65488', '#08c5b0']
      .map(
        (c, i) =>
          `<svg class="${i < n ? 'won' : ''}" viewBox="0 0 64 46" style="color:${i < n ? c : '#ddd7ea'}"><path fill="currentColor" d="M32 18Q-6 -15 5 41Q18 45 32 27Q64 55 59 9Q53 0 32 18"/><circle cx="32" cy="23" r="10" fill="currentColor" stroke="#fff7dd" stroke-width="3"/></svg>`,
      )
      .join('') +
    '</div>'
  )
}
