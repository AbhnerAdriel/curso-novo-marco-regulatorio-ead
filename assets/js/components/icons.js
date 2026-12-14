export const icon = (name) => {
  const icons = {
    clock: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M24 12v13h-9"/></svg>`,
    layers: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6 7 16l17 10 17-10L24 6Z"/><path d="m7 24 17 10 17-10"/><path d="m7 32 17 10 17-10"/></svg>`,
    pdf: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 5h20l8 8v30H11z"/><path d="M31 5v9h8"/><path d="M16 33c6-10 11-15 17-14-3 5-5 9-3 13-5-2-9-3-14 1Z"/></svg>`,
    calendar: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="10" width="34" height="31" rx="1"/><path d="M14 5v10M34 5v10M7 19h34M13 25h5m5 0h5m5 0h3M13 31h5m5 0h5m5 0h3M13 37h5m5 0h5"/></svg>`,
    notices: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M13 45h38l-4.5-6.5V27a14.5 14.5 0 0 0-29 0v11.5L13 45Z"/><path d="M29 12v-1a3 3 0 0 1 6 0v1M26 51a6.5 6.5 0 0 0 12 0"/></svg>`,
    library: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M11 15h10v38H11zM24 9h10v44H24zM38 13l10-3 9 40-10 3z"/><path d="M14 22h4M27 17h4M42 21l7-2"/></svg>`,
    ebook: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="13" y="5" width="38" height="54" rx="1"/><path d="M20 18c5-1.3 9.4.1 12 3.2v21c-3.6-3-8-4.1-12-3.2ZM44 18c-5-1.3-9.4.1-12 3.2v21c3.6-3 8-4.1 12-3.2Z"/><path d="M24 27h5M35 27h5M24 33h5M35 33h5M29 51h6"/></svg>`,
    forum: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M7 11h31v24H19L10 44v-9H7z"/><path d="M26 23h31v21H45l-8 8v-8H26z"/><path d="M15 21h15M15 27h10M34 32h15M34 38h9"/></svg>`,
    arrowUpRight: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke-width="1.8"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7M8 12h11"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7M5 12h11"/></svg>`,
    play: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m18 12 20 12-20 12Z"/></svg>`,
    home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 11 8-7 8 7v9h-6v-6h-4v6H4Z"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`
  };
  return icons[name] || '';
};

export const lessonIcon = (name) => {
  const open = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const icons = {
    book: `${open}<path d="M5 10.5c7-1.8 13 .2 19 5.2v24c-6-5-12-7-19-5.2Z"/><path d="M43 10.5c-7-1.8-13 .2-19 5.2v24c6-5 12-7 19-5.2Z"/><path d="M10 17c3.3-.4 6.3.6 9 2.8M10 23c3.3-.4 6.3.6 9 2.8M38 17c-3.3-.4-6.3.6-9 2.8M38 23c-3.3-.4-6.3.6-9 2.8"/></svg>`,
    activity: `${open}<path d="m27 3-15 24h10l-2 18 16-26H26l1-16Z"/></svg>`,
    spatial: `${open}<path d="M17 15a7 7 0 1 0-14 0c0 6 7 13 7 13s7-7 7-13Z"/><circle cx="10" cy="15" r="2"/><path d="M45 31a7 7 0 1 0-14 0c0 6 7 13 7 13s7-7 7-13Z"/><circle cx="38" cy="31" r="2"/><path d="M16 30c4 5 8 6 14 3" stroke-dasharray="3 4"/></svg>`,
    technology: `${open}<rect x="5" y="7" width="38" height="27"/><path d="M17 42h14M21 34l-2 8M27 34l2 8M12 14h24M12 20h12"/></svg>`,
    flexibility: `${open}<path d="M7 24h10c11 0 8-14 18-14h6M35 5l6 5-6 5M7 24h10c11 0 8 14 18 14h6M35 33l6 5-6 5"/></svg>`,
    autonomy: `${open}<circle cx="24" cy="24" r="19"/><path d="m30 15-4 12-12 6 5-12 11-6Z"/><circle cx="23" cy="24" r="2"/></svg>`,
    mediation: `${open}<path d="M4 8h27v21H15l-8 7v-7H4Z"/><path d="M20 20h24v18h-7v6l-7-6H20v-9M10 15h15M10 21h9"/></svg>`,
    tracking: `${open}<path d="M6 40V8M6 40h36"/><path d="m11 33 8-9 7 5 12-15M33 14h5v5"/><circle cx="19" cy="24" r="2"/><circle cx="26" cy="29" r="2"/></svg>`,
    presence: `${open}<circle cx="18" cy="15" r="6"/><circle cx="34" cy="18" r="5"/><path d="M6 41v-5c0-7 5-12 12-12s12 5 12 12v5M29 27c1.5-.7 3.2-1 5-1 6 0 10 4 10 10v5H30"/></svg>`,
    questions: `${open}<rect x="5" y="5" width="38" height="38"/><path d="M16 18c0-5.5 3.4-9 8.7-9 5 0 8.5 3.2 8.5 7.7 0 6.5-8.2 7.2-8.2 13.1"/><path d="M25 38h.01"/></svg>`,
    attention: `${open}<path d="M24 5 44 41H4Z"/><path d="M24 17v12M24 35h.01"/></svg>`
  };
  return icons[name] || icons.book;
};

