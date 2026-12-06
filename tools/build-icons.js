// Gera js/data/icons.js a partir do pacote @iconify-json/game-icons (game-icons.net, CC BY 3.0).
const fs = require('fs'), path = require('path');
const j = require('@iconify-json/game-icons/icons.json');
const MAP = {
  // classes
  barbaro: 'barbarian', bardo: 'lyre', clerigo: 'holy-symbol', druida: 'oak-leaf', guerreiro: 'crossed-swords', monge: 'meditation',
  paladino: 'winged-shield', patrulheiro: 'high-shot', ladino: 'cloak-dagger', feiticeiro: 'fire-spell-cast', bruxo: 'warlock-eye',
  mago: 'wizard-staff', artifice: 'gear-hammer', cacador_sangue: 'bloody-sword',
  // habilidades
  for: 'biceps', des: 'body-balance', con: 'heart-plus', int: 'brain', sab: 'owl', car: 'duality-mask',
  // raças
  r_anao: 'dwarf-face', r_elfo: 'elf-ear', r_halfling: 'hobbit-dwelling', r_humano: 'person', r_draconato: 'dragon-head', r_gnomo: 'pointy-hat',
  r_meio_elfo: 'elf-ear', r_meio_orc: 'orc-head', r_tiferino: 'horned-skull', r_dhampir: 'fangs', r_hexblood: 'witch-face', r_renascido: 'raise-zombie',
  r_linhagem: 'family-tree', r_aasimar: 'angel-wings', r_tabaxi: 'cat', r_goliath: 'mountains', r_firbolg: 'ogre', r_kenku: 'raven',
  r_tritao: 'fish-monster', r_aarakocra: 'bird-claw', r_genasi: 'tornado', r_tortle: 'tortoise', r_harengon: 'rabbit-head', r_fada: 'fairy',
  r_satiro: 'goat', r_coruj: 'owl', r_gith: 'psychic-waves', r_changeling: 'body-swapping', r_leonin: 'lion', r_loxodon: 'elephant',
  r_centauro: 'centaur', r_minotauro: 'bull-horns', r_vedalken: 'brain', r_goblin: 'goblin-head', r_hobgoblin: 'visored-helm', r_bugbear: 'ogre',
  r_kobold: 'lizardman', r_orc: 'orc-head', r_lagarto: 'lizardman', r_yuan: 'snake', r_forjado: 'robot-golem', r_metamorfo: 'wolf-head',
  r_kalashtar: 'third-eye', r_locathah: 'fish-monster',
  // interface
  d20: 'dice-twenty-faces-twenty', dice: 'rolling-dices', d4: 'd4', d6: 'perspective-dice-six', d8: 'dice-eight-faces-eight', d10: 'd10', d12: 'd12',
  hp: 'hearts', ac: 'checked-shield', init: 'sprint', speed: 'walking-boot', prof: 'medal', eye: 'semi-closed-eye', rest_short: 'campfire',
  rest_long: 'night-sleep', spells: 'spell-book', sword: 'broadsword', bag: 'knapsack', skull: 'death-skull', strahd: 'vampire-dracula',
  castle: 'castle', bat: 'bat', map: 'treasure-map', party: 'three-friends', up: 'upgrade', potion: 'health-potion', trash: 'trash-can',
  save: 'save', cog: 'cog', notes: 'quill-ink', list: 'checklist', stairs: 'stairs-goal', cancel: 'cancel', scroll: 'scroll-unfurled',
  book: 'open-book', info: 'info', help: 'help', coins: 'two-coins', crown: 'crown', tomb: 'tombstone', ghost: 'ghost', hourglass: 'hourglass',
  next: 'player-next', magic: 'magic-swirl', shield: 'shield', healing: 'healing', target: 'targeted', clash: 'sword-clash', person: 'person',
  char: 'character', card: 'card-random', crystal: 'crystal-ball', rune: 'rune-stone', lock: 'padlock', door: 'exit-door', back: 'return-arrow',
  talk: 'conversation', wolf: 'wolf-howl', raven: 'raven', pentacle: 'pentacle', star: 'cursed-star', tied: 'tied-scroll', cover: 'book-cover',
  backpack: 'backpack', archer: 'archer', dodge: 'dodge', stopwatch: 'stopwatch', sun: 'sun', moon: 'moon', coffin: 'coffin', reaper: 'grim-reaper',
  dna: 'dna1', feat: 'star-medal', skills: 'juggler', bg: 'folded-paper', tabletop: 'tabletop-players', fist: 'fist', daggers: 'daggers',
  heartbeat: 'heart-beats', fire: 'fire', mshield: 'magic-shield', anvil: 'anvil-impact'
};
const out = {}, missing = [];
for (const [alias, name] of Object.entries(MAP)) {
  const ic = j.icons[name];
  if (!ic) { missing.push(alias + ':' + name); continue; }
  out[alias] = ic.body;
}
fs.writeFileSync(path.join(__dirname, '..', 'js', 'data', 'icons.js'),
  '// Gerado por tools/build-icons.js. Ícones de game-icons.net (CC BY 3.0) — autores: Lorc, Delapouite e colaboradores.\n\'use strict\';\nconst ICONS = ' + JSON.stringify(out) + ';\n');
console.log('ícones:', Object.keys(out).length, 'faltando:', missing.join(' ') || 'nenhum');
