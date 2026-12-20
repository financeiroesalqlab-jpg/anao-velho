// Carimba a versão do package.json no site: "?v=" dos scripts e do CSS no index.html,
// APP_VERSION em js/ui-core.js e o nome do cache em sw.js.
// Rodar a cada versão publicada (o celular só busca de novo os arquivos quando o "?v=" muda):
//   node tools/versao.js
'use strict';
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const v = require(path.join(raiz, 'package.json')).version;

const troca = (arq, fn) => {
  const p = path.join(raiz, arq), antes = fs.readFileSync(p, 'utf8'), depois = fn(antes);
  if (depois !== antes) fs.writeFileSync(p, depois);
  console.log((depois !== antes ? 'atualizado ' : 'sem mudança ') + arq);
};

troca('index.html', s => s.replace(/((?:src|href)="(?:js|css)\/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"/g, `$1?v=${v}"`));
troca('js/ui-core.js', s => s.replace(/const APP_VERSION = '[^']*'/, `const APP_VERSION = '${v}'`));
troca('sw.js', s => s.replace(/const CACHE = '[^']*'/, `const CACHE = 'anao-velho-${v}'`));
console.log('versão ' + v);
