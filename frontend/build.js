const fs = require('fs/promises');
const path = require('path');

const SRC = __dirname;
const DIST = path.join(__dirname, 'dist');

const target = process.argv[2] || 'live';
if (!['demo', 'emulator', 'live'].includes(target)) {
  console.error(`Usage: node build.js [demo|emulator|live]`);
  process.exit(1);
}

(async () => {
  const { minify: minifyJS } = await import('terser');
  const CleanCSS = (await import('clean-css')).default;
  const { minify: minifyHTML } = await import('html-minifier-terser');

  await fs.mkdir(DIST, { recursive: true });

  const [jsSource, cssSource, htmlSource, backendSource] = await Promise.all([
    fs.readFile(path.join(SRC, 'litter-map.js'), 'utf8'),
    fs.readFile(path.join(SRC, 'litter-map.css'), 'utf8'),
    fs.readFile(path.join(SRC, 'index.html'), 'utf8'),
    fs.readFile(path.join(SRC, 'backend', `${target}.js`), 'utf8'),
  ]);
  const faviconSource = await fs.readFile(path.join(SRC, 'favicon.png'));
  
  // JS — mangle locals but NOT top-level names (inline onclick handlers call them by name)
  const [jsResult, backendResult] = await Promise.all([
    minifyJS(jsSource, { compress: true, mangle: { toplevel: false } }),
    minifyJS(backendSource, { compress: true, mangle: { toplevel: false } }),
  ]);

  // CSS
  const cssResult = new CleanCSS({ level: 2 }).minify(cssSource);
  if (cssResult.errors.length) throw new Error(cssResult.errors.join('\n'));

  // HTML — strip comments and whitespace; leave inline event-handler JS untouched
  const htmlResult = await minifyHTML(htmlSource, {
    collapseWhitespace: true,
    removeComments: true,
    minifyCSS: true,
    minifyJS: false,
  });

  await Promise.all([
    fs.writeFile(path.join(DIST, 'litter-map.js'), jsResult.code),
    fs.writeFile(path.join(DIST, 'litter-map.css'), cssResult.styles),
    fs.writeFile(path.join(DIST, 'index.html'), htmlResult),
    fs.writeFile(path.join(DIST, 'backend.js'), backendResult.code),
    fs.writeFile(path.join(DIST, 'favicon.png'), faviconSource),
  ]);

  const fmt = (n) => `${(n / 1024).toFixed(1)} kB`;
  console.log(`backend.js     ${fmt(Buffer.byteLength(backendSource))} → ${fmt(Buffer.byteLength(backendResult.code))}`);
  console.log(`litter-map.js  ${fmt(Buffer.byteLength(jsSource))} → ${fmt(Buffer.byteLength(jsResult.code))}`);
  console.log(`litter-map.css ${fmt(Buffer.byteLength(cssSource))} → ${fmt(Buffer.byteLength(cssResult.styles))}`);
  console.log(`index.html     ${fmt(Buffer.byteLength(htmlSource))} → ${fmt(Buffer.byteLength(htmlResult))}`);
  console.log('\nBuild complete → dist/');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
