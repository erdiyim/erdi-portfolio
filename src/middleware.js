// /en/ altındaki sayfalar: bileşenlerdeki data-en çevirilerini derleme sırasında HTML'e yerleştirir
// ve iki dilli site içi bağlantıları /en/ sürümlerine çevirir (bkz. src/lib/dil.js → enCevir).
// Site statik derlendiği için bu yalnızca build (ve astro dev) sırasında çalışır; ziyaretçiye ek maliyeti yok.
import { defineMiddleware } from 'astro:middleware';
import { enCevir } from './lib/dil.js';

export const onRequest = defineMiddleware(async (ctx, next) => {
  const yanit = await next();
  const yol = ctx.url.pathname;
  if (yol !== '/en' && !yol.startsWith('/en/')) return yanit;
  if (!(yanit.headers.get('content-type') || '').includes('text/html')) return yanit;
  const html = await enCevir(await yanit.text());
  return new Response(html, { status: yanit.status, headers: yanit.headers });
});
