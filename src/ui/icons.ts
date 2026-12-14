const paths: Record<string, string> = {
  start: 'M12 3v18M3 12h18',
  continue: 'M6 4l13 8-13 8z',
  resume: 'M6 4l13 8-13 8z',
  settings: 'M3 7h5m4 0h9M3 17h10m4 0h4M8 4v6h4V4zM13 14v6h4v-6z',
  about: 'M12 11v6m0-10v.5M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  pause: 'M8 5v14m8-14v14',
  bag: 'M6 6h12l3 5v9H3v-9zM9 6V3h6v3M7 20v-8h10v8M9 15h6',
  journal: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1zm0 0v14',
  photo: 'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  album: 'M3 4h18v16H3zM4 17l6-7 5 5 2-2 4 5M17 8v.5',
  close: 'M6 6l12 12M6 18L18 6',
  lock: 'M6 14V9a6 6 0 1 1 12 0v6a6 6 0 1 1-12 0zm6-11v6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  musicOff:
    'M9 17V6l11-3v12M9 10l11-3M9 17a3.5 2.6 0 1 1-7 0 3.5 2.6 0 1 1 7 0M20 15a3.5 2.6 0 1 1-7 0 3.5 2.6 0 1 1 7 0',
  musicOn: 'M9 17v-5M9 6l11-3v10M12 9l8-2M9 17a3.5 2.6 0 1 1-7 0 3.5 2.6 0 1 1 7 0M3 3l18 18',
  sound: 'M3 9v6h4l6 5V4L7 9zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute: 'M3 9v6h4l6 5V4L7 9zM16 9l6 6m-6 0 6-6',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  relax: 'M2 14h20M7 14a5 5 0 1 1 10 0M12 2v3M4 6l2 2M20 6l-2 2M5 18h14m-10 3h6',
  fish: 'M3 12q8-11 15 0-7 11-15 0zm15 0 4 5V7zM7 11h.1M10 6l2-3 4 5',
}
export const icon = (id: string) =>
  paths[id] ? `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>` : ''
export const logo = `<svg class="crest" viewBox="0 0 164 51" aria-hidden="true"><path d="M2 42h35l20-13 7 3 16-16 9 10 8-6 25 22h40M58 42l19-19 6 6 4-3m-11-12a10 10 0 0 1 20 2M105 40l9-15-5 2 9-13 8 13-5-2 10 15h-26m13-10v16M24 42l8-12-4 1 8-12 7 12-4-1 6 9m-9-6v13M69 43h27M77 48h10"/></svg>`
