// Avisa a Bing y a los demás buscadores que usan IndexNow que las páginas cambiaron.
// Ejecutar después de publicar en soportejd.com:  node scripts/indexnow.mjs
// La clave es pública por diseño: es el mismo archivo que sirve el sitio en /<clave>.txt
const KEY = 'e8935b60066ab9f85a88f836d4557053';
const SITE = 'https://soportejd.com';

const xml = await (await fetch(`${SITE}/sitemap-0.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (!urlList.length) throw new Error('El sitemap no tiene páginas');

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(res.status, res.statusText, `(${urlList.length} páginas)`);
if (!res.ok) process.exit(1);
