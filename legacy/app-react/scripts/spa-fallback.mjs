// GitHub Pages no tiene rewrites: copiamos index.html a 404.html para que
// /servicios, /fecha, /admin, etc. funcionen al recargar o al abrir un link directo.
import { copyFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
