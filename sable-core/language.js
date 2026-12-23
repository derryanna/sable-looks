// sable-core 0.2.0. This is a copy: edit it in the sable-core repository, not here.
/** 'ru' or 'en'. An explicit choice wins; anything else means "auto": the tavern's language, then the browser's. */
export function resolveLanguage(choice, win = globalThis) {
  if (choice === 'ru' || choice === 'en') return choice;
  let stored = '';
  try { stored = win.localStorage?.getItem('language') ?? ''; } catch { /* storage is off */ }
  return String(stored || win.navigator?.language || 'en').toLowerCase().startsWith('ru') ? 'ru' : 'en';
}
