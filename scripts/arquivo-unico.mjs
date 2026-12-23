// Gera audionova-morumbi.html: o site inteiro num arquivo só, para abrir ou mandar para alguém.
import {writeFileSync} from 'node:fs';
import {build} from 'vite';

const out = await build({
  logLevel: 'warn',
  build: {
    write: false,
    assetsInlineLimit: 1e8,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 1e5,
    rollupOptions: {output: {inlineDynamicImports: true}},
  },
});
const files = out.output;
const js = files.find((f) => f.type === 'chunk').code.replace(/<\/script/g, '<\\/script');
const css = files.find((f) => f.fileName.endsWith('.css')).source;
let html = files.find((f) => f.fileName === 'index.html').source;
html = html
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace(/<link rel="(stylesheet|modulepreload)"[^>]*>/g, '')
  .replace('</head>', () => `<style>${css}</style></head>`)
  .replace('</body>', () => `<script type="module">${js}</script></body>`);
writeFileSync('audionova-morumbi.html', html);
console.log('audionova-morumbi.html', (html.length / 1e6).toFixed(1), 'MB');
