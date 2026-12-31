// node build.mjs            -> index.html (busca o three.js na internet)
// node build.mjs --offline  -> Torre-Aurora-o-jogo.html (arquivo único; rode "npm install" antes)
import {readFileSync as R, writeFileSync as W, mkdtempSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join, dirname, posix} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
const D = dirname(fileURLToPath(import.meta.url)), at = (...p) => join(D, ...p);
const parts = ['head.html', 'engine.js', 'data.js', 'furniture.js', 'building.js', 'garden.js', 'human.js', 'game.js'];
let html = parts.map(f => R(at('src', f), 'utf8')).join('');
const js = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1], tmp = join(mkdtempSync(join(tmpdir(), 'torre-')), 'jogo.mjs');
W(tmp, js); execFileSync(process.execPath, ['--check', tmp], {stdio: 'inherit'});
// o boneco vai dentro do próprio HTML: aberto com dois cliques, a página não consegue buscar outro arquivo
html = html.replace('__HERO_GLB__', () => R(at('assets', 'character.glb')).toString('base64'));
let out = 'index.html';
if (process.argv.includes('--offline')) {
  const lib = p => R(at('node_modules', 'three', p), 'utf8'), data = code => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  const imports = {three: data(lib('build/three.module.min.js'))};
  // um endereço "data:" não resolve caminho relativo: cada import vira "three/addons/..." e entra no mapa
  const addons = ['geometries/RoundedBoxGeometry.js', 'utils/BufferGeometryUtils.js', 'postprocessing/GTAOPass.js', 'loaders/RGBELoader.js', 'shaders/GodRaysShader.js', 'postprocessing/Pass.js', 'loaders/GLTFLoader.js'];
  for (const a of addons) {
    const code = lib('examples/jsm/' + a).replace(/from\s+(['"])(\.{1,2}\/[^'"]+)\1/g, (_, quote, relative) => {
      const target = posix.join(posix.dirname(a), relative);
      if (!addons.includes(target)) addons.push(target);
      return `from 'three/addons/${target}'`;
    });
    imports['three/addons/' + a] = data(code);
  }
  html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, () => '<script type="importmap">' + JSON.stringify({imports}) + '</script>');
  out = 'Torre-Aurora-o-jogo.html';
}
W(at(out), html); console.log('ok:', out, Math.round(html.length / 1024) + ' KB');
