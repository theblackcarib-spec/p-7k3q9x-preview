/* KAYO orb — the exact nebula engine from the master build, packaged as a standalone
   renderer so any page can host a living member of the same orb family.
   window.KayoOrb(canvas, {bright, gem:[r,g,b]|null, lite}) ; .setGemHex(hex|null) ; .setBright(n) ; .setTremor(n)
   Ported verbatim from Dashboarding.dc.html nebula()/fibers/stars so hero + mini orbs are one being at many scales. */
(function () {
  var REDUCED = (typeof matchMedia !== 'undefined') && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BASE = [60, 206, 190];

  // soft gemstone RGB from a label colour — low saturation, light: the approved mini-orb palette treatment
  function softGem(hex) {
    try {
      var n = hex.replace('#', '');
      var r = parseInt(n.slice(0, 2), 16) / 255, g = parseInt(n.slice(2, 4), 16) / 255, b = parseInt(n.slice(4, 6), 16) / 255;
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      var h = 0, s = 0, l = (mx + mn) / 2;
      if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
      s = Math.min(0.36, s); l = Math.min(0.7, Math.max(0.54, l));
      var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, R, G, B, H = h / 60;
      if (H < 1) { R = c; G = x; B = 0; } else if (H < 2) { R = x; G = c; B = 0; } else if (H < 3) { R = 0; G = c; B = x; }
      else if (H < 4) { R = 0; G = x; B = c; } else if (H < 5) { R = x; G = 0; B = c; } else { R = c; G = 0; B = x; }
      return [Math.round((R + m) * 255), Math.round((G + m) * 255), Math.round((B + m) * 255)];
    } catch (e) { return [80, 180, 160]; }
  }

  function KayoOrb(canvas, opts) {
    opts = opts || {};
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.reduced = REDUCED; this.lite = !!opts.lite;
    this.dpr = Math.min(2, (window.devicePixelRatio || 1));
    this.t = Math.random() * 30;
    this.bright = opts.bright == null ? 1 : opts.bright; this.brightT = this.bright;
    this.gemCur = opts.gem ? opts.gem.slice() : null; this.gemT = opts.gem ? opts.gem.slice() : null;
    this.tremor = 0; this.tremorT = 0; this.active = true;
    this.stars = Array.from({ length: 90 }, function () { return { a: Math.random() * 7, r: Math.pow(Math.random(), 0.6), s: 0.4 + Math.random() * 1.3, ph: Math.random() * 7, tw: 0.5 + Math.random() * 2.2, gold: Math.random() < 0.62 }; });
    this.fibers = Array.from({ length: 82 }, function () { var r0 = 0.06 + Math.random() * 0.34, len = 0.24 + Math.random() * 0.56; return { a0: Math.random() * 7, r0: r0, len: len, reach: Math.min(1.08, r0 + len), curl: (Math.random() - 0.5) * 2.6, wob: 0.6 + Math.random() * 1.7, wph: Math.random() * 7, seg: 8 + (Math.random() * 7 | 0), width: 0.4 + Math.random() * 1.0, tw: 0.5 + Math.random() * 1.8, ph: Math.random() * 7 }; });
    var self = this;
    this._resize = function () { var r = canvas.getBoundingClientRect(); self.cssW = Math.max(1, r.width); self.cssH = Math.max(1, r.height); canvas.width = Math.round(self.cssW * self.dpr); canvas.height = Math.round(self.cssH * self.dpr); if (self.reduced) self._draw(); };
    this._resize();
    var self2 = this;
    requestAnimationFrame(function () { self2._resize(); });
    setTimeout(function () { self2._resize(); }, 250);
    setTimeout(function () { self2._resize(); }, 900);
    window.addEventListener('resize', this._resize);
    try { this._io = new IntersectionObserver(function (es) { self.active = es[0].isIntersecting; }, { rootMargin: '120px' }); this._io.observe(canvas); } catch (e) { }
    if (this.reduced) { this._draw(); }
    else { this._loop = function () { self.t += 0.016; self._ease(); if (self.active) self._draw(); self._raf = requestAnimationFrame(self._loop); }; this._raf = requestAnimationFrame(this._loop); }
    // Persistent repaint: rAF is paused when the tab is backgrounded, so a timer keeps the orb
    // painted (and colour/bright easing progressing) even then — same guarantee the master build uses.
    this._persist = setInterval(function () { self._ease(); if (self.active) self._draw(); }, 160);
  }

  KayoOrb.prototype.setGem = function (rgb) { this.gemT = rgb ? rgb.slice() : null; if (this.reduced) { this.gemCur = this.gemT ? this.gemT.slice() : null; this._draw(); } };
  KayoOrb.prototype.setGemHex = function (hex) { this.setGem(hex ? softGem(hex) : null); };
  KayoOrb.prototype.setBright = function (b) { this.brightT = b; if (this.reduced) { this.bright = b; this._draw(); } };
  KayoOrb.prototype.setTremor = function (x) { this.tremorT = x; };
  KayoOrb.prototype.destroy = function () { cancelAnimationFrame(this._raf); clearInterval(this._persist); window.removeEventListener('resize', this._resize); if (this._io) this._io.disconnect(); };

  KayoOrb.prototype._ease = function () {
    this.bright += (this.brightT - this.bright) * 0.06;
    this.tremor += (this.tremorT - this.tremor) * 0.08;
    var T = this.gemT, C = this.gemCur;
    if (T && !C) { this.gemCur = BASE.slice(); }
    else if (!T && C) { var d = 0; for (var i = 0; i < 3; i++) { C[i] += (BASE[i] - C[i]) * 0.08; d += Math.abs(C[i] - BASE[i]); } if (d < 4) this.gemCur = null; }
    else if (T && C) { for (var j = 0; j < 3; j++) C[j] += (T[j] - C[j]) * 0.06; }
  };

  KayoOrb.prototype._draw = function () {
    if (this.cssW < 3 || this.cssH < 3) { this._resize(); if (this.cssW < 3 || this.cssH < 3) return; }
    var ctx = this.ctx; ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, this.cssW, this.cssH);
    var R = Math.min(this.cssW, this.cssH) * 0.46;
    this.nebula(ctx, this.cssW / 2, this.cssH / 2, R, this.t, { bright: this.bright, ring: 0, tremor: this.tremor, lite: this.lite, gem: this.gemCur });
  };

  // ——— verbatim nebula() from the master build ———
  KayoOrb.prototype.nebula = function (ctx, cx, cy, R, t, o) {
    var bright = o.bright, ring = o.ring || 0, trem = o.tremor || 0;
    if (trem > 0.001) { cx += (Math.random() - 0.5) * R * 0.05 * trem; cy += (Math.random() - 0.5) * R * 0.05 * trem; }
    var rot = t * (Math.PI * 2 / 120);
    var rc = function (c) { return (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0); };
    var FAM = [[52, 210, 158], [244, 192, 88], [230, 124, 106], [108, 136, 226]];
    var cyc = (t / 16) % 4, ci = Math.floor(cyc), cf = cyc - ci, smf = cf * cf * (3 - 2 * cf);
    var FA = FAM[ci], FBm = FAM[(ci + 1) % 4];
    var tintC = [FA[0] + (FBm[0] - FA[0]) * smf, FA[1] + (FBm[1] - FA[1]) * smf, FA[2] + (FBm[2] - FA[2]) * smf];
    var mixT = function (c, k) { return [c[0] + (tintC[0] - c[0]) * k, c[1] + (tintC[1] - c[1]) * k, c[2] + (tintC[2] - c[2]) * k]; };
    var TEAL = mixT([60, 206, 190], 0.5), TEALG = mixT([86, 196, 130], 0.45), ORANGE = mixT([228, 112, 46], 0.4), COPPER = mixT([196, 72, 40], 0.35), PINK = mixT([242, 190, 198], 0.3);
    var gp = 0.5 + 0.5 * Math.sin(t * 0.4);
    var CORE = [46 + 209 * gp, 204 + 10 * gp, 150 - 32 * gp];

    ctx.globalCompositeOperation = 'lighter';
    var bloom = ctx.createRadialGradient(cx, cy, R * 0.35, cx, cy, R * 1.45);
    bloom.addColorStop(0, 'rgba(60,204,190,' + (0.2 * bright) + ')');
    bloom.addColorStop(0.5, 'rgba(226,118,52,' + (0.1 * bright) + ')');
    bloom.addColorStop(1, 'rgba(226,112,46,0)');
    ctx.fillStyle = bloom; ctx.beginPath(); ctx.arc(cx, cy, R * 1.45, 0, 7); ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    var base = ctx.createRadialGradient(cx - R * 0.08, cy - R * 0.04, R * 0.02, cx, cy, R);
    base.addColorStop(0, '#bfeee2'); base.addColorStop(0.22, '#2fb6a6'); base.addColorStop(0.46, '#1f8168'); base.addColorStop(0.66, '#6f6a38'); base.addColorStop(0.84, '#9c5330'); base.addColorStop(1, '#3c1c12');
    ctx.fillStyle = base; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R * 0.995, 0, 7); ctx.clip();

    ctx.globalCompositeOperation = 'lighter';
    var pockets = [{ x: -0.16, y: -0.04, r: 0.62, ph: 0 }, { x: 0.2, y: 0.14, r: 0.5, ph: 2 }, { x: 0.03, y: -0.26, r: 0.42, ph: 4 }];
    for (var pi = 0; pi < pockets.length; pi++) {
      var p = pockets[pi];
      var br = (0.55 + 0.35 * Math.sin(t * 0.5 + p.ph)) * bright;
      var px = cx + p.x * R + Math.cos(rot + p.ph) * R * 0.03, py = cy + p.y * R + Math.sin(rot + p.ph) * R * 0.03, pr = R * p.r;
      var g = ctx.createRadialGradient(px, py, 0, px, py, pr);
      g.addColorStop(0, 'rgba(126,234,212,' + (0.5 * br) + ')'); g.addColorStop(0.5, 'rgba(46,180,168,' + (0.2 * br) + ')'); g.addColorStop(1, 'rgba(46,180,168,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill();
    }
    var core = ctx.createRadialGradient(cx - R * 0.05, cy - R * 0.05, 0, cx, cy, R * 0.4);
    core.addColorStop(0, 'rgba(255,252,240,' + (0.55 * bright) + ')'); core.addColorStop(0.5, 'rgba(' + rc(CORE) + ',' + (0.3 * bright) + ')'); core.addColorStop(1, 'rgba(' + rc(CORE) + ',0)');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, R * 0.4, 0, 7); ctx.fill();

    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var fibers = this.fibers;
    for (var i = 0; i < fibers.length; i += (o.lite ? 2 : 1)) {
      var fb = fibers[i], zone = fb.reach;
      var col = zone < 0.42 ? TEAL : (zone < 0.6 ? TEALG : (i % 7 === 0 ? PINK : (zone < 0.8 ? ORANGE : COPPER)));
      var tw = 0.6 + 0.4 * Math.sin(t * fb.tw + fb.ph), a = 0.62 * bright * (0.5 + 0.5 * tw);
      var pts = [];
      for (var k = 0; k <= fb.seg; k++) { var f = k / fb.seg, rad = R * (fb.r0 + fb.len * f); var ang = fb.a0 + rot + fb.curl * f * 0.6 + Math.sin(f * fb.wob * 6 + t * 0.22 + fb.wph) * 0.14 * (0.3 + f); pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]); }
      ctx.strokeStyle = 'rgba(' + rc(col) + ',' + (a * 0.28) + ')'; ctx.lineWidth = Math.max(1, R * 0.022 * fb.width);
      ctx.beginPath(); for (var j = 0; j < pts.length; j++) j ? ctx.lineTo(pts[j][0], pts[j][1]) : ctx.moveTo(pts[j][0], pts[j][1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(' + rc(col) + ',' + a + ')'; ctx.lineWidth = Math.max(0.5, R * 0.006 * fb.width);
      ctx.beginPath(); for (var j2 = 0; j2 < pts.length; j2++) j2 ? ctx.lineTo(pts[j2][0], pts[j2][1]) : ctx.moveTo(pts[j2][0], pts[j2][1]); ctx.stroke();
    }

    var stars = this.stars;
    for (var s = 0; s < stars.length; s += (o.lite ? 2 : 1)) {
      var st = stars[s], dr = st.r * R * 0.98, ang2 = st.a + rot * (0.4 + st.r);
      var x = cx + Math.cos(ang2) * dr, y = cy + Math.sin(ang2) * dr;
      var tw2 = 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(t * st.tw + st.ph)), 6), a2 = tw2 * bright * 0.9, sz = st.s * (R / 160);
      ctx.fillStyle = st.gold ? 'rgba(245,220,150,' + a2 + ')' : (s % 4 === 0 ? 'rgba(140,235,218,' + (a2 * 0.85) + ')' : 'rgba(250,248,242,' + (a2 * 0.7) + ')');
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, sz), 0, 7); ctx.fill();
    }

    var cvs = ctx.canvas, now = performance.now();
    if (!cvs._ng) cvs._ng = now + 4000 + Math.random() * 6000;
    if (now > cvs._ng) { var rr0 = Math.random(), gk = rr0 < 0.4 ? 0 : rr0 < 0.68 ? 1 : rr0 < 0.88 ? 2 : 3; cvs._glint = { x: cx + (Math.random() - 0.5) * R * 1.2, y: cy + (Math.random() - 0.5) * R * 1.2, s: now, gk: gk }; cvs._ng = now + 6000 + Math.random() * 6000; }
    if (cvs._glint) { var gpr = (now - cvs._glint.s) / 520; if (gpr < 1) { var ga = Math.sin(gpr * Math.PI); var G = [[240, 205, 110], [46, 190, 176], [210, 96, 52], [240, 180, 190]][cvs._glint.gk]; var gr = R * 0.5 * (0.3 + gpr); var gg = ctx.createRadialGradient(cvs._glint.x, cvs._glint.y, 0, cvs._glint.x, cvs._glint.y, gr); gg.addColorStop(0, 'rgba(' + rc(G) + ',' + (ga * 0.9 * bright) + ')'); gg.addColorStop(0.5, 'rgba(' + rc(G) + ',' + (ga * 0.2) + ')'); gg.addColorStop(1, 'rgba(' + rc(G) + ',0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(cvs._glint.x, cvs._glint.y, gr, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(' + rc(G) + ',' + (ga * 0.8 * bright) + ')'; ctx.lineWidth = Math.max(0.5, R * 0.006); ctx.beginPath(); ctx.moveTo(cvs._glint.x - gr * 0.5, cvs._glint.y); ctx.lineTo(cvs._glint.x + gr * 0.5, cvs._glint.y); ctx.moveTo(cvs._glint.x, cvs._glint.y - gr * 0.5); ctx.lineTo(cvs._glint.x, cvs._glint.y + gr * 0.5); ctx.stroke(); } else cvs._glint = null; }

    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    var oph = o.lite ? [] : [{ r: 0.88, tilt: 0.3, sp: 0.11, ry: 0.34, col: '245,222,160', n: 6 }, { r: 0.6, tilt: -0.55, sp: -0.16, ry: 0.44, col: '140,236,214', n: 5 }];
    for (var ri = 0; ri < oph.length; ri++) {
      var rg = oph[ri];
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rg.tilt + t * rg.sp); ctx.scale(1, rg.ry);
      var rrr = R * rg.r;
      ctx.strokeStyle = 'rgba(' + rg.col + ',' + (0.05 * bright) + ')'; ctx.lineWidth = Math.max(1.2, R * 0.034); ctx.beginPath(); ctx.arc(0, 0, rrr, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(' + rg.col + ',' + (0.15 * bright) + ')'; ctx.lineWidth = Math.max(0.6, R * 0.011); ctx.beginPath(); ctx.arc(0, 0, rrr, 0, 7); ctx.stroke();
      for (var ei = 0; ei < rg.n; ei++) { var aa = (ei / rg.n) * Math.PI * 2 + t * rg.sp * 2.6; var ex = Math.cos(aa) * rrr, ey = Math.sin(aa) * rrr; var eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, R * 0.05); eg.addColorStop(0, 'rgba(252,250,240,' + (0.45 * bright) + ')'); eg.addColorStop(0.5, 'rgba(' + rg.col + ',' + (0.2 * bright) + ')'); eg.addColorStop(1, 'rgba(' + rg.col + ',0)'); ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, R * 0.05, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    ctx.globalCompositeOperation = 'lighter';
    var rim = ctx.createRadialGradient(cx, cy, R * 0.74, cx, cy, R);
    rim.addColorStop(0, 'rgba(226,112,46,0)');
    rim.addColorStop(1, 'rgba(226,112,46,' + (0.3 * bright) + ')');
    ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    if (o.gem) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.78; ctx.fillStyle = 'rgb(' + (o.gem[0] | 0) + ',' + (o.gem[1] | 0) + ',' + (o.gem[2] | 0) + ')'; ctx.fillRect(cx - R * 1.1, cy - R * 1.1, R * 2.2, R * 2.2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.restore(); }
    if (ring > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(60,206,190,' + ((1 - ring) * 0.6) + ')'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(cx, cy, R * (1 + ring * 1.7), 0, 7); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
  };

  window.KayoOrb = KayoOrb; window.kayoSoftGem = softGem;
})();
