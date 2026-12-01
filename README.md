# Amanas Salón de Belleza – salonamanas.cl

Página web simple del salón. Es **solo HTML, CSS y un poco de JavaScript**: no hay base de datos, servidor, npm ni build.

Todas las reservas se hacen en Setmore: **https://salonamanas.setmore.com/yuniorjose**. Cada botón "Reservar" lleva ahí.

## Estructura

```
site/                 ← lo que se publica
  index.html          ← textos de la página
  styles.css          ← diseño
  app.js              ← dibuja la lista de servicios
  data/servicios.js   ← SERVICIOS Y PRECIOS (edita aquí)
  images/             ← fotos
  CNAME               ← dominio salonamanas.cl
legacy/               ← sitios anteriores (no se publican)
```

## Ver la página en tu PC

Abre `site/index.html` con doble clic. No necesitas instalar nada.

## Qué editar

| Qué | Dónde |
| --- | --- |
| Precios y servicios | `site/data/servicios.js` (las instrucciones están arriba del archivo) |
| Textos, pasos para reservar, preguntas frecuentes, horario | `site/index.html` |
| Link de reservas (agenda incrustada) | Busca `salonamanas.setmore.com/yuniorjose` en `site/index.html` |
| Fotos | Reemplaza los archivos en `site/images/` manteniendo el mismo nombre |

## Publicar (GitHub Pages)

`.github/workflows/deploy.yml` publica la carpeta `site/` en cada push a `main`.
Solo una vez: Settings → Pages → Source: **GitHub Actions**.
