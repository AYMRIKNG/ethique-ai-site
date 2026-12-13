/*
 * Le texte annoté : interactions et mise en scène GSAP.
 * Script classique (pas de module) : la page s'ouvre aussi d'un double-clic.
 * Bibliothèques : gsap, ScrollTrigger, SplitText, DrawSVGPlugin, ScrambleTextPlugin, Lenis.
 */
(function () {
  'use strict';
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, SplitText = window.SplitText;
  var Lenis = window.Lenis;
  gsap.registerPlugin(ScrollTrigger, SplitText, window.DrawSVGPlugin, window.ScrambleTextPlugin);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Réglage des animations ---------- */
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var CLE = 'texte-annote-animations';
  var choix = null;
  try { choix = window.localStorage.getItem(CLE); } catch (e) { /* stockage indisponible */ }
  var calme = function () { return choix === 'off' || (choix !== 'on' && RM.matches); };
  var enregistrer = function (v) { try { window.localStorage.setItem(CLE, v); } catch (e) { /* rien */ } };

  function reglage() {
    var b = $('#mouvement');
    if (b) {
      b.setAttribute('aria-pressed', String(!calme()));
      b.textContent = calme() ? 'Animations coupées' : 'Animations';
      b.addEventListener('click', function () { enregistrer(calme() ? 'on' : 'off'); window.location.reload(); });
    }
    if (choix === 'on') document.documentElement.classList.add('mouvement-force');
    if (RM.matches && choix === null) {
      var avis = document.createElement('div');
      avis.className = 'avis-mouvement';
      avis.setAttribute('role', 'region');
      avis.setAttribute('aria-label', 'Animations');
      avis.innerHTML = '<p>Votre ordinateur demande de limiter les animations : elles sont coupées sur cette page.</p>' +
        '<div><button type="button" data-c="on">Activer les animations</button><button type="button" data-c="off">Laisser coupées</button></div>';
      document.body.appendChild(avis);
      avis.addEventListener('click', function (e) {
        var c = e.target.closest('button'); if (!c) return;
        enregistrer(c.dataset.c);
        if (c.dataset.c === 'on') window.location.reload(); else avis.remove();
      });
    }
  }

  /* ---------- Classer un usage ---------- */
  var USAGES = [
    { s: 'Assurance', l: 'Tarification vie et santé', hr: true, ref: '5c', v: 'Annexe III, point 5 c) : l’évaluation des risques et la tarification en assurance vie et santé.' },
    { s: 'Assurance', l: 'Accès à l’assurance', hr: true, ref: '5c', v: 'Un système qui influence fortement l’accès d’une personne à certains services d’assurance.' },
    { s: 'Assurance', l: 'Détection de fraude', hr: false, ref: 'autre', v: 'Certains outils de détection de fraude ne sont pas automatiquement à haut risque : tout dépend de leur finalité et de leur fonctionnement.' },
    { s: 'Assurance', l: 'Extraction de documents', hr: false, ref: 'autre', v: 'Tout dépend de sa finalité et de son fonctionnement.' },
    { s: 'Assurance', l: 'Tâches administratives', hr: false, ref: 'autre', v: 'Tout dépend de sa finalité et de son fonctionnement.' },
    { s: 'Banque', l: 'Scoring de crédit', hr: true, ref: '5b', v: 'Annexe III, point 5 b) : la solvabilité et le score de crédit des personnes, pour l’octroi de prêts.' },
    { s: 'Banque', l: 'Profil de risque client', hr: true, ref: '5b', v: 'Un système qui évalue le profil de risque des clients et pèse sur leur accès aux services bancaires essentiels.' },
    { s: 'Banque', l: 'Analyse documentaire interne', hr: false, ref: 'autre', v: 'Sa qualification dépend de sa finalité exacte et de son degré d’autonomie dans la décision.' },
    { s: 'Banque', l: 'Assistance client', hr: false, ref: 'autre', v: 'Certains outils d’assistance client ne sont pas automatiquement à haut risque : tout dépend de leur finalité et de leur autonomie.' }
  ];

  function classer() {
    var la = $('#usages-assurance'), lb = $('#usages-banque');
    var verdict = $('#verdict'), note = $('#classer-note'), extrait = $('#extrait');
    if (!la || !lb) return;
    USAGES.forEach(function (u, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'usage'; b.textContent = u.l;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { choisir(i); });
      (u.s === 'Assurance' ? la : lb).appendChild(b);
    });
    function choisir(i) {
      var u = USAGES[i];
      $$('.usage').forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      extrait.classList.add('a-une-reponse');
      $$('p[data-ref]', extrait).forEach(function (p) {
        var cible = p.getAttribute('data-ref') === u.ref;
        p.classList.toggle('est-cible', cible);
        var cle = $('.extrait__cle', p);
        if (cle) {
          if (calme()) cle.style.backgroundSize = cible ? '100% 0.6em' : '0% 0.6em';
          else gsap.to(cle, { backgroundSize: (cible ? '100%' : '0%') + ' 0.6em', duration: cible ? 0.8 : 0.3, ease: 'power2.inOut' });
        }
      });
      verdict.innerHTML = (u.hr ? '<b>Haut risque.</b> ' : '<b>Pas automatiquement.</b> ') + u.v +
        (u.hr ? ' <a href="#obligations">Les six obligations s’appliquent.</a>' : '');
      note.textContent = u.hr ? u.l + ' : à haut risque, écrit en toutes lettres.' : u.l + ' : à apprécier au cas par cas.';
      if (!calme()) {
        gsap.fromTo(verdict, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power2.out' });
        gsap.fromTo(note, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'power2.out', delay: 0.2 });
      }
    }
  }

  /* ---------- Simulation du droit à l'explication ---------- */
  function dossier() {
    var etapes = [$('#dossier-1'), $('#dossier-2'), $('#dossier-3')];
    var lbl = $('#dossier-etape');
    var puces = $$('.dossier__etapes li');
    if (!etapes[0]) return;
    function montrer(n, focus) {
      etapes.forEach(function (e, i) { e.hidden = i !== n; });
      puces.forEach(function (p, i) { p.classList.toggle('est-faite', i <= n); });
      lbl.textContent = 'Étape ' + (n + 1) + ' sur 3';
      var cible = [$('#bouton-expliquer'), $('#bouton-contester'), $('#bouton-recommencer')][n];
      if (focus && cible) cible.focus({ preventScroll: true });
      if (calme()) return;
      if (n === 1) {
        var marques = $$('.surligne', etapes[1]);
        gsap.fromTo(marques, { backgroundSize: '0% 0.6em' }, { backgroundSize: '100% 0.6em', duration: 0.7, stagger: 0.25, ease: 'power2.inOut', delay: 0.15 });
      }
      if (n === 2) {
        gsap.fromTo($$('.signature path', etapes[2]), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.1, stagger: 0.5, ease: 'power1.inOut' });
        gsap.fromTo($('.signature .note', etapes[2]), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.8, delay: 1.3 });
      }
    }
    function aller(n) {
      var avant = etapes.findIndex(function (e) { return !e.hidden; });
      if (calme()) { montrer(n, true); return; }
      var tl = gsap.timeline();
      if (avant === 0 && n === 1) {
        tl.to($$('.caviardage__barre', etapes[0]), { scaleX: 0, duration: 0.55, stagger: 0.1, ease: 'expo.inOut' });
      }
      tl.to(etapes[avant], { opacity: 0, y: -10, duration: 0.2 })
        .add(function () { gsap.set(etapes[avant], { clearProps: 'all' }); gsap.set($$('.caviardage__barre'), { clearProps: 'transform' }); montrer(n, true); })
        .fromTo(etapes[n], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'all' });
    }
    $('#bouton-expliquer').addEventListener('click', function () { aller(1); });
    $('#bouton-contester').addEventListener('click', function () { aller(2); });
    $('#bouton-recommencer').addEventListener('click', function () { aller(0); });
  }

  /* ---------- Les cinq enjeux (onglets) ---------- */
  var compteursJoues = false;
  function compteurs() {
    if (compteursJoues) return; compteursJoues = true;
    $$('.compteur').forEach(function (c) {
      var fin = Number(c.getAttribute('data-valeur'));
      if (calme()) { c.textContent = fin; return; }
      var o = { n: 0 };
      gsap.to(o, { n: fin, duration: 1.6, ease: 'power3.out', onUpdate: function () { c.textContent = Math.round(o.n); } });
    });
  }
  function onglets() {
    var tabs = $$('#onglets [role="tab"]');
    if (!tabs.length) return;
    function activer(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panneau = document.getElementById(t.getAttribute('aria-controls'));
        panneau.hidden = !on;
        if (on) {
          if (focus) t.focus();
          if (panneau.id === 'enjeu-3') { compteurs(); schemaControle(); }
          if (!calme()) {
            gsap.fromTo(panneau.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', clearProps: 'all' });
            corrections(panneau, 0.4);
          }
        }
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activer(i, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); activer(n, true); }
      });
    });
  }
  var schemaJoue = false;
  function schemaControle() {
    if (schemaJoue || calme()) return; schemaJoue = true;
    gsap.timeline()
      .from('.controle .noeud--haut', { scale: 0.6, opacity: 0, duration: 0.4, ease: 'back.out(2)' })
      .fromTo('.controle .lien', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, stagger: 0.12, ease: 'power2.inOut' }, '-=0.1')
      .from('.controle .noeud--g, .controle .noeud--d', { scale: 0.6, opacity: 0, duration: 0.4, stagger: 0.1, ease: 'back.out(2)' }, '-=0.5')
      .from('.controle .noeud--bas-g, .controle .noeud--bas-d', { y: -12, opacity: 0, duration: 0.4, stagger: 0.1 }, '-=0.2');
  }

  /* ---------- Calendrier calculé à la date du jour ---------- */
  function calendrier() {
    var dates = $$('.date');
    var aff = $('#aujourdhui');
    var j = new Date(); var auj = new Date(j.getFullYear(), j.getMonth(), j.getDate());
    var fmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    var prochaine = null;
    dates.forEach(function (d) {
      var p = d.getAttribute('data-iso').split('-').map(Number);
      var dt = new Date(p[0], p[1] - 1, p[2]);
      var raturee = d.classList.contains('date--raturee');
      if (dt <= auj) { d.classList.add('est-passee'); }
      else if (!prochaine && !raturee) { prochaine = d; d.classList.add('est-prochaine'); }
    });
    if (aff) {
      aff.innerHTML = prochaine
        ? 'Aujourd’hui, <b>' + fmt.format(auj) + '</b>. Prochaine échéance : <b>' + $('.date__jour', prochaine).textContent + '</b>.'
        : 'Aujourd’hui, <b>' + fmt.format(auj) + '</b>. Toutes les échéances connues sont passées.';
    }
    var liste = $('#dates');
    if (liste) { var fil = document.createElement('span'); fil.className = 'fil-dates'; fil.setAttribute('aria-hidden', 'true'); liste.prepend(fil); }
  }

  /* ---------- En-tête : progression et section active ---------- */
  function entete() {
    var fil = $('#fil');
    var liens = $$('.entete__nav a');
    var cibles = liens.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    function maj() {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (fil) fil.style.transform = 'scaleX(' + Math.min(1, window.scrollY / max).toFixed(4) + ')';
      var actif = -1, seuil = window.innerHeight * 0.4;
      cibles.forEach(function (c, i) { if (c && c.getBoundingClientRect().top <= seuil) actif = i; });
      liens.forEach(function (a, i) { a.classList.toggle('est-actif', i === actif); });
    }
    window.addEventListener('scroll', maj, { passive: true });
    window.addEventListener('resize', maj, { passive: true });
    maj();
  }

  /* ---------- Corrections : rature rouge puis ajout au stylo ---------- */
  function corrections(racine, delai) {
    var tl = gsap.timeline({ delay: delai || 0 });
    $$('.rature', racine).forEach(function (r) {
      tl.fromTo(r, { backgroundSize: '0% 0.09em' }, { backgroundSize: '100% 0.09em', duration: 0.55, ease: 'power2.inOut' });
      var a = r.nextElementSibling && r.nextElementSibling.classList.contains('ajout') ? r.nextElementSibling : null;
      if (a) {
        tl.fromTo(a, { clipPath: 'inset(-0.3em 100% -0.4em 0)' }, { clipPath: 'inset(-0.3em 0% -0.4em 0)', duration: 0.7, ease: 'power2.out' }, '+=0.05')
          .fromTo(a, { backgroundSize: '0% 0.07em' }, { backgroundSize: '100% 0.07em', duration: 0.5, ease: 'power2.inOut' }, '-=0.25');
      }
    });
    $$('.ajout', racine).forEach(function (a) {
      if (a.previousElementSibling && a.previousElementSibling.classList.contains('rature')) return;
      tl.fromTo(a, { clipPath: 'inset(-0.3em 100% -0.4em 0)' }, { clipPath: 'inset(-0.3em 0% -0.4em 0)', duration: 0.7, ease: 'power2.out' });
    });
    return tl;
  }

  /* ---------- Défilement doux ---------- */
  function defilement() {
    if (calme() || !Lenis) return null;
    var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var h = a.getAttribute('href'); if (!h || h === '#') return;
        var c = document.querySelector(h); if (!c) return;
        e.preventDefault();
        lenis.scrollTo(c, { offset: -64, duration: 1.3, onComplete: function () {
          history.replaceState(null, '', h);
          if (!c.hasAttribute('tabindex')) c.setAttribute('tabindex', '-1');
          c.focus({ preventScroll: true });
        } });
      });
    });
    return lenis;
  }

  /* ---------- Intro et couverture ---------- */
  /* ---------- Intro : la pesée ---------- */
  // Sur la plaque noire, les pièces tombent une à une dans le plateau jusqu'à l'équilibre,
  // pendant que la caméra rejoint l'angle exact de la gravure de couverture. La balance quitte
  // alors la plaque, passe du négatif à l'encre et va se poser à sa place sur la page.
  var PESEE = {
    large: { film: './gravures/intro/pesee.mp4', fin: './gravures/intro/pesee-fin.webp', w: 1280, h: 800, champ: 0.34 },
    portrait: { film: './gravures/intro/pesee-portrait.mp4', fin: './gravures/intro/pesee-portrait-fin.webp', w: 720, h: 900, champ: 0.47 }
  };
  // la gravure de couverture : champ de la caméra, format, et image de sa boucle où le fléau est à plat
  var COUV = { champ: 0.42, w: 1080, h: 810, depart: 41.5 / 16 };
  var DUREE_PESEE = 108 / 30, EQUILIBRE = 0.72;
  var pesee = null;

  function lancerPesee() {
    var voile = $('#intro'), film = $('#intro-film');
    if (!voile || !film || calme()) return;
    voile.style.animation = 'none';
    var f = window.matchMedia('(max-aspect-ratio: 9/10)').matches ? PESEE.portrait : PESEE.large;
    var e = pesee = { f: f, film: film, voile: voile, debut: performance.now(), fin: new Image(), joue: false, termine: false, attente: [] };
    e.fin.src = f.fin;
    // l'image d'équilibre remplace le film (pesée interrompue ou film absent)
    e.montrerFin = function () {
      var aff = $('.intro__affiche');
      $$('.intro__plaque source').forEach(function (so) { so.srcset = f.fin; });
      aff.src = f.fin;
      gsap.to(film, { opacity: 0, duration: 0.3, ease: 'power1.out' });
    };
    e.finir = function () {
      if (e.termine) return;
      e.termine = true;
      e.attente.forEach(function (fn) { fn(); });
    };
    film.addEventListener('playing', function () { e.joue = true; film.classList.add('est-pret'); });
    film.addEventListener('ended', e.finir);
    film.src = f.film;
    var essai = film.play();
    if (essai && essai.catch) essai.catch(function () { /* lecture refusée : la pesée se fait sans le film */ });
    gsap.from('#intro-ref', { scrambleText: { text: '{original}', chars: '0123456789/()', speed: 0.6 }, duration: 1.1, ease: 'none' });

    var nombre = $('#intro-article'), suite = $('#intro-suite'), dite = false;
    (function boucle() {
      if (!voile.isConnected || e.termine) return;
      var ecoule = (performance.now() - e.debut) / 1000, prog;
      if (e.joue && film.duration) prog = film.currentTime / film.duration;
      else if (ecoule > 1.6) {                       // le film ne démarre pas : on pèse au chronomètre
        prog = (ecoule - 1.6) / DUREE_PESEE;
        if (prog >= EQUILIBRE && !e.finMontree) { e.finMontree = true; e.montrerFin(); }
      } else prog = 0;
      nombre.textContent = Math.min(113, 1 + Math.floor(112 * Math.min(1, prog / EQUILIBRE)));
      if (!dite && prog >= EQUILIBRE) {
        dite = true;
        gsap.to(suite, { clipPath: 'inset(0 0% 0 0)', duration: 0.8, ease: 'power2.out' });
      }
      if (prog >= 1 || ecoule > 10) { e.finir(); return; }
      requestAnimationFrame(boucle);
    })();
  }

  function intro(lenis, couverture) {
    var voile = $('#intro');
    return new Promise(function (fini) {
      if (!voile) { fini(); return; }
      if (calme() || !pesee) { voile.remove(); fini(); return; }
      if (lenis) lenis.stop();
      var e = pesee, film = e.film, tl = null;
      var passer = function () {
        if (tl) { tl.progress(1); return; }
        if (!film.paused) film.pause();
        if (!e.termine) e.montrerFin();
        e.finir();
      };
      $('#intro-passer').addEventListener('click', function (ev) { ev.stopPropagation(); passer(); });
      voile.addEventListener('click', passer);
      var touche = function (ev) { if (ev.key === 'Escape') passer(); };
      document.addEventListener('keydown', touche);
      var partir = function () { tl = envol(e, couverture, function () {
        document.removeEventListener('keydown', touche);
        voile.remove();
        if (lenis) lenis.start();
        fini();
      }); };
      if (e.termine) partir(); else e.attente.push(partir);
    });
  }

  // La balance quitte la plaque et se pose à sa place dans la couverture. Le noir de la plaque se
  // resserre en cercle autour d'elle pendant le trajet (un iris), puis se referme : la gravure en négatif
  // laisse place, du bord vers le centre, à la même gravure tirée à l'encre.
  function envol(e, couverture, apres) {
    var voile = e.voile, f = e.f;
    var vw = voile.clientWidth, vh = voile.clientHeight;
    var k = Math.min(vw / f.w, vh / f.h), dw = f.w * k, dh = f.h * k;
    var cx0 = vw / 2, cy0 = vh / 2;
    var neg = $('.intro__negatif', voile), pos = $('.intro__positif', voile), fond = $('.intro__fond', voile);
    var ph = dh * COUV.champ / f.champ, pw = ph * COUV.w / COUV.h;
    neg.src = f.fin;
    gsap.set(neg, { left: cx0 - dw / 2, top: cy0 - dh / 2, width: dw, height: dh, visibility: 'visible' });
    gsap.set(pos, { left: cx0 - pw / 2, top: cy0 - ph / 2, width: pw, height: ph, opacity: 0, visibility: 'visible' });
    gsap.set(fond, { visibility: 'visible' });
    gsap.set('.intro__plaque', { visibility: 'hidden' });
    voile.style.background = 'transparent';
    // la place à prendre : le cadre de la gravure de couverture
    var r = $('.couverture__piece .piece__cadre').getBoundingClientRect();
    var echelle = (r.height / COUV.champ) / (dh / f.champ);
    var dx = (r.left + r.width / 2) - cx0, dy = (r.top + r.height / 2) - cy0;
    var R0 = Math.hypot(vw, vh) / 2 + 2, rb = 0.56 * dh;      // rayon qui couvre l'écran ; rayon de la balance
    var eX = gsap.parseEase('power3.inOut'), eY = gsap.parseEase('power2.inOut'), eS = gsap.parseEase('power3.inOut');
    var eR = gsap.parseEase('power2.inOut'), eI = gsap.parseEase('power2.in');
    var D = 1.7, FERME = 0.7;                                  // l'iris se referme sur les 30 derniers pour cent
    var etat = { p: 0 };
    var poser = function () {
      var p = etat.p, x = dx * eX(p), y = dy * eY(p), s = 1 + (echelle - 1) * eS(p);
      var R = p < FERME ? R0 + (rb * s * 1.12 - R0) * eR(p / FERME) : rb * s * 1.12 * (1 - eI((p - FERME) / (1 - FERME)));
      var t = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
      neg.style.transform = t; pos.style.transform = t;
      neg.style.clipPath = 'circle(' + Math.max(0, R / s) + 'px at 50% 50%)';
      fond.style.clipPath = 'circle(' + Math.max(0, R) + 'px at ' + (cx0 + x) + 'px ' + (cy0 + y) + 'px)';
      pos.style.opacity = Math.min(1, Math.max(0, (p - 0.5) / 0.2));
    };
    poser();

    var tl = gsap.timeline({ onComplete: apres });
    tl.to(['.intro__haut', '.intro__bas'], { opacity: 0, y: function (i) { return i ? 16 : -16; }, duration: 0.4, ease: 'power2.in' }, 0)
      .to(etat, { p: 1, duration: D, ease: 'none', onUpdate: poser }, 0)
      .add(function () { couverture.play(); }, 0.55)
      .add(function () { voile.style.pointerEvents = 'none'; atterrir(e, pos); }, D)
      .to({}, { duration: 0.5 }, D);
    return tl;
  }

  // La gravure de couverture prend le relais : sa boucle attend, arrêtée sur l'image du fléau à plat,
  // que la copie qui a volé s'efface par-dessus, puis repart.
  function atterrir(e, pos) {
    var c = e.couv;
    var cadre = $('.couverture__piece .piece__cadre');
    gsap.set(cadre, { visibility: 'visible' });
    var prete = c && c.video.readyState >= 2 && Math.abs(c.video.currentTime - COUV.depart) < 0.06;
    if (prete) cadre.classList.add('sans-fondu', 'est-anime');
    gsap.to(pos, { opacity: 0, duration: prete ? 0.35 : 0.45, ease: 'power1.out', onComplete: function () {
      if (prete) {
        var p = c.video.play();
        if (p && p.catch) p.catch(function () { cadre.classList.remove('est-anime'); });
      }
      if (c) c.suivre();
    } });
  }

  function couverture() {
    var tl = gsap.timeline({ paused: true });
    var arrivee = !!pesee && !calme();
    var s = new SplitText('.titre', { type: 'lines', mask: 'lines', linesClass: 'mot-ligne' });
    var mark = $$('.couverture .surligne');
    gsap.set(mark, { backgroundSize: '0% 0.6em' });
    tl.from('.entete > *', { y: -14, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' }, 0)
      .from('.surtitre', { clipPath: 'inset(0 100% 0 0)', duration: 0.7, ease: 'power2.out' }, 0.05)
      .from(s.lines, { yPercent: 105, duration: 1.0, stagger: 0.09, ease: 'expo.out' }, 0.1)
      .to(mark, { backgroundSize: '100% 0.6em', duration: 1.0, ease: 'power2.inOut' }, 0.85)
      .from('.couverture .registre', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.9);
    if (arrivee) {
      // la balance de l'intro vient se poser elle-même dans ce cadre
      gsap.set('.couverture__piece .piece__cadre', { visibility: 'hidden' });
    } else {
      tl.from('.couverture__piece .piece__cadre', { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'expo.inOut' }, 0.4)
        .from('.couverture__piece img, .couverture__piece video', { scale: 1.2, duration: 1.6, ease: 'expo.out' }, 0.4);
    }
    tl.from('.couverture__piece figcaption', { opacity: 0, y: 10, duration: 0.5 }, 1.2)
      .from('.couverture .note', { clipPath: 'inset(0 100% 0 0)', duration: 0.8, ease: 'power2.out' }, 1.3)
      .fromTo('.couverture .fleche path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, stagger: 0.35, ease: 'power1.inOut' }, 1.6)
      .from('.defiler', { opacity: 0, duration: 0.6 }, 2);
    return tl;
  }

  /* ---------- Mise en scène au défilement ---------- */
  function scene() {
    var mm = gsap.matchMedia();
    var GRAND = '(min-width: 1000px) and (min-height: 620px)';
    var PETIT = '(max-width: 999px), (max-height: 619px)';
    var HAUT = 'top top+=56';

    // Notes au stylo : elles s'écrivent de gauche à droite
    $$('[data-note]').forEach(function (n) {
      if (n.closest('.couverture') || n.closest('.pyramide-page')) return;
      gsap.fromTo(n, { clipPath: 'inset(-0.2em 100% -0.2em 0)' }, {
        clipPath: 'inset(-0.2em 0% -0.2em 0)', duration: 1.0, ease: 'power2.out',
        scrollTrigger: { trigger: n, start: 'top 85%', toggleActions: 'play none none none' }
      });
    });

    // Grandes phrases : les lignes montent
    $$('.phrase').forEach(function (p) {
      if (p.closest('.pyramide-page')) return;
      var s = new SplitText(p, { type: 'lines', mask: 'lines', linesClass: 'mot-ligne' });
      gsap.from(s.lines, {
        yPercent: 105, duration: 1.0, stagger: 0.08, ease: 'expo.out',
        scrollTrigger: { trigger: p, start: 'top 85%', toggleActions: 'play none none none' }
      });
    });

    // Surligneur : il passe sur chaque phrase clé quand elle arrive
    $$('[data-sur]').forEach(function (m) {
      if (m.closest('.couverture') || m.closest('.pyramide-page')) return;
      var epaisseur = m.closest('.obligations') ? '0.2em' : '0.6em';
      gsap.fromTo(m, { backgroundSize: '0% ' + epaisseur }, {
        backgroundSize: '100% ' + epaisseur, duration: 1.0, ease: 'power2.inOut',
        scrollTrigger: { trigger: m, start: 'top 80%', toggleActions: 'play none none none' }
      });
    });

    // Bande d'articles : elle défile à l'horizontale et penche avec la vitesse
    var ligne = $('.bande__ligne');
    if (ligne) {
      gsap.fromTo(ligne, { xPercent: 0 }, { xPercent: -42, ease: 'none', scrollTrigger: { trigger: '.bande', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
      var etat = { k: 0 };
      var poser = gsap.quickSetter(ligne, 'skewX', 'deg');
      ScrollTrigger.create({ onUpdate: function (st) {
        var k = gsap.utils.clamp(-10, 10, st.getVelocity() / -300);
        if (Math.abs(k) > Math.abs(etat.k)) { etat.k = k; gsap.to(etat, { k: 0, duration: 0.8, ease: 'power3', overwrite: true, onUpdate: function () { poser(etat.k); } }); }
      } });
    }

    // Pyramide : épinglée, elle se construit étage par étage, puis le stylo entoure le haut risque
    var etages = $$('.etage');
    mm.add(GRAND, function () {
      var phrase = $('#h-pyramide');
      var s = new SplitText(phrase, { type: 'lines', mask: 'lines', linesClass: 'mot-ligne' });
      var mark = $$('.pyramide-page .surligne');
      gsap.from(s.lines, { yPercent: 105, stagger: 0.09, duration: 1.0, ease: 'expo.out', scrollTrigger: { trigger: '.pyramide-page', start: 'top 70%' } });
      gsap.from('.pyramide-page .chapo', { opacity: 0, y: 14, duration: 0.8, delay: 0.3, scrollTrigger: { trigger: '.pyramide-page', start: 'top 70%' } });
      var tl = gsap.timeline({ scrollTrigger: { trigger: '.pyramide-page__epingle', start: HAUT, end: '+=160%', pin: true, scrub: 0.6, anticipatePin: 1 } });
      tl.fromTo(mark, { backgroundSize: '0% 0.6em' }, { backgroundSize: '100% 0.6em', duration: 0.5, ease: 'none' });
      etages.slice().reverse().forEach(function (e, i) {
        tl.from($('.etage__bloc', e), { scaleX: 0.04, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'power2.out' }, i === 0 ? '<0.1' : '>-0.15')
          .from($('.etage__ex', e), { opacity: 0, x: 30, duration: 0.4 }, '<0.2');
      });
      tl.fromTo('.entoure-etage path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.9, ease: 'power1.inOut' }, '+=0.1')
        .from('.pyramide-page .marge .note', { clipPath: 'inset(-0.2em 100% -0.2em 0)', stagger: 0.3, duration: 0.6 }, '<')
        .to({}, { duration: 0.4 });
      return function () { s.revert(); };
    });
    mm.add(PETIT, function () {
      etages.forEach(function (e) {
        gsap.from($('.etage__bloc', e), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 88%' } });
      });
    });

    // Têtes de chapitre : le filet se trace, le chiffre arrive, le titre monte
    $$('.chapitre__tete').forEach(function (t) {
      var titre = $('.chapitre__titre', t);
      var s = new SplitText(titre, { type: 'lines', mask: 'lines', linesClass: 'mot-ligne' });
      var tl = gsap.timeline({ scrollTrigger: { trigger: t, start: 'top 82%', toggleActions: 'play none none none' } });
      tl.fromTo(t, { '--trace': 0 }, { '--trace': 1, duration: 1.0, ease: 'expo.inOut' })
        .from($('.chapitre__num', t), { xPercent: -40, opacity: 0, duration: 1.0, ease: 'expo.out' }, 0.2)
        .from(s.lines, { yPercent: 105, duration: 0.9, ease: 'expo.out' }, 0.35);
    });
    // Le chiffre du chapitre glisse plus lentement que la page
    $$('.chapitre__num').forEach(function (n) {
      gsap.to(n, { yPercent: 28, ease: 'none', scrollTrigger: { trigger: n.closest('.chapitre'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Considérants : les quatre mots traversent l'écran, un de chaque côté
    $$('.considerants li').forEach(function (li, i) {
      var mot = $('.considerants__mot', li);
      gsap.fromTo(mot, { x: (i % 2 ? -1 : 1) * window.innerWidth * 0.35 }, {
        x: 0, ease: 'none',
        scrollTrigger: { trigger: li, start: 'top bottom', end: 'top 45%', scrub: 0.6 }
      });
      gsap.from($('p', li), { opacity: 0, y: 16, duration: 0.7, scrollTrigger: { trigger: li, start: 'top 75%' } });
    });

    // Pièces gravées : la planche se découvre, l'image dérive lentement
    $$('[data-piece]').forEach(function (f) {
      if (f.closest('.couverture')) return;
      var cadre = $('.piece__cadre', f), img = $$('.piece__cadre img, .piece__cadre video', f);
      gsap.fromTo(cadre, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 90%', end: 'top 45%', scrub: 0.6 } });
      gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($('figcaption', f), { opacity: 0, y: 10, duration: 0.6, scrollTrigger: { trigger: f, start: 'top 60%' } });
    });

    // Listes, registres, colonnes : chaque ligne entre à son tour
    var entrees = $$('.liste-trait li, .registre-enjeux dl > div, .trois > div, .texte > p, .extrait > p, .sources > p, .resume, .ouverture__fin');
    gsap.set(entrees, { opacity: 0, y: 34 });
    ScrollTrigger.batch(entrees, { start: 'top 90%', once: true, onEnter: function (lot) {
      gsap.to(lot, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', overwrite: true });
    } });

    // Cas d'usage : quatre conditions cochées au stylo
    $$('.coches li').forEach(function (li, i) {
      var tl = gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 82%' } });
      tl.from(li, { opacity: 0, x: -20, duration: 0.6, ease: 'power3.out' })
        .fromTo($('path', li), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.45, ease: 'power2.inOut' }, '-=0.2');
    });

    // Les six obligations : la liasse défile à l'horizontale
    var bandeOb = $('.obligations'), articles = $('#articles');
    mm.add(GRAND, function () {
      bandeOb.classList.add('est-horizontal');
      var vue = $('.obligations__fenetre');
      var jauge = $('#jauge-obligations');
      var dist = function () { return Math.max(0, articles.scrollWidth - (vue.clientWidth - parseFloat(getComputedStyle(vue).paddingLeft))); };
      var defile = gsap.to(articles, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: {
        trigger: bandeOb, start: HAUT, end: function () { return '+=' + dist(); }, pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (st) { if (jauge) gsap.set(jauge, { scaleX: st.progress }); }
      } });
      $$('.article', articles).forEach(function (a, i) {
        gsap.fromTo(a, { rotation: i % 2 ? 3 : -3, yPercent: 8, opacity: 0.4 }, { rotation: 0, yPercent: 0, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: a, containerAnimation: defile, start: 'left right', end: 'left 55%', scrub: true } });
        var titre = $('.article__titre', a);
        titre.style.backgroundImage = 'linear-gradient(var(--surligneur), var(--surligneur))';
        titre.style.backgroundRepeat = 'no-repeat';
        titre.style.backgroundPosition = '0 88%';
        titre.style.boxDecorationBreak = 'clone';
        titre.style.webkitBoxDecorationBreak = 'clone';
        titre.style.display = 'inline';
        gsap.fromTo(titre, { backgroundSize: '0% 0.55em' }, { backgroundSize: '100% 0.55em', duration: 0.7, ease: 'power2.inOut',
          scrollTrigger: { trigger: a, containerAnimation: defile, start: 'left 62%', toggleActions: 'play none none reverse' } });
      });
      return function () { bandeOb.classList.remove('est-horizontal'); };
    });
    mm.add(PETIT, function () {
      $$('.article', articles).forEach(function (a, i) {
        gsap.from(a, { x: i % 2 ? 50 : -50, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: a, start: 'top 88%' } });
      });
    });

    // Explication : le dossier arrive, les bandes noires se posent
    gsap.from('.dossier', { x: 60, rotation: 1.5, opacity: 0, duration: 1.0, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.dossier', start: 'top 80%' } });
    gsap.from('.caviardage__barre', { scaleX: 0, transformOrigin: 'left center', duration: 0.7, stagger: 0.12, ease: 'expo.inOut', clearProps: 'transform', scrollTrigger: { trigger: '.caviardage', start: 'top 80%' } });

    // Enjeux : les onglets entrent, la première correction se fait à l'arrivée
    gsap.from('.amendements__onglets button', { x: -40, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '.amendements', start: 'top 78%' } });
    gsap.set($$('#enjeu-1 .rature'), { backgroundSize: '0% 0.09em' });
    gsap.set($$('#enjeu-1 .ajout'), { clipPath: 'inset(-0.3em 100% -0.4em 0)' });
    ScrollTrigger.create({ trigger: '#enjeu-1', start: 'top 75%', once: true, onEnter: function () { corrections($('#enjeu-1'), 0.2); } });

    // Calendrier : épinglé, il défile à l'horizontale ; les dates se corrigent en passant
    var cal = $('.calendrier'), dates = $('#dates');
    mm.add(GRAND, function () {
      cal.classList.add('est-horizontal');
      var vue = $('.calendrier__fenetre');
      var fil = $('.fil-dates');
      var dist = function () { return Math.max(0, dates.scrollWidth - (vue.clientWidth - parseFloat(getComputedStyle(vue).paddingLeft))); };
      var defile = gsap.to(dates, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: {
        trigger: cal, start: HAUT, end: function () { return '+=' + (dist() + window.innerHeight * 0.3); }, pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (st) { if (fil) gsap.set(fil, { scaleX: st.progress }); }
      } });
      $$('.date', dates).forEach(function (d) {
        gsap.fromTo(d, { opacity: 0.12, y: 30 }, { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: d, containerAnimation: defile, start: 'left 96%', end: 'left 65%', scrub: true } });
        if ($('.rature, .ajout', d)) {
          ScrollTrigger.create({ trigger: d, containerAnimation: defile, start: 'left 62%', once: true, onEnter: function () { corrections(d, 0); } });
          gsap.set($$('.rature', d), { backgroundSize: '0% 0.09em' });
          gsap.set($$('.ajout', d), { clipPath: 'inset(-0.3em 100% -0.4em 0)' });
        }
      });
      return function () { cal.classList.remove('est-horizontal'); };
    });
    mm.add(PETIT, function () {
      gsap.from('.date', { opacity: 0, y: 30, duration: 0.8, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '#dates', start: 'top 80%' } });
      $$('.date').forEach(function (d) {
        gsap.set($$('.rature', d), { backgroundSize: '0% 0.09em' });
        gsap.set($$('.ajout', d), { clipPath: 'inset(-0.3em 100% -0.4em 0)' });
        if ($('.rature, .ajout', d)) ScrollTrigger.create({ trigger: d, start: 'top 75%', once: true, onEnter: function () { corrections(d, 0); } });
      });
    });

    // Conclusion : la phrase se corrige au fil du défilement
    var vf = $('#verdict-final');
    if (vf) {
      var r = $('.rature', vf), a = $('.ajout', vf);
      var corr = gsap.timeline({ scrollTrigger: { trigger: vf, start: 'top 72%', end: 'top 25%', scrub: 0.6 } });
      corr.fromTo(r, { backgroundSize: '0% 0.09em' }, { backgroundSize: '100% 0.09em', ease: 'none', duration: 1 })
        .fromTo(a, { clipPath: 'inset(-0.3em 100% -0.4em 0)' }, { clipPath: 'inset(-0.3em 0% -0.4em 0)', ease: 'none', duration: 1.2 })
        .fromTo(a, { backgroundSize: '0% 0.05em' }, { backgroundSize: '100% 0.05em', ease: 'none', duration: 0.6 });
    }

    // Empilement : chaque texte tombe sur le précédent, l'AI Act en dernier
    var couches = $$('.couche').reverse();
    var pile = gsap.timeline({ scrollTrigger: { trigger: '.couches', start: 'top 88%', end: 'top 30%', scrub: 0.7 } });
    couches.forEach(function (c, i) {
      var dernier = i === couches.length - 1;
      pile.from(c, { y: dernier ? -220 : -120, rotation: dernier ? -8 : (i % 2 ? 3 : -3), opacity: 0, duration: 0.5, ease: 'power2.in' }, i * 0.3);
    });

    // Pied : la signature monte lettre à lettre
    var sig = $('.pied__signature');
    if (sig) {
      var s2 = new SplitText(sig, { type: 'chars', mask: 'chars' });
      gsap.from(s2.chars, { yPercent: 110, duration: 1.0, stagger: 0.04, ease: 'expo.out', scrollTrigger: { trigger: '.pied', start: 'top 80%' } });
    }
  }

  /* ---------- Démarrage ---------- */
  reglage();
  classer();
  dossier();
  onglets();
  calendrier();
  entete();
  var lenis = defilement();

  // La ponctuation collée à un surlignage le suit, pour ne jamais tomber seule en début de ligne
  /* ---------- Gravures animées en boucle ---------- */
  // Chaque gravure a sa boucle vidéo ; elle ne se charge qu'en approchant de l'écran,
  // se met en pause hors champ, et l'image fixe reste en place tant qu'elle ne joue pas.
  function gravuresAnimees() {
    var cadres = $$('.piece__cadre[data-anim]');
    if (!cadres.length || !('IntersectionObserver' in window)) return;
    var vue = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        var v = $('video', e.target);
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.setAttribute('src', e.target.getAttribute('data-anim'));
          var p = v.play();
          if (p && p.catch) p.catch(function () { /* lecture refusée : l'image fixe reste */ });
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '240px 0px' });
    cadres.forEach(function (c) {
      var v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      ['muted', 'loop', 'playsinline', 'disablepictureinpicture'].forEach(function (a) { v.setAttribute(a, ''); });
      v.setAttribute('aria-hidden', 'true');
      v.setAttribute('tabindex', '-1');
      v.addEventListener('playing', function () { c.classList.add('est-anime'); });
      c.appendChild(v);
      if (pesee && !pesee.couv && c.closest('.couverture')) {
        v.preload = 'auto';
        v.setAttribute('src', c.getAttribute('data-anim'));
        v.addEventListener('loadeddata', function () { v.currentTime = COUV.depart; }, { once: true });
        pesee.couv = { video: v, suivre: function () { vue.observe(c); } };
        return;
      }
      vue.observe(c);
    });
  }

  function collerPonctuation() {
    $$('mark.surligne').forEach(function (m) {
      var n = m.nextSibling;
      if (!n || n.nodeType !== 3) return;
      var p = n.textContent.match(/^[.,;:!?…]+/);
      if (!p) return;
      n.textContent = n.textContent.slice(p[0].length);
      m.appendChild(document.createTextNode(p[0]));
    });
  }

  lancerPesee();

  var demarrer = function () {
    if (calme()) { var v = $('#intro'); if (v) v.remove(); return; }
    collerPonctuation();
    gravuresAnimees();
    scene();
    var c = couverture();
    ScrollTrigger.sort && ScrollTrigger.sort();
    ScrollTrigger.refresh();
    intro(lenis, c).then(function () { if (c.paused()) c.play(); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(demarrer, demarrer); else demarrer();
})();
