// Regenerates medytacja-wdziecznosci/audio/README.md (the list of voice recordings) from medytacja-wdziecznosci/content.js.
// Run from the repo root:  node medytacja-wdziecznosci/tools/build-recording-list.js
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..');
global.window = {};
eval(fs.readFileSync(path.join(dir, 'content.js'), 'utf8'));
const C = window.PROG_CONTENT, S = C.shared;

const used = new Set(['calib-1', 'calib-rate']);
[5, 10].forEach((l) => S.schedule[l].forEach(([, id]) => used.add(id)));
const when = (id) => [5, 10].map((l) => {
  const x = S.schedule[l].find(([, i]) => i === id);
  return x ? l + ' min: ' + Math.floor(x[0] / 60) + ':' + String(x[0] % 60).padStart(2, '0') : null;
}).filter(Boolean).join(', ') || 'kalibracja';

let out = '# Nagrania lektorki\n\n' +
  'Każdy tekst to osobny plik MP3. Nazwa pliku = identyfikator z tabeli, np. `arrive-1.mp3`.\n' +
  'Polskie pliki trafiają do `medytacja-wdziecznosci/audio/pl/`, angielskie do `medytacja-wdziecznosci/audio/en/`.\n' +
  'Gdy wszystkie pliki danego języka są na miejscu, w `medytacja-wdziecznosci/content.js` ustaw `voiceReady: true` dla tego języka.\n' +
  'Ta lista jest generowana z `content.js`: po zmianie tekstów uruchom `node medytacja-wdziecznosci/tools/build-recording-list.js`.\n\n' +
  '**Jak nagrywać**\n\n' +
  '- Spokojnie i wolno, z naturalnymi pauzami; po ostatnim słowie zostaw ok. 1 s ciszy.\n' +
  '- Ciche pomieszczenie (koc, szafa z ubraniami tłumią pogłos), telefon lub mikrofon ok. 20 cm od ust.\n' +
  '- Jeden plik = jeden tekst. Format: MP3, mono, 44,1 kHz, 128 kb/s.\n' +
  '- Teksty gratitude-2 do gratitude-5 są jeszcze szkicem: nagraj je dopiero po ostatecznej wersji.\n\n';
for (const lang of ['pl', 'en']) {
  out += '## ' + (lang === 'pl' ? 'Polski (medytacja-wdziecznosci/audio/pl/)' : 'English (medytacja-wdziecznosci/audio/en/)') + '\n\n| Plik | Kiedy | Tekst |\n| --- | --- | --- |\n';
  for (const id of Object.keys(C[lang].prompts)) if (used.has(id)) out += '| ' + id + '.mp3 | ' + when(id) + ' | ' + C[lang].prompts[id] + ' |\n';
  out += '\n';
}
fs.writeFileSync(path.join(dir, 'audio', 'README.md'), out);
console.log('Wrote medytacja-wdziecznosci/audio/README.md');
