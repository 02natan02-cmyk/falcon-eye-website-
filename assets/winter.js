/* Winter 2026 – dezenter Schneefall und ein kleiner Schneemann, der unten links vom Rand ins Bild schaut.
   EIN/AUS: Schalter AN (true/false) direkt hier drunter. Ohne Zutun läuft alles nur von START bis ENDE (Ortszeit),
   danach tut diese Datei nichts mehr. Zum Testen: ?winter=1 erzwingt, ?winter=0 schaltet aus.
   Regeln: Der Schneemann taucht ab, sobald unter ihm Text, Fotos oder Knöpfe liegen – er verdeckt nie Inhalt.
   Schnee fängt keine Klicks ab und liegt unter Kopfleiste, Menü und Knopfleiste. „Bewegung reduzieren“ = kein Schneefall.
   Bild: media/winter/schneemann.webp (über ChatGPT erzeugt, 10.12.2026). */
(function () {
  'use strict';
  var AN = true;
  var START = new Date(2026, 11, 1), ENDE = new Date(2027, 0, 7); // 01.12.2026 bis einschließlich 06.01.2027

  var D = document, W = window, H = D.documentElement;
  var q = null;
  try { q = new URLSearchParams(location.search).get('winter'); } catch (e) { }
  var jetzt = new Date();
  var aktiv = AN && jetzt >= START && jetzt < ENDE;
  if (q === '0') aktiv = false; else if (q === '1') aktiv = true;
  if (!aktiv) return;

  var src = (D.currentScript && D.currentScript.src) || location.href;
  var BILD = new URL('../media/winter/schneemann.webp?v=1', src).href;
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ss = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
  };
  H.classList.add('wi-an');

  /* ---------------- Schneefall ---------------- */
  function schnee() {
    if (reduce) return;
    var cv = D.createElement('canvas');
    cv.className = 'wi-cv';
    cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    D.body.appendChild(cv);
    var dpr = 1, w = 0, h = 0, flocken = [], punkt, kristall, raf = 0, lt = 0, lastY = W.scrollY || 0, an = false;

    function bauePunkt() { // weiche Flocke, einmal vorgezeichnet
      var R = 8, s = Math.ceil(R * 2 * dpr) + 2, c = D.createElement('canvas'), g = c.getContext('2d');
      c.width = c.height = s; g.translate(s / 2, s / 2); g.scale(dpr, dpr);
      var gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(244,250,255,.9)'); gr.addColorStop(1, 'rgba(230,242,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 6.2832); g.fill();
      return c;
    }
    function baueKristall() { // sechsarmiger Eiskristall, nur für die großen Flocken am Rand
      var R = 18, s = Math.ceil((R * 2 + 8) * dpr), c = D.createElement('canvas'), g = c.getContext('2d');
      c.width = c.height = s; g.translate(s / 2, s / 2); g.scale(dpr, dpr);
      g.strokeStyle = 'rgba(255,255,255,.96)'; g.lineCap = 'round'; g.lineWidth = 1.6;
      g.shadowColor = 'rgba(190,225,255,.9)'; g.shadowBlur = 5;
      for (var k = 0; k < 6; k++) {
        g.save(); g.rotate(k * Math.PI / 3); g.beginPath();
        g.moveTo(0, 0); g.lineTo(0, -R);
        g.moveTo(0, -R * .58); g.lineTo(-R * .26, -R * .8); g.moveTo(0, -R * .58); g.lineTo(R * .26, -R * .8);
        g.moveTo(0, -R * .3); g.lineTo(-R * .17, -R * .45); g.moveTo(0, -R * .3); g.lineTo(R * .17, -R * .45);
        g.stroke(); g.restore();
      }
      g.shadowBlur = 0; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 1.9, 0, 6.2832); g.fill();
      return c;
    }
    function neu(f, oben) {
      f.z = Math.pow(Math.random(), 1.5);            // Tiefe: viele kleine, wenige nahe Flocken
      f.x = Math.random() * w;
      f.y = oben ? -20 - Math.random() * 60 : Math.random() * h;
      var rand = f.x < w * .15 || f.x > w * .85;      // große Kristalle nur am Rand, nie über dem Lesebereich
      f.k = rand && f.z > .55 && Math.random() < .55;
      f.r = f.k ? (w < 700 ? 4 : 5) + Math.random() * (w < 700 ? 2.5 : 3.5) : .8 + f.z * 2.3;
      f.a = f.k ? .55 + Math.random() * .25 : .22 + f.z * .5;
      f.vy = 13 + f.z * 36 + (f.k ? 6 : 0);
      f.sw = 6 + f.z * 20; f.fr = .35 + Math.random() * .5; f.ph = Math.random() * 6.28;
      f.rot = Math.random() * 6.28; f.vr = (Math.random() - .5) * .6;
      f.ox = f.x;
      return f;
    }
    function groesse() {
      var nd = Math.min(W.devicePixelRatio || 1, 2);
      var nw = innerWidth, nh = innerHeight;
      if (nd !== dpr || !punkt) { dpr = nd; punkt = bauePunkt(); kristall = baueKristall(); }
      if (w && nw) flocken.forEach(function (f) { f.x *= nw / w; f.ox *= nw / w; f.y *= nh / h; });
      w = nw; h = nh;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      var n = Math.round(Math.max(16, Math.min(46, w * h / 34000)));
      while (flocken.length < n) flocken.push(neu({}, false));
      flocken.length = n;
    }
    function bild(t) {
      raf = 0;
      if (D.hidden) return;
      var dt = lt ? Math.min(.05, (t - lt) / 1000) : .016; lt = t;
      var sy = W.scrollY || 0, dy = sy - lastY; lastY = sy;
      if (Math.abs(dy) > 400) dy = 0;                  // Sprünge (Anker, neu laden) nicht mitnehmen
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flocken.length; i++) {
        var f = flocken[i];
        f.ph += f.fr * dt;
        f.y += f.vy * dt - dy * (.08 + f.z * .32);     // beim Scrollen leicht mitziehen: Tiefe
        f.ox += Math.sin(f.ph * .37) * 4 * dt;          // sanfter Wind
        f.x = f.ox + Math.sin(f.ph) * f.sw;
        if (f.y > h + 24) neu(f, true);
        else if (f.y < -90) { f.y = h + 20; }
        if (f.ox < -30) f.ox += w + 60; else if (f.ox > w + 30) f.ox -= w + 60;
        ctx.globalAlpha = f.a;
        if (f.k) {
          f.rot += f.vr * dt;
          var s = f.r * 2;
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
          ctx.drawImage(kristall, -s * 1.22, -s * 1.22, s * 2.44, s * 2.44);
          ctx.restore();
        } else {
          var d = f.r * 2.4;
          ctx.drawImage(punkt, f.x - d / 2, f.y - d / 2, d, d);
        }
      }
      ctx.globalAlpha = 1;
      if (!an) { an = true; cv.classList.add('is-on'); }
      raf = requestAnimationFrame(bild);
    }
    function start() { if (!raf && !D.hidden) { lt = 0; lastY = W.scrollY || 0; raf = requestAnimationFrame(bild); } }
    groesse();
    var rt;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(groesse, 150); }, { passive: true });
    D.addEventListener('visibilitychange', function () { if (D.hidden) { cancelAnimationFrame(raf); raf = 0; } else start(); });
    start();
  }

  /* ---------------- Schneemann ---------------- */
  function gruss() {
    var d = new Date();
    if (d >= new Date(2027, 0, 1)) return 'Frohes neues Jahr!';
    if (d >= new Date(2026, 11, 27)) return 'Guten Rutsch!';
    if (d >= new Date(2026, 11, 24)) return 'Frohe Weihnachten!';
    return 'Frohe Festtage!';
  }
  var SPRUECHE = [gruss, function () { return 'Schöne Feiertage!'; }, function () { return 'Wir fliegen auch im Winter.'; }];

  function schneemann() {
    var b = D.createElement('button');
    b.type = 'button';
    b.className = 'wi-sm';
    b.setAttribute('aria-label', 'Schneemann von Falcon Eye: ' + gruss());
    b.innerHTML = '<img alt="" width="360" height="540" decoding="async"><span class="wi-bub" aria-hidden="true"></span>';
    var img = b.querySelector('img'), bub = b.querySelector('.wi-bub');
    img.onerror = function () { b.remove(); };
    img.src = BILD;
    D.body.appendChild(b);

    var INTER = 'a,button:not(.wi-sm),input,select,textarea,label,summary,[role="button"],[role="link"],[contenteditable="true"],iframe';
    var flaeche = innerWidth * innerHeight;

    function textBei(x, y) {
      var r = null;
      try {
        if (D.caretRangeFromPoint) r = D.caretRangeFromPoint(x, y);
        else if (D.caretPositionFromPoint) { var p = D.caretPositionFromPoint(x, y); if (p) { r = D.createRange(); r.setStart(p.offsetNode, p.offset); } }
      } catch (e) { return false; }
      if (!r || !r.startContainer || r.startContainer.nodeType !== 3) return false;
      var n = r.startContainer, len = n.data.length;
      if (!len || !/\S/.test(n.data)) return false;
      var s = Math.max(0, Math.min(r.startOffset, len - 1)), rr = D.createRange();
      rr.setStart(n, s); rr.setEnd(n, Math.min(len, s + 1));
      var k = rr.getBoundingClientRect();
      return k.width > 0 && x >= k.left - 8 && x <= k.right + 8 && y >= k.top - 6 && y <= k.bottom + 6;
    }
    function kasten(el) { // Karte, Feld, Leiste? (eigener Hintergrund/Rahmen und nicht seitenbreit) = Inhalt
      for (var n = el, k = 0; n && n !== D.body && k < 6; n = n.parentElement, k++) {
        var r = n.getBoundingClientRect();
        if (r.width >= innerWidth * .85) return false;
        var cs = getComputedStyle(n);
        if (cs.position === 'fixed' && n.closest('.wi-sm')) return false;
        var bg = cs.backgroundColor, rand = parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderTopWidth);
        if ((bg && bg !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(bg)) || rand > 0 || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none') return true;
      }
      return false;
    }
    function frei(L, T, R, U, nx, ny) { // ist das Rechteck frei von Text, Bildern, Knöpfen und Karten?
      var alt = b.style.visibility;
      b.style.visibility = 'hidden';
      var hit = false;
      for (var i = 0; i < nx && !hit; i++) for (var j = 0; j < ny && !hit; j++) {
        var x = L + (i + .5) / nx * (R - L), y = T + (j + .5) / ny * (U - T);
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        var el = D.elementFromPoint(x, y);
        if (!el || el === H || el === D.body) continue;
        if (el.closest(INTER)) { hit = true; break; }
        var m = el.closest('img,picture,video,canvas,svg,figure');
        if (m) {
          var k = m.getBoundingClientRect();
          if (k.width * k.height < flaeche * .45) { hit = true; break; } // kleines Bild = Inhalt, großes = Hintergrund
        }
        if (kasten(el) || textBei(x, y)) hit = true;
      }
      b.style.visibility = alt;
      return !hit;
    }
    function belegt() { // Platz des Schneemanns (plus Sicherheitsrand) belegt?
      var bw = b.offsetWidth, bh = b.offsetHeight;
      return !frei(0, innerHeight - bh * .86 - 10, bw + 8, innerHeight - 1, 6, 16);
    }
    function blaseFrei() { // Platz für die Sprechblase rechts neben dem Kopf
      var bw = b.offsetWidth, bh = b.offsetHeight, bbw = Math.max(bub.offsetWidth, 120), bbh = Math.max(bub.offsetHeight, 30);
      var L = bw - 20, U = innerHeight - bh * .84 * .68 + 4;
      return frei(L, U - bbh - 8, L + bbw + 10, U, 6, 3);
    }

    var gesehen = ss.get('wi-gruss') === '1', laeuft = 0;
    function sprich(t, ms) {
      bub.textContent = t;
      if (!blaseFrei()) { b.classList.remove('is-talk'); return; } // Blase nur, wo sie nichts verdeckt
      b.classList.add('is-talk');
      clearTimeout(laeuft);
      laeuft = setTimeout(function () { b.classList.remove('is-talk'); }, ms || 3200);
    }
    function winke() {
      if (reduce) return;
      b.classList.remove('is-wave'); void b.offsetWidth; b.classList.add('is-wave');
    }
    b.addEventListener('animationend', function (e) { if (e.animationName === 'wi-wave') b.classList.remove('is-wave'); });

    function pruefe() {
      if (!b.classList.contains('is-in') || D.activeElement === b) return;
      var weg = belegt();
      b.classList.toggle('is-away', weg);
      if (b.classList.contains('is-talk') && (weg || !blaseFrei())) b.classList.remove('is-talk');
      if (!weg && !gesehen) {                          // Selbst-Impuls: einmal pro Besuch winken und grüßen
        gesehen = true; ss.set('wi-gruss', '1');
        setTimeout(function () { if (!b.classList.contains('is-away')) { winke(); sprich(gruss(), 3600); } }, 700);
      }
    }
    var st = 0, letzte = 0;
    function bald() {
      var t = Date.now();
      if (t - letzte > 260) { letzte = t; pruefe(); }
      clearTimeout(st); st = setTimeout(pruefe, 160);
    }
    setTimeout(function () {
      flaeche = innerWidth * innerHeight;
      if (belegt()) b.classList.add('is-away');
      b.classList.add('is-in');
      pruefe();
      addEventListener('scroll', bald, { passive: true });
      addEventListener('resize', function () { flaeche = innerWidth * innerHeight; bald(); }, { passive: true });
      setInterval(function () { if (!D.hidden) pruefe(); }, 1500);
    }, 2400);

    var nr = 0;
    b.addEventListener('click', function () {
      winke();
      sprich(SPRUECHE[nr++ % SPRUECHE.length](), 3000);
      if (reduce) return;
      var k = b.getBoundingClientRect(), puff = D.createElement('div'), html = '';
      puff.className = 'wi-puff';
      puff.style.left = (k.left + k.width * .5) + 'px'; puff.style.top = (k.top + k.height * .38) + 'px';
      for (var i = 0; i < 14; i++) {
        var a = -Math.PI / 2 + (Math.random() - .5) * 2.4, r = 30 + Math.random() * 60;
        html += '<i style="--s:' + (3 + Math.random() * 5).toFixed(1) + 'px;--dx:' + (Math.cos(a) * r).toFixed(0) + 'px;--dy:' + (Math.sin(a) * r).toFixed(0) + 'px;animation-delay:' + (Math.random() * .12).toFixed(2) + 's"></i>';
      }
      puff.innerHTML = html;
      D.body.appendChild(puff);
      setTimeout(function () { puff.remove(); }, 1300);
    });
    b.addEventListener('focus', function () { b.classList.remove('is-away'); });
    b.addEventListener('blur', bald);
  }

  function los() { schnee(); schneemann(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', los); else los();
})();
