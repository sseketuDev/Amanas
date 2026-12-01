// Dibuja la lista de servicios a partir de data/servicios.js.
// Todas las reservas van a Setmore: no hay base de datos ni servidor.
(function () {
  var SETMORE = 'https://salonamanas.setmore.com/yuniorjose';
  var RESERVAR = '#reservar'; // baja a la agenda incrustada
  var COTIZAR = 'https://wa.me/56975428530?text=' + encodeURIComponent(
    'Hola Amanas, quiero cotizar un especial de color. Les envío una foto actual de mi cabello y una de referencia.'
  );
  var data = window.AMANAS;

  function plata(n) {
    return '$' + Number(n).toLocaleString('es-CL');
  }

  function esc(t) {
    var d = document.createElement('div');
    d.textContent = t;
    return d.innerHTML;
  }

  function precio(s) {
    if (s.cotizar) return '<span class="tag">A cotizar</span>';
    if (s.precio != null) return plata(s.precio);
    if (s.desde != null) return '<small>desde</small> ' + plata(s.desde);
    if (s.min != null) return plata(s.min) + ' – ' + plata(s.max);
    if (s.opciones) {
      return s.opciones.map(function (o) {
        return '<span class="opt"><small>' + esc(o.nombre) + '</small> ' + plata(o.min) + ' – ' + plata(o.max) + '</span>';
      }).join('');
    }
    return '';
  }

  var lista = document.getElementById('lista-servicios');
  if (data && lista) {
    lista.innerHTML = data.categorias.map(function (c) {
      var cotiza = c.servicios.every(function (s) { return s.cotizar; });
      var porLargo = c.servicios.some(function (s) { return s.min != null || s.opciones; });
      return (
        '<article class="card">' +
          '<h3>' + esc(c.nombre) + '</h3>' +
          (c.nota ? '<p class="card-note">' + esc(c.nota) + '</p>' : '') +
          (porLargo ? '<p class="card-note">Desde talla Ss hasta XxL, según largo.</p>' : '') +
          '<ul>' +
            c.servicios.map(function (s) {
              return '<li' + (s.opciones ? ' class="opts"' : '') + '><div><span class="name">' + esc(s.nombre) + '</span>' +
                (s.nota ? '<span class="note">' + esc(s.nota) + '</span>' : '') +
                '</div><span class="price">' + precio(s) + '</span></li>';
            }).join('') +
          '</ul>' +
          (cotiza
            ? '<a class="card-link" href="' + COTIZAR + '" target="_blank" rel="noopener">Cotizar por WhatsApp →</a>'
            : '<a class="card-link" href="' + RESERVAR + '" data-reservar>Reservar →</a>') +
        '</article>'
      );
    }).join('');

    document.getElementById('tabla-tallas').innerHTML = data.tallas.map(function (t) {
      return '<div><strong>' + esc(t.talla) + '</strong><span>' + esc(t.largo) + '</span></div>';
    }).join('');
  }

  // En celular, los botones "Reservar" abren Setmore directo en pantalla completa.
  // En PC bajan a la agenda incrustada en la página.
  if (window.matchMedia('(max-width: 720px)').matches) {
    document.querySelectorAll('[data-reservar]').forEach(function (a) {
      a.href = SETMORE;
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  document.getElementById('anio').textContent = new Date().getFullYear();
})();
