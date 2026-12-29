/* The two switches on every page: the voice, and the sounds (music, effects, clapping, animals). Both are remembered. */
import { node } from './stage.js';
import { setVoice, setSounds, wake, sfx } from './audio.js';
import { settings } from './progress.js';

const SLASH = '<path class="slash" d="M3 3l18 18" stroke-width="3" stroke-linecap="round"/>';
const ICON = {
  voice: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M9 3a8.500 8.500 0 1 0 0 18A8.500 8.500 0 0 0 9 3zM6 8.500a1.400 1.400 0 1 1 0 2.800 1.400 1.400 0 0 1 0-2.800zm6 0a1.400 1.400 0 1 1 0 2.800 1.400 1.400 0 0 1 0-2.800zM5 13.500h8a4 4 0 0 1-8 0z"/><path d="M19.300 8.500q2 3.500 0 7M22 6q3 6 0 12" transform="translate(-.8 0)" fill="none" stroke="#19a97b" stroke-width="1.700" stroke-linecap="round"/>' + SLASH + '</svg>',
  music: '<svg viewBox="0 0 24 24"><path d="M9 4v10.300A4 4 0 1 0 11.500 18V8.500l7-1.700v5.500a4 4 0 1 0 2.500 3.700V1.500z"/>' + SLASH + '</svg>'
};
export const apply = () => { setVoice(settings.voice); setSounds(settings.sound); };

/** The two buttons. changed() is called after a switch */
export function toggles(changed = () => {}) {
  apply();
  return [['voice', 'voice', 'Voice'], ['music', 'sound', 'Sounds and music']].map(([icon, key, label]) => {
    const b = node('button', 'ui ' + icon, ICON[icon]), show = () => { b.classList.toggle('off', !settings[key]); b.setAttribute('aria-pressed', settings[key]); };
    b.setAttribute('aria-label', label); b.title = label; show();
    b.onclick = () => { settings[key] = !settings[key]; wake(); apply(); show(); sfx.tap(); changed(); };
    return b;
  });
}
