# Amanas Salón de Belleza – salonamanas.cl

Página web simple del salón. Es **solo HTML, CSS y un poco de JavaScript**: no hay base de datos, servidor, npm ni build.

Todas las reservas se hacen en Setmore: **https://salonamanas.setmore.com/yuniorjose**. Cada botón "Reservar" lleva ahí.

## Estructura

```
index.html          ← textos de la página
styles.css          ← diseño
app.js              ← dibuja la lista de servicios
data/servicios.js   ← SERVICIOS Y PRECIOS (edita aquí)
images/             ← fotos y logo
CNAME               ← dominio salonamanas.cl
.nojekyll           ← le dice a GitHub que publique los archivos tal cual
legacy/             ← sitios anteriores
```

## Ver la página en tu PC

Abre `index.html` con doble clic. No necesitas instalar nada.

## Qué editar

| Qué | Dónde |
| --- | --- |
| Precios y servicios | `data/servicios.js` (las instrucciones están arriba del archivo) |
| Textos, pasos para reservar, preguntas frecuentes, horario | `index.html` |
| Link de reservas (agenda incrustada) | Busca `salonamanas.setmore.com/yuniorjose` en `index.html` |
| Fotos | Reemplaza los archivos en `images/` manteniendo el mismo nombre |

## Publicar (GitHub Pages)

GitHub Pages publica la rama `main` desde la raíz (Settings → Pages → Deploy from a branch → `main` / root).
Cada vez que subes cambios a `main`, salonamanas.cl se actualiza en 1–2 minutos.
