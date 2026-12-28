# Soporte JD – Página web

Página de Soporte JD (Montería, Córdoba) hecha en Astro. Se publica en **soportejd.com** con Cloudflare Workers.

## Estructura

```
soporte_jd/
├── public/
│   ├── logo.jpg
│   ├── img/                  Fotos: camaras-1/2/3, computadores, ups, redes, medicta
│   └── robots.txt
├── src/
│   ├── components/           Header, Footer, BuyBar, Icon y maquetas (MockDoret, MockMedicta, MockMenu)
│   ├── layouts/Layout.astro  SEO, Open Graph y datos de negocio local (JSON-LD)
│   ├── pages/
│   │   ├── index.astro       Página principal
│   │   ├── doret.astro       /doret/
│   │   ├── medicta.astro     /medicta/
│   │   └── menu-digital.astro /menu-digital/
│   └── styles/global.css
├── astro.config.mjs
├── wrangler.jsonc            Configuración del Worker de Cloudflare
└── package.json
```

## Uso local

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # genera la carpeta dist
npm run preview
```

## Fotos

Van en `public/img/` (ver lista arriba). Las maquetas de software usan datos ficticios.

## Publicación (Cloudflare)

- Worker: `soporte-jd`, conectado a este repositorio. Cada cambio en `main` se publica solo.
- Comando de compilación: `npm run build` · Comando de implementación: `npx wrangler deploy`
- `wrangler.jsonc` publica la carpeta `dist`.
- Dominios: `soportejd.com` y `www.soportejd.com`.

## Buscadores y respuestas de IA

- `public/llms.txt`: resumen del negocio para asistentes de IA. Actualizarlo si cambian los servicios.
- Después de publicar cambios: `node scripts/indexnow.mjs` avisa a Bing y a los demás buscadores que usan IndexNow.

## Contacto

Soporte JD · Montería, Córdoba, Colombia
WhatsApp: +57 301 653 7553 · Correo: jdsoporte98@gmail.com
