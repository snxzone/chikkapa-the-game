const paths: Record<string, string> = {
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
export const logo = `<h1 aria-label="Chikkapa • Kite Carnival">
<svg viewBox="0 0 680 305" class="logo" aria-hidden="true">
<defs>
  <linearGradient id="honey" x2="0" y2="1"><stop stop-color="#fff899"/><stop offset=".47" stop-color="#ffdf3e"/><stop offset="1" stop-color="#ffa119"/></linearGradient>
  <linearGradient id="rose" x2="0" y2="1"><stop stop-color="#ff6385"/><stop offset="1" stop-color="#ed215e"/></linearGradient>
  <path id="arch" d="M36 173 Q340 79 644 173"/>
  <text id="word" font-size="141" font-family="Fredoka,sans-serif" font-weight="700" letter-spacing="-4"><textPath href="#arch" startOffset="50%" text-anchor="middle" textLength="588" lengthAdjust="spacingAndGlyphs">Chikkapa</textPath></text>
  <path id="spark" d="M0 -20Q3 -3 16 0Q3 3 0 20Q-3 3 -16 0Q-3 -3 0 -20" />
  <path id="star" d="M0 -18 6 -6 19 -5 10 4 12 16 0 10 -12 16 -10 4 -19 -5 -6 -6Z" />
</defs>
<g stroke-linejoin="round" paint-order="stroke" transform="translate(0 13)">
<use href="#word" y="12" stroke="white" stroke-width="41" fill="white"/>
<use href="#word" stroke="white" stroke-width="41" fill="white"/>
<use href="#word" y="13" stroke="#372060" stroke-width="28" fill="#372060"/>
<use href="#word" y="3" stroke="#56268e" stroke-width="27" fill="#56268e"/>
<use href="#word" y="6" fill="#ea661e"/>
<use href="#word" y="-3" fill="#fffada"/>
<use href="#word" fill="url(#honey)"/>
<g fill="#cc2055" stroke="#87215a" stroke-width="5">
<path d="M162 185L67 200 94 230 77 272 179 254Z"/>
<path d="M518 185L613 200 586 230 603 272 501 254Z"/></g>
<path d="M122 171Q340 147 558 171L549 247Q340 227 131 247Z" stroke="#9b1a5b" stroke-width="12" fill="url(#rose)"/>
<path d="M127 173Q340 150 553 173" stroke-width="5" stroke="#ff90a4" fill="none"/>
<text x="340" y="218" font-size="51" text-anchor="middle" font-weight="700" stroke="#c22254" stroke-width="5" fill="white">Kite Carnival</text>
<g fill="#ffdf2b" stroke="#fff6a2" stroke-width="3">
<use href="#star" x="162" y="206"/><use href="#star" x="518" y="206"/></g>
<g fill="#fff886" stroke="white" stroke-width="5"><use href="#spark" x="82" y="42"/><use href="#spark" x="590" y="34"/></g>
</g></svg></h1>`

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
