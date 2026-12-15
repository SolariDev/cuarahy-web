/* Cuarahy.NET · comportamiento de la página
   - Cabecera clara u oscura según esté sobre la noche o sobre el papel, y menú del celular
   - Botón de WhatsApp según el scroll
   - El amanecer: la luz del papel crece con el scroll (variable CSS --amanecer)
   - La escena cuaderno → celular se anima al entrar en pantalla
   - Venta de ejemplo de Alma-Zen: más vendidos, categorías y venta como ticket (datos ficticios)
   - Informes de ejemplo de Alma-Zen (datos ficticios, gráficos en SVG)
   Sin librerías. */
(function () {
  'use strict';

  var raiz = document.documentElement;
  var cab = document.getElementById('cab');
  var fab = document.querySelector('.fab');
  var hero = document.getElementById('inicio');
  var pendiente = false;
  var hayBotonWa = false; // true si ya se ve un botón grande de WhatsApp

  function pintar() {
    pendiente = false;
    var y = window.scrollY || 0;
    var alto = window.innerHeight || 1;
    var max = Math.max(1, raiz.scrollHeight - alto);
    raiz.style.setProperty('--amanecer', Math.min(1, y / max).toFixed(3));
    var finHero = hero ? hero.getBoundingClientRect().bottom : 0;
    var sobreNoche = finHero > 64;
    cab.classList.toggle('sobre-noche', sobreNoche);
    cab.classList.toggle('scrolled', !sobreNoche);
    cab.classList.toggle('bajo', y > 30);
    fab.classList.toggle('visible', y > alto * 0.6 && !hayBotonWa);
  }

  function pedir() {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(pintar);
    }
  }

  // Un solo WhatsApp a la vista: el flotante se esconde si se ve un enlace a WhatsApp en el contenido o el pie
  var zonasSinFab = document.querySelectorAll('main a[href^="https://wa.me"], footer');
  if (zonasSinFab.length && 'IntersectionObserver' in window) {
    var vistos = new Set();
    var obsWa = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { vistos.add(e.target); } else { vistos.delete(e.target); } });
      hayBotonWa = vistos.size > 0;
      pedir();
    });
    zonasSinFab.forEach(function (el) { obsWa.observe(el); });
  }

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  pintar();

  // Menú del celular
  var btn = document.querySelector('.menu-btn');
  function menu(abrir) {
    cab.classList.toggle('menu-abierto', abrir);
    btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    btn.setAttribute('aria-label', abrir ? 'Cerrar el menú' : 'Abrir el menú');
  }
  if (btn) {
    btn.addEventListener('click', function () { menu(!cab.classList.contains('menu-abierto')); });
    document.querySelectorAll('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 720) menu(false); });
  }

  // La escena del cuaderno arranca cuando se ve
  var stage = document.querySelector('.stage');
  if (stage) {
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { stage.classList.add('vivo'); obs.disconnect(); }
      }, { threshold: 0.35 });
      obs.observe(stage);
    } else {
      stage.classList.add('vivo');
    }
  }

  /* ---------- Venta de ejemplo (datos ficticios), como la pantalla Vender de la app ---------- */

  function nuevo(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) { e.className = clase; }
    if (texto != null) { e.textContent = texto; }
    return e;
  }
  function pesos(n) { return '$ ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  // Sin importar mayúsculas ni tildes
  function limpiar(texto) {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  // [nombre, presentación, precio, categoría, por kg]
  var PRODS = [
    ['Agua', '2,25 lt', 95, 'Bebidas'], ['Arroz', '1 kg', 62, 'Almacén'], ['Cerveza', '1 lt', 150, 'Bebidas'],
    ['Fideos', '500 gr', 48, 'Almacén'], ['Huevos', '12 u.', 210, 'Almacén'], ['Leche', '1 lt', 46, 'Lácteos'],
    ['Pan flauta', '', 12, 'Panadería'], ['Queso colonia', 'kg', 530, 'Fiambres', 1], ['Yerba', '1 kg', 268, 'Almacén'],
    ['Banana', 'kg', 89, 'Frutas', 1], ['Manzana', 'kg', 79, 'Frutas', 1], ['Papa', 'kg', 45, 'Frutas', 1],
    ['Tomate', 'kg', 99, 'Frutas', 1], ['Cebolla', 'kg', 49, 'Frutas', 1], ['Limón', 'kg', 69, 'Frutas', 1],
    ['Jamón', 'kg', 690, 'Fiambres', 1], ['Mortadela', 'kg', 380, 'Fiambres', 1], ['Salame', 'kg', 720, 'Fiambres', 1],
    ['Bizcocho', '', 22, 'Panadería'], ['Pan de molde', '500 gr', 120, 'Panadería'], ['Galletas marinas', '200 gr', 70, 'Panadería'],
    ['Yogur', '1 lt', 110, 'Lácteos'], ['Manteca', '200 gr', 135, 'Lácteos'], ['Dulce de leche', '1 kg', 190, 'Lácteos'],
    ['Aceite', '900 ml', 128, 'Almacén'], ['Azúcar', '1 kg', 54, 'Almacén'], ['Refresco', '2,25 lt', 140, 'Bebidas'], ['Jugo', '1 lt', 85, 'Bebidas']
  ];
  var CATS = ['★ Más vendidos', 'Frutas', 'Fiambres', 'Panadería', 'Lácteos', 'Almacén', 'Bebidas', 'Limpieza'];
  // Categoría sugerida por el nombre, como en la app: palabras clave en orden, gana la primera; si no, Almacén
  var REGLAS = [
    ['Frutas', ['banana', 'manzana', 'papa', 'tomate', 'cebolla', 'limon', 'naranja', 'zanahoria', 'lechuga', 'zapallo', 'boniato', 'pera', 'uva', 'morron']],
    ['Fiambres', ['jamon', 'queso', 'salame', 'mortadela', 'panceta', 'salchich', 'paleta']],
    ['Panadería', ['pan', 'bizcoch', 'galleta', 'factura', 'torta', 'medialuna']],
    ['Lácteos', ['leche', 'yogur', 'manteca', 'crema', 'ricota', 'dulce de leche']],
    ['Bebidas', ['agua', 'refresco', 'jugo', 'gaseosa', 'cerveza', 'vino', 'soda']],
    ['Limpieza', ['jabon', 'detergente', 'lavandina', 'esponja', 'trapo', 'suavizante', 'fosforo', 'vela', 'bolsa']]
  ];
  function sugerir(nom) {
    var n = limpiar(nom);
    for (var r = 0; r < REGLAS.length; r++) {
      for (var w = 0; w < REGLAS[r][1].length; w++) { if (n.indexOf(REGLAS[r][1][w]) === 0 || n.indexOf(' ' + REGLAS[r][1][w]) !== -1) { return REGLAS[r][0]; } }
    }
    return 'Almacén';
  }

  function initPos(raiz) {
    var prods = PRODS.map(function (p) { return p.slice(); }); // cada maqueta con su lista (lo registrado no se guarda)
    var masVendidos = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // ya ordenados por nombre, como en la app
    var posQ = raiz.querySelector('.pos-q');
    var chipsEl = raiz.querySelector('.pos-chips');
    var grilla = raiz.querySelector('.pos-grilla');
    var ticket = raiz.querySelector('.pos-ticket');
    var totalPos = raiz.querySelector('.pos-total b');
    var cobrarPos = raiz.querySelector('.pos-cobrar');
    var avisoPos = raiz.querySelector('.pos-aviso');
    var cat = CATS[0];
    var lineas = []; // { i: índice en prods (-1 = Varios), cant, monto, que }
    var abierta = -1; // línea abierta (una sola a la vez)
    var registrando = false;
    var relojPos = null;

    function nombre(l) {
      if (l.i < 0) { return 'Varios' + (l.que ? ' · ' + l.que : ''); }
      var p = prods[l.i];
      return p[0] + (p[1] && !p[4] ? ' · ' + p[1] : '');
    }
    function porMonto(l) { return l.i < 0 || !!prods[l.i][4]; }
    function subtotal(l) { return porMonto(l) ? (l.monto || 0) : prods[l.i][2] * l.cant; }
    function cuantos(i) { var n = 0; lineas.forEach(function (l) { if (l.i === i) { n = porMonto(l) ? '✓' : l.cant; } }); return n; }
    function boton(clase, texto) { var b = nuevo('button', clase, texto); b.type = 'button'; return b; }

    function pintarChips() {
      chipsEl.textContent = '';
      CATS.forEach(function (c) {
        var b = boton('pos-chip', c);
        b.setAttribute('aria-pressed', c === cat ? 'true' : 'false');
        b.setAttribute('data-c', c);
        chipsEl.appendChild(b);
      });
    }

    // Formulario corto para registrar un producto que no está (no se guarda en ningún lado)
    function pintarRegistro() {
      var f = nuevo('form', 'pos-registro');
      f.appendChild(nuevo('p', 'pos-reg-tit', 'Registrar producto'));
      var campos = [['Nombre', 'text', posQ.value.trim(), 'nom'], ['Precio', 'text', '', 'pre']];
      campos.forEach(function (c) {
        var lab = nuevo('label', null, c[0]);
        var inp = nuevo('input');
        inp.type = c[1]; inp.value = c[2]; inp.name = c[3];
        if (c[3] === 'pre') { inp.inputMode = 'numeric'; inp.maxLength = 6; inp.placeholder = '$'; }
        else { inp.maxLength = 30; }
        lab.appendChild(inp);
        f.appendChild(lab);
      });
      var labC = nuevo('label', null, 'Categoría');
      var sel = nuevo('select');
      sel.name = 'cat';
      CATS.slice(1).forEach(function (c) { var o = nuevo('option', null, c); o.value = c; sel.appendChild(o); });
      sel.value = cat !== CATS[0] ? cat : sugerir(posQ.value);
      labC.appendChild(sel);
      f.appendChild(labC);
      var acc = nuevo('div', 'pos-reg-acc');
      var ok = nuevo('button', 'pos-reg-ok', 'Registrar y agregar'); ok.type = 'submit';
      acc.appendChild(ok);
      acc.appendChild(boton('pos-reg-no', 'Cancelar'));
      f.appendChild(acc);
      grilla.appendChild(f);
      f.elements.pre.focus({ preventScroll: true });
    }

    function pintarGrilla() {
      var q = limpiar(posQ.value), idx = [];
      grilla.textContent = '';
      chipsEl.hidden = !!q;
      if (registrando) { pintarRegistro(); return; }
      if (q) {
        prods.forEach(function (p, i) { if (limpiar(p[0] + ' ' + p[1]).indexOf(q) !== -1) { idx.push(i); } });
        idx = idx.slice(0, 9);
      } else if (cat === CATS[0]) {
        idx = masVendidos;
      } else {
        prods.forEach(function (p, i) { if (p[3] === cat) { idx.push(i); } });
        idx.sort(function (x, y) { return prods[x][0].localeCompare(prods[y][0]); });
      }
      if (idx.length === 0) {
        var vacio = nuevo('div', 'pos-vacio');
        vacio.appendChild(nuevo('p', null, q ? 'No se encontró «' + posQ.value.trim() + '».' : 'Todavía no hay productos en esta categoría.'));
        var acc = nuevo('div', 'pos-vacio-acc');
        acc.appendChild(boton('pos-registralo', 'Registralo'));
        if (q) { acc.appendChild(boton('pos-como-varios', 'Vender como Varios')); }
        vacio.appendChild(acc);
        grilla.appendChild(vacio);
        return;
      }
      idx.forEach(function (i) {
        var b = boton('pos-prod');
        b.setAttribute('data-i', i);
        b.appendChild(nuevo('strong', null, prods[i][0]));
        var sub = prods[i][4] ? pesos(prods[i][2]) + ' el kg' : (prods[i][1] ? prods[i][1] + ' · ' : '') + pesos(prods[i][2]);
        b.appendChild(nuevo('small', null, sub));
        var n = cuantos(i);
        if (n) { b.classList.add('lleva'); b.appendChild(nuevo('span', 'pos-globo', String(n))); }
        grilla.appendChild(b);
      });
    }

    function pintarTicket() {
      ticket.textContent = '';
      if (lineas.length === 0) { ticket.appendChild(nuevo('p', 'demo-msj', 'Todavía no agregaste productos.')); }
      lineas.forEach(function (l, k) {
        var fila = nuevo('div', 'pos-linea' + (k === abierta ? ' abierta' : ''));
        fila.setAttribute('data-k', k);
        var cab = nuevo('div', 'pos-linea-cab');
        var txt = nuevo('span', null, nombre(l));
        txt.appendChild(nuevo('small', null, ''));
        cab.appendChild(txt);
        cab.appendChild(nuevo('b', null, ''));
        fila.appendChild(cab);
        if (k === abierta) {
          var ctl = nuevo('div', 'pos-ctl');
          if (porMonto(l)) {
            var lab = nuevo('label', 'pos-monto', '$ ');
            var inp = nuevo('input');
            inp.type = 'text'; inp.inputMode = 'numeric'; inp.maxLength = 6; inp.placeholder = 'Monto';
            inp.setAttribute('aria-label', 'Monto de ' + nombre(l));
            if (l.monto) { inp.value = l.monto; }
            inp.setAttribute('data-k', k);
            lab.appendChild(inp);
            ctl.appendChild(lab);
          } else {
            var menos = boton('pos-mas', '−'); menos.setAttribute('data-d', -1); menos.setAttribute('aria-label', 'Uno menos');
            var mas = boton('pos-mas', '+'); mas.setAttribute('data-d', 1); mas.setAttribute('aria-label', 'Uno más');
            ctl.appendChild(menos); ctl.appendChild(nuevo('span', 'pos-cant', String(l.cant))); ctl.appendChild(mas);
          }
          ctl.appendChild(boton('pos-quitar', 'Quitar'));
          fila.appendChild(ctl);
        }
        ticket.appendChild(fila);
      });
      return numeros();
    }

    // Lo que dice cada línea: «2 × $ 46», «Por $ · ≈ 189 gr · $ 530 el kg» o «Falta el monto»
    function detalle(l) {
      if (!porMonto(l)) { return l.cant + ' × ' + pesos(prods[l.i][2]); }
      if (!l.monto) { return 'Falta el monto'; }
      if (l.i < 0) { return 'Por $'; }
      var gr = l.monto / prods[l.i][2] * 1000;
      return 'Por $ · ≈ ' + (gr >= 1000 ? (Math.round(gr / 100) / 10).toString().replace('.', ',') + ' kg' : Math.round(gr) + ' gr') + ' · ' + pesos(prods[l.i][2]) + ' el kg';
    }
    // Números de las líneas, total y botón Cobrar (sin rehacer el ticket)
    function numeros() {
      var total = 0, falta = false;
      ticket.querySelectorAll('.pos-linea').forEach(function (fila) {
        var l = lineas[parseInt(fila.getAttribute('data-k'), 10)];
        var sm = fila.querySelector('.pos-linea-cab small');
        sm.textContent = detalle(l);
        sm.classList.toggle('falta', porMonto(l) && !l.monto);
        fila.querySelector('.pos-linea-cab b').textContent = pesos(subtotal(l));
        if (porMonto(l) && !l.monto) { falta = true; }
        total += subtotal(l);
      });
      totalPos.textContent = pesos(total);
      cobrarPos.textContent = lineas.length ? 'Cobrar ' + pesos(total) : 'Cobrar';
      cobrarPos.disabled = lineas.length === 0 || falta;
      return total;
    }

    function todo(enfocar) {
      pintarGrilla();
      pintarTicket();
      if (enfocar) {
        var inp = ticket.querySelector('.pos-monto input');
        if (inp) { inp.focus({ preventScroll: true }); }
      }
      // Si la línea abierta no se ve entera, el ticket baja lo justo
      var ab = ticket.querySelector('.abierta');
      if (ab) {
        var arriba = ab.offsetTop - ticket.offsetTop, abajo = arriba + ab.offsetHeight;
        if (abajo > ticket.scrollTop + ticket.clientHeight) { ticket.scrollTop = abajo - ticket.clientHeight + 4; }
        else if (arriba < ticket.scrollTop) { ticket.scrollTop = arriba - 4; }
      }
    }
    function avisarPos(t) {
      avisoPos.textContent = t;
      clearTimeout(relojPos);
      if (t) { relojPos = setTimeout(function () { avisoPos.textContent = ''; }, 5000); }
    }
    function agregar(i) {
      var k = -1;
      lineas.forEach(function (l, n) { if (l.i === i) { k = n; } });
      if (k < 0) { lineas.push({ i: i, cant: 1, monto: 0 }); k = lineas.length - 1; }
      else if (!porMonto(lineas[k])) { lineas[k].cant += 1; }
      // Lo que va por $ se abre solo, con el cursor en el monto
      abierta = porMonto(lineas[k]) ? k : -1;
      avisarPos('');
      todo(abierta === k);
    }
    function varios(que) {
      lineas.push({ i: -1, cant: 1, monto: 0, que: que || '' });
      abierta = lineas.length - 1;
      avisarPos('');
      todo(true);
    }

    chipsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.pos-chip');
      if (!b) { return; }
      cat = b.getAttribute('data-c');
      registrando = false;
      pintarChips();
      pintarGrilla();
    });
    posQ.addEventListener('input', function () { registrando = false; pintarGrilla(); });
    grilla.addEventListener('click', function (e) {
      var b = e.target.closest('.pos-prod');
      if (b) { agregar(parseInt(b.getAttribute('data-i'), 10)); return; }
      if (e.target.closest('.pos-registralo')) { registrando = true; pintarGrilla(); return; }
      if (e.target.closest('.pos-como-varios')) { var que = posQ.value.trim().slice(0, 40); posQ.value = ''; varios(que); return; }
      if (e.target.closest('.pos-reg-no')) { registrando = false; pintarGrilla(); }
    });
    grilla.addEventListener('input', function (e) {
      var f = e.target.form;
      if (!f) { return; }
      if (e.target.name === 'pre') { e.target.value = e.target.value.replace(/\D/g, ''); }
      // La categoría se elige sola mientras se escribe el nombre, hasta que alguien la cambia a mano
      if (e.target.name === 'nom' && !f.elements.cat.dataset.mano) { f.elements.cat.value = sugerir(e.target.value); }
    });
    grilla.addEventListener('change', function (e) { if (e.target.name === 'cat') { e.target.dataset.mano = '1'; } });
    grilla.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, nom = f.elements.nom.value.trim(), pre = parseInt(f.elements.pre.value, 10) || 0;
      if (!/[a-záéíóúñü]/i.test(nom)) { f.elements.nom.focus(); return; }
      if (!pre) { f.elements.pre.focus(); return; }
      nom = nom.charAt(0).toUpperCase() + nom.slice(1);
      prods.push([nom, '', pre, f.elements.cat.value]);
      registrando = false;
      posQ.value = '';
      agregar(prods.length - 1);
      avisarPos('✅ ' + nom + ' registrado en ' + f.elements.cat.value + '.');
    });
    raiz.querySelector('.pos-varios').addEventListener('click', function () { varios(''); });
    ticket.addEventListener('click', function (e) {
      var fila = e.target.closest('.pos-linea');
      if (!fila) { return; }
      var k = parseInt(fila.getAttribute('data-k'), 10);
      if (e.target.closest('.pos-quitar')) { lineas.splice(k, 1); abierta = -1; todo(); return; }
      var mas = e.target.closest('.pos-mas');
      if (mas) {
        lineas[k].cant += parseInt(mas.getAttribute('data-d'), 10);
        if (lineas[k].cant < 1) { lineas.splice(k, 1); abierta = -1; }
        todo(); return;
      }
      if (e.target.closest('.pos-ctl')) { return; }
      abierta = abierta === k ? -1 : k;
      todo(abierta === k);
    });
    ticket.addEventListener('input', function (e) {
      var inp = e.target.closest('.pos-monto input');
      if (!inp) { return; }
      inp.value = inp.value.replace(/\D/g, '');
      lineas[parseInt(inp.getAttribute('data-k'), 10)].monto = parseInt(inp.value, 10) || 0;
      numeros();
    });
    ticket.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.closest('.pos-monto input')) { abierta = -1; todo(); }
    });
    cobrarPos.addEventListener('click', function () {
      var total = numeros();
      if (cobrarPos.disabled) { return; }
      lineas = []; abierta = -1; cat = CATS[0]; posQ.value = ''; registrando = false;
      pintarChips(); todo();
      avisarPos('✅ Venta guardada: ' + pesos(total) + ' en caja.');
    });
    raiz.querySelector('.pos-cancelar').addEventListener('click', function () {
      lineas = []; abierta = -1; avisarPos(''); todo();
    });

    pintarChips();
    todo();
  }
  document.querySelectorAll('.pos-cel').forEach(initPos);

  /* ---------- Informes de ejemplo (datos ficticios) ---------- */

  var graf = document.getElementById('inf-graf');
  if (graf) {
    var NS = 'http://www.w3.org/2000/svg';
    var AZUL = '#3B82F6', VERDE = '#10B981', SUAVE = '#A1A1AA', LINEA = '#34343B';
    var horas = ['9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'];
    var dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    var cajaSem = [48200, 51900, 47300, 55800, 63400, 71200, 38600];
    var debSem = [14100, 15300, 13200, 16800, 19900, 22400, 9800];
    var factor = [.96, 1.04, .98, 1.07, .93, 1.02, 1.05, .97, 1.01, .95, 1.06, .99, 1.03, 1];
    var cajaMes = [], debMes = [], diasMes = [];
    factor.forEach(function (f, d) {
      cajaMes.push(Math.round(cajaSem[d % 7] * f / 100) * 100);
      debMes.push(Math.round(debSem[d % 7] * f / 100) * 100);
      diasMes.push(String(d + 1));
    });
    var productos = ['Refresco · 2,25 lt', 'Pan flauta · unidad', 'Leche · 1 lt', 'Varios', 'Yerba · 1 kg', 'Queso colonia · kg'];
    var P = {
      hoy: { etq: horas, caja: [2900, 4800, 6200, 5100, 3300, 2600, 2400, 2900, 4200, 6100, 7600, 5300], deb: [800, 1500, 1900, 1400, 900, 700, 600, 800, 1300, 1900, 2400, 1500], prom: 718,
        mov: [6, 10, 12, 10, 7, 5, 5, 6, 9, 12, 14, 9], prod: [5600, 4100, 3200, 2700, 2300, 1900] },
      sem: { etq: dias, caja: cajaSem, deb: debSem, prom: 741,
        mov: [41, 68, 83, 70, 46, 37, 34, 42, 61, 84, 97, 66], prod: [38900, 27400, 22100, 18300, 15800, 13200] },
      mes: { etq: diasMes, caja: cajaMes, deb: debMes, prom: 733,
        mov: [82, 139, 170, 143, 95, 75, 70, 86, 124, 171, 198, 134], prod: [77100, 55300, 44800, 36900, 31600, 26800] }
    };
    var TXT = {
      caja: ['Caja y débito', 'Cuánta plata entró cada día: lo que se cobró en las ventas y los cobros de deudas.'],
      horas: ['Horas pico', 'A qué hora hay más movimiento: ventas y cobros de deudas, sumando todo el período.'],
      prod: ['Productos más vendidos', 'Los productos que más plata dejaron en el período.']
    };
    var estado = { p: 'sem', g: 'caja' };
    var W = 260, H = 158;

    function miles(n) { return '$ ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
    function corto(n) { return n >= 1000 ? '$ ' + (Math.round(n / 100) / 10).toString().replace('.', ',') + ' mil' : '$ ' + n; }
    // Tope redondo para la grilla: dos renglones con números fáciles de leer
    function tope(v) {
      var mitad = v / 2, p = Math.pow(10, Math.floor(Math.log(mitad) / Math.LN10)), r = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
      for (var k = 0; k < r.length; k++) { if (r[k] * p >= mitad) { return r[k] * p * 2; } }
      return mitad * 2;
    }
    function suma(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
    function maxI(a) { var m = 0; a.forEach(function (v, i) { if (v > a[m]) { m = i; } }); return m; }
    function el(tag, at, padre) {
      var e = document.createElementNS(NS, tag);
      Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); });
      if (padre) { padre.appendChild(e); }
      return e;
    }
    function texto(t, at, padre) { var e = el('text', at, padre); e.textContent = t; return e; }
    function etiqueta(svg, x, y, t) {
      var g = el('g', { 'class': 'anim-marca' }, svg);
      var ancho = t.length * 5.4 + 14;
      var gx = Math.max(0, Math.min(W - ancho, x - ancho / 2));
      el('rect', { x: gx, y: y - 22, width: ancho, height: 17, rx: 5, fill: '#F4F4F5' }, g);
      texto(t, { x: gx + ancho / 2, y: y - 10.5, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: '#18181B' }, g);
    }
    // Ejes: renglones de fondo con montos a la izquierda
    function ejes(svg, max, izq, abajo, fmt) {
      for (var k = 0; k <= 2; k++) {
        var v = max * k / 2, y = abajo - (abajo - 18) * k / 2;
        el('line', { x1: izq, x2: W, y1: y, y2: y, stroke: LINEA, 'stroke-width': 1 }, svg);
        texto(fmt(v), { x: izq - 5, y: y + 3, 'text-anchor': 'end', 'font-size': 8.5, fill: SUAVE }, svg);
      }
    }
    function abajoEtq(svg, etq, xs, abajo) {
      var paso = etq.length > 7 ? Math.ceil(etq.length / 7) : 1;
      etq.forEach(function (t, i) {
        if (i % paso === 0) { texto(t, { x: xs(i), y: abajo + 13, 'text-anchor': 'middle', 'font-size': 8.5, fill: SUAVE }, svg); }
      });
    }
    function curva(pts) {
      var d = 'M' + pts[0][0] + ' ' + pts[0][1];
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], cx = (a[0] + b[0]) / 2;
        d += ' C' + cx + ' ' + a[1] + ' ' + cx + ' ' + b[1] + ' ' + b[0] + ' ' + b[1];
      }
      return d;
    }

    function lineas(svg, d) {
      var izq = 34, abajo = H - 18, n = d.etq.length;
      var max = tope(Math.max.apply(null, d.caja) * 1.12);
      ejes(svg, max, izq, abajo, corto);
      var xs = function (i) { return izq + 6 + (W - izq - 12) * i / (n - 1); };
      var ys = function (v) { return abajo - (abajo - 18) * v / max; };
      var defs = el('defs', {}, svg);
      var gr = el('linearGradient', { id: 'inf-deg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': AZUL, 'stop-opacity': .38 }, gr);
      el('stop', { offset: 1, 'stop-color': AZUL, 'stop-opacity': 0 }, gr);
      var pc = d.caja.map(function (v, i) { return [xs(i), ys(v)]; });
      var pd = d.deb.map(function (v, i) { return [xs(i), ys(v)]; });
      el('path', { d: curva(pc) + ' L' + xs(n - 1) + ' ' + abajo + ' L' + xs(0) + ' ' + abajo + ' Z', fill: 'url(#inf-deg)', 'class': 'anim-area' }, svg);
      el('path', { d: curva(pd), fill: 'none', stroke: VERDE, 'stroke-width': 2, pathLength: 1, 'class': 'anim-linea' }, svg);
      el('path', { d: curva(pc), fill: 'none', stroke: AZUL, 'stroke-width': 2.4, pathLength: 1, 'class': 'anim-linea' }, svg);
      abajoEtq(svg, d.etq, xs, abajo);
      var tot = d.caja.map(function (v, i) { return v + d.deb[i]; });
      var m = maxI(tot);
      var g = el('g', { 'class': 'anim-marca' }, svg);
      el('line', { x1: xs(m), x2: xs(m), y1: ys(d.caja[m]), y2: abajo, stroke: SUAVE, 'stroke-dasharray': '3 3' }, g);
      el('circle', { cx: xs(m), cy: ys(d.caja[m]), r: 4, fill: AZUL, stroke: '#F4F4F5', 'stroke-width': 1.5 }, g);
      el('circle', { cx: xs(m), cy: ys(d.deb[m]), r: 3.5, fill: VERDE, stroke: '#F4F4F5', 'stroke-width': 1.5 }, g);
      etiqueta(svg, xs(m), ys(d.caja[m]) - 4, 'Mejor día: ' + miles(tot[m]) + ' en total');
      return m;
    }

    function barras(svg, d, valores, apilar, rotulo) {
      var izq = 26, abajo = H - 18, n = valores.length;
      var tot = valores.map(function (v, i) { return v + (apilar ? apilar[i] : 0); });
      var maxV = tope(Math.max.apply(null, tot) * 1.15);
      var fmt = apilar ? function (v) { return corto(Math.round(v / 1000) * 1000).replace('$ ', ''); } : function (v) { return String(Math.round(v)); };
      ejes(svg, maxV, izq, abajo, fmt);
      var ancho = (W - izq - 4) / n, m = maxI(tot);
      var xs = function (i) { return izq + 2 + ancho * i + ancho / 2; };
      var ys = function (v) { return (abajo - 18) * v / maxV; };
      valores.forEach(function (v, i) {
        var g = el('g', { 'class': 'anim-barra', style: '--i:' + i }, svg);
        var x = xs(i) - ancho * .32, w = ancho * .64, h1 = ys(v);
        var opa = apilar || i === m ? 1 : .38;
        el('rect', { x: x, y: abajo - h1, width: w, height: h1, rx: 2, fill: AZUL, 'fill-opacity': opa }, g);
        if (apilar) { var h2 = ys(apilar[i]); el('rect', { x: x, y: abajo - h1 - h2 - 1, width: w, height: h2, rx: 2, fill: VERDE }, g); }
      });
      abajoEtq(svg, d.etq, xs, abajo);
      etiqueta(svg, xs(m), abajo - ys(tot[m]) - 3, rotulo(tot[m]));
      return m;
    }

    function horizontales(svg, d) {
      var izq = 104, max = d.prod[0], alto = H / d.prod.length;
      d.prod.forEach(function (v, i) {
        var y = alto * i + alto / 2, w = (W - izq - 52) * v / max;
        texto(productos[i].length > 19 ? productos[i].slice(0, 18) + '…' : productos[i], { x: izq - 6, y: y + 3, 'text-anchor': 'end', 'font-size': 8.6, fill: '#E4E4E7' }, svg);
        var g = el('g', { 'class': 'anim-hbarra', style: '--i:' + i }, svg);
        el('rect', { x: izq, y: y - 7, width: w, height: 14, rx: 3, fill: AZUL, 'fill-opacity': i === 0 ? 1 : .55 }, g);
        texto(corto(v), { x: izq + w + 5, y: y + 3, 'font-size': 8.6, 'font-weight': 700, fill: '#F4F4F5', 'class': 'anim-marca' }, svg);
      });
    }

    function leyenda(dice, caja, deb) {
      var l = nuevo('span', 'inf-leyenda');
      [[AZUL, 'Caja ', caja], [VERDE, 'Débito ', deb]].forEach(function (x) {
        var s = nuevo('span'); var c = nuevo('i'); c.style.background = x[0];
        s.appendChild(c); s.appendChild(document.createTextNode(x[1])); s.appendChild(nuevo('b', null, miles(x[2])));
        l.appendChild(s);
      });
      dice.appendChild(l);
    }

    function pintarInforme() {
      var d = P[estado.p];
      var caja = suma(d.caja), deb = suma(d.deb);
      document.getElementById('inf-entro').textContent = miles(caja + deb);
      document.getElementById('inf-prom').textContent = miles(d.prom);
      document.getElementById('inf-tit').textContent = TXT[estado.g][0];
      document.getElementById('inf-sub').textContent = estado.g === 'caja' && estado.p === 'hoy' ? 'Cuánta plata entró cada hora: lo que se cobró en las ventas y los cobros de deudas.' : TXT[estado.g][1];
      graf.textContent = '';
      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': TXT[estado.g][0] + ' (ejemplo)' }, graf);
      var dice = document.getElementById('inf-dice');
      dice.textContent = '';
      var m;
      if (estado.g === 'caja') {
        if (estado.p === 'hoy') {
          m = barras(svg, d, d.caja, d.deb, function (v) { return 'Mejor hora: ' + miles(v); });
          leyenda(dice, caja, deb);
          dice.appendChild(document.createTextNode('La hora que más entró: de ' + horas[m] + ' a ' + (+horas[m] + 1) + ' h.'));
        } else {
          m = lineas(svg, d);
          leyenda(dice, caja, deb);
          var cual = estado.p === 'sem' ? d.etq[m] : 'el ' + d.etq[m];
          dice.appendChild(document.createTextNode('El día que más entró: ' + cual + ' (' + miles(d.caja[m] + d.deb[m]) + ').'));
        }
      } else if (estado.g === 'horas') {
        var hd = { etq: horas.map(function (h) { return h + ' h'; }) };
        m = barras(svg, hd, d.mov, null, function (v) { return 'Hora pico: ' + v + ' movimientos'; });
        dice.appendChild(document.createTextNode('La hora con más movimiento: de ' + horas[m] + ' a ' + (+horas[m] + 1) + ' h (' + d.mov[m] + ' movimientos).'));
      } else {
        horizontales(svg, d);
        dice.appendChild(document.createTextNode('El que más plata dejó: '));
        dice.appendChild(nuevo('b', null, productos[0]));
        dice.appendChild(document.createTextNode(' (' + miles(d.prod[0]) + ').'));
      }
    }

    function elegir(grupo, clave, btn) {
      grupo.querySelectorAll('.inf-chip').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      estado[clave] = btn.getAttribute('data-' + clave);
      pintarInforme();
    }
    document.querySelectorAll('.inf-cel .inf-chips').forEach(function (grupo) {
      grupo.addEventListener('click', function (e) {
        var b = e.target.closest('.inf-chip');
        if (!b) { return; }
        elegir(grupo, b.hasAttribute('data-p') ? 'p' : 'g', b);
      });
    });

    // El primer gráfico se dibuja (con su animación) cuando la maqueta entra en pantalla
    if ('IntersectionObserver' in window) {
      var obsInf = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { pintarInforme(); obsInf.disconnect(); }
      }, { threshold: 0.3 });
      obsInf.observe(graf);
    } else {
      pintarInforme();
    }
  }

  /* ---------- Clientes de ejemplo (datos ficticios): agregar deuda y cobrar ---------- */

  var cliLista = document.getElementById('cli-lista');
  if (cliLista) {
    var clientes = [['Arasy Tanaka', 860], ['Familia Estuardo', 2350], ['Osam', 420], ['Walabi Rodríguez', 0]];
    var hoja = document.getElementById('cli-hoja');
    var hojaTit = document.getElementById('cli-hoja-tit');
    var cliSaldo = document.getElementById('cli-saldo');
    var cliMonto = document.getElementById('cli-monto');
    var cliPasa = document.getElementById('cli-pasa');
    var cliOk = document.getElementById('cli-ok');
    var cliAviso = document.getElementById('cli-aviso');
    var cliCambiar = document.getElementById('cli-cambiar');
    var elegido = -1, modo = 'deuda', relojCli = null;

    function saldo(n) { return n > 0 ? 'Debe ' + pesos(n) : 'Al día'; }
    function pintarClientes() {
      cliLista.textContent = '';
      clientes.forEach(function (c, i) {
        var li = nuevo('li');
        var b = nuevo('button');
        b.type = 'button';
        b.setAttribute('data-i', i);
        b.appendChild(nuevo('span', null, c[0]));
        b.appendChild(nuevo('small', c[1] > 0 ? 'debe' : 'al-dia', saldo(c[1])));
        li.appendChild(b);
        cliLista.appendChild(li);
      });
    }
    // «Su deuda pasa a» y el botón, mientras se escribe el monto. Nunca puede quedar saldo a favor.
    function revisar() {
      cliMonto.value = cliMonto.value.replace(/\D/g, '');
      var m = parseInt(cliMonto.value, 10) || 0, debe = clientes[elegido][1];
      var pasa = modo === 'deuda' ? debe + m : debe - m;
      cliPasa.textContent = !m ? '—' : pasa < 0 ? 'Máximo ' + pesos(debe) : pasa === 0 ? 'Al día' : pesos(pasa);
      cliOk.disabled = !m || pasa < 0;
    }
    // Agregar deuda va primero; si el cliente debe, «Cobrarle ›» pasa a cobrar
    function pintarHoja() {
      var c = clientes[elegido];
      hojaTit.textContent = (modo === 'deuda' ? 'Agregar deuda a ' : 'Cobrarle a ') + c[0];
      cliSaldo.textContent = c[1] > 0 ? pesos(c[1]) : 'Al día';
      cliMonto.setAttribute('aria-label', modo === 'deuda' ? 'Monto de la deuda' : 'Monto que paga');
      cliOk.textContent = modo === 'deuda' ? 'Agregar' : 'Cobrar';
      cliCambiar.textContent = modo === 'deuda' ? 'Cobrarle ›' : '‹ Agregar deuda';
      cliCambiar.parentNode.hidden = c[1] === 0;
      cliMonto.value = '';
      revisar();
      cliMonto.focus({ preventScroll: true });
    }
    function abrir(i) {
      elegido = i;
      modo = 'deuda';
      hoja.hidden = false;
      pintarHoja();
    }
    function cerrar() { hoja.hidden = true; elegido = -1; }
    function avisarCli(t) {
      cliAviso.textContent = t;
      clearTimeout(relojCli);
      relojCli = setTimeout(function () { cliAviso.textContent = ''; }, 10000);
    }

    cliLista.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) { abrir(parseInt(b.getAttribute('data-i'), 10)); }
    });
    cliMonto.addEventListener('input', revisar);
    cliCambiar.addEventListener('click', function () { modo = modo === 'deuda' ? 'cobro' : 'deuda'; pintarHoja(); });
    cliMonto.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !cliOk.disabled) { cliOk.click(); } });
    hoja.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrar(); } });
    document.getElementById('cli-no').addEventListener('click', cerrar);
    cliOk.addEventListener('click', function () {
      var c = clientes[elegido];
      var m = parseInt(cliMonto.value, 10) || 0;
      c[1] += modo === 'deuda' ? m : -m;
      cerrar();
      pintarClientes();
      avisarCli(c[1] > 0 ? 'Ahora debe ' + pesos(c[1]) + '.' : c[0] + ' quedó al día.');
    });
    pintarClientes();
  }
})();
