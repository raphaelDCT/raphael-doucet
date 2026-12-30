/* Écrans de secours animés — Raphaël Doucet Photographie
   1. Une photo ne se charge pas : nouvel essai avec la photo d'origine, puis cadre animé « Photo indisponible ».
   2. La page ne s'affiche pas (page restée vide) : écran animé avec « Recharger la page ».
   3. La connexion internet coupe : petit bandeau animé, qui disparaît au retour de la connexion.
   Pour voir chaque écran : ajouter ?test-secours=page, ?test-secours=image ou ?test-secours=hors-ligne à l'adresse. */
(function () {
  if (window.__rdSecours) return; window.__rdSecours = true;

  var en = false;
  try { var s = localStorage.getItem('rd-lang'); en = s ? s === 'en' : /^en/i.test((navigator.languages && navigator.languages[0]) || navigator.language || ''); } catch (e) {}
  var T = en ? {
    imgTxt: 'Photo unavailable',
    k: 'Display issue', t1: 'A small hiccup', t2: 'during development.',
    p: 'This page didn’t display properly. Reloading usually fixes it. If it keeps happening, let me know.',
    re: 'Reload the page', home: 'Back to home', contact: 'Report it',
    off: 'Connection lost — retrying…', on: 'Back online'
  } : {
    imgTxt: 'Photo indisponible',
    k: 'Souci d’affichage', t1: 'Un petit raté', t2: 'au développement.',
    p: 'Cette page ne s’est pas affichée correctement. La recharger règle presque toujours le problème. Si ça continue, prévenez-moi.',
    re: 'Recharger la page', home: 'Retour à l’accueil', contact: 'Me le signaler',
    off: 'Connexion perdue — nouvel essai…', on: 'Connexion rétablie'
  };

  var css = '' +
    '.rds-ov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;background:rgba(244,241,234,.96);font-family:Geist,system-ui,-apple-system,"Segoe UI",sans-serif;color:#151514;animation:rdsFade .5s ease both}' +
    '.rds-c{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:center;max-width:1040px;width:100%}' +
    '.rds-k{font-family:"Geist Mono",ui-monospace,monospace;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#5F5B54}' +
    '.rds-t{margin:14px 0 0;font-family:"Instrument Serif","Times New Roman",Georgia,serif;font-weight:400;font-size:clamp(40px,5.6vw,76px);line-height:.98}' +
    '.rds-t em{color:#5F5B54}' +
    '.rds-p{margin:18px 0 0;max-width:420px;font-size:16px;line-height:1.55;color:#3E3B36}' +
    '.rds-bs{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}' +
    '.rds-b{display:inline-flex;align-items:center;gap:10px;height:46px;padding:0 20px;border:1px solid #151514;background:transparent;color:#151514;font:inherit;font-size:15px;text-decoration:none;cursor:pointer;transition:background .25s,color .25s}' +
    '.rds-b.pl{background:#151514;color:#F4F1EA}.rds-b:hover{background:#151514;color:#F4F1EA}.rds-b.pl:hover{background:#3E3B36}' +
    '.rds-b .rds-r{display:inline-block;transition:transform .5s cubic-bezier(.2,.7,.2,1)}.rds-b:hover .rds-r{transform:rotate(-180deg)}' +
    '.rds-c>div:first-child>*{animation:rdsUp .8s cubic-bezier(.2,.7,.2,1) both}.rds-c>div:first-child>:nth-child(2){animation-delay:.08s}.rds-c>div:first-child>:nth-child(3){animation-delay:.16s}.rds-c>div:first-child>:nth-child(4){animation-delay:.24s}' +
    /* Pellicule qui se développe */
    '.rds-v{position:relative;aspect-ratio:3/2;border:1px solid #D8D3C9;background:#EDE9E0;overflow:hidden;animation:rdsUp 1s cubic-bezier(.2,.7,.2,1) .1s both}' +
    '.rds-v::before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,#E4DFD4 0%,#C9C2B4 35%,#8E877B 60%,#C9C2B4 80%,#E4DFD4 100%);background-size:260% 100%;filter:blur(10px);opacity:.75;animation:rdsDev 3.6s ease-in-out infinite}' +
    '.rds-v::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(21,21,20,.05) 0 1px,transparent 1px 3px);mix-blend-mode:multiply;animation:rdsGrain .25s steps(2) infinite}' +
    '.rds-co{position:absolute;width:22px;height:22px;border:0 solid #151514;z-index:2}' +
    '.rds-co.a{top:14px;left:14px;border-top-width:1.5px;border-left-width:1.5px}.rds-co.b{top:14px;right:14px;border-top-width:1.5px;border-right-width:1.5px}' +
    '.rds-co.c{bottom:14px;left:14px;border-bottom-width:1.5px;border-left-width:1.5px}.rds-co.d{bottom:14px;right:14px;border-bottom-width:1.5px;border-right-width:1.5px}' +
    '.rds-sp{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;z-index:2;animation:rdsTurn 2.4s cubic-bezier(.6,0,.3,1) infinite}' +
    '.rds-in{position:absolute;left:48px;right:48px;bottom:19px;z-index:2;display:flex;justify-content:space-between;font-family:"Geist Mono",ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#3E3B36}' +
    '.rds-in i{display:inline-block;width:7px;height:7px;margin-right:7px;border-radius:50%;background:#B4442E;animation:rdsBlink 1.4s steps(1) infinite}' +
    /* Photo indisponible */
    'img.rds-img{object-fit:cover;background:#EDE9E0}' +
    /* Bandeau hors ligne */
    '.rds-off{position:fixed;left:50%;bottom:22px;z-index:2147483001;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:12px 18px;background:#151514;color:#F4F1EA;font-family:Geist,system-ui,sans-serif;font-size:14px;box-shadow:0 14px 40px rgba(21,21,20,.22);animation:rdsToast .5s cubic-bezier(.2,.7,.2,1) both}' +
    '.rds-off.ok{background:#2F4A3A}' +
    '.rds-off b{display:inline-flex;gap:4px}.rds-off b i{width:5px;height:5px;border-radius:50%;background:currentColor;animation:rdsDot 1.2s ease-in-out infinite}.rds-off b i:nth-child(2){animation-delay:.15s}.rds-off b i:nth-child(3){animation-delay:.3s}' +
    '.rds-off.ok b{display:none}' +
    '@keyframes rdsFade{from{opacity:0}to{opacity:1}}' +
    '@keyframes rdsUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '@keyframes rdsDev{0%{background-position:100% 0;opacity:.45}50%{opacity:.85}100%{background-position:0 0;opacity:.45}}' +
    '@keyframes rdsGrain{to{transform:translateY(1px)}}' +
    '@keyframes rdsTurn{to{transform:rotate(360deg)}}' +
    '@keyframes rdsBlink{50%{opacity:0}}' +
    '@keyframes rdsToast{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}' +
    '@keyframes rdsDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}' +
    '@media (max-width:760px){.rds-c{grid-template-columns:1fr}.rds-v{order:-1}}' +
    '@media (prefers-reduced-motion:reduce){.rds-ov,.rds-ov *,.rds-ov *::before,.rds-ov *::after,.rds-v::before,.rds-v::after,.rds-off,.rds-off *{animation:none!important;transition:none!important}}';

  function styles() {
    if (document.getElementById('rds-css')) return;
    var st = document.createElement('style'); st.id = 'rds-css'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* Diaphragme qui tourne (SVG) */
  var DIAPH = '<svg class="rds-sp" viewBox="0 0 64 64" fill="none" stroke="#151514" stroke-width="1.5" aria-hidden="true"><circle cx="32" cy="32" r="30"/>' +
    '<path d="M32 2 L45 27 M62 32 L37 45 M32 62 L19 37 M2 32 L27 19 M53 11 L40 39 M53 53 L25 40 M11 53 L24 25 M11 11 L39 24"/></svg>';

  /* 1. Photo qui ne se charge pas */
  function placeholder(w, h) {
    w = w || 1500; h = h || 1000;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#EDE9E0"/><stop offset=".5" stop-color="#DDD7CB"/><stop offset="1" stop-color="#EDE9E0"/>' +
      '<animateTransform attributeName="gradientTransform" type="translate" from="-1 0" to="1 0" dur="2.4s" repeatCount="indefinite"/></linearGradient></defs>' +
      '<rect width="100%" height="100%" fill="#EDE9E0"/><rect width="100%" height="100%" fill="url(#g)"/>' +
      '<g transform="translate(' + (w / 2) + ' ' + (h / 2 - 22) + ')" fill="none" stroke="#5F5B54" stroke-width="2">' +
      '<g><circle r="26"/><path d="M0 -26 L11 -4 M26 0 L4 11 M0 26 L-11 4 M-26 0 L-4 -11"/>' +
      '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="6s" repeatCount="indefinite"/></g></g>' +
      '<text x="50%" y="' + (h / 2 + 34) + '" text-anchor="middle" font-family="Geist Mono, ui-monospace, monospace" font-size="' + Math.max(14, Math.round(w / 60)) + '" letter-spacing="3" fill="#5F5B54">' + T.imgTxt.toUpperCase() + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function imgFail(img) {
    if (!img || img.tagName !== 'IMG' || img.classList.contains('rds-img')) return;
    var src = img.currentSrc || img.src || '';
    if (!src || src.indexOf('data:') === 0) return;
    /* Premier raté : on réessaie avec la photo d'origine (sans la version légère) */
    if (!img.dataset.rdsEssai && (img.getAttribute('srcset') || /\/images\/m\//.test(src))) {
      img.dataset.rdsEssai = '1';
      img.removeAttribute('srcset'); img.removeAttribute('sizes');
      var o = img.getAttribute('src') || '';
      if (/\/images\/m\//.test(o)) img.setAttribute('src', o.replace('/images/m/', '/images/'));
      else { img.setAttribute('src', ''); img.setAttribute('src', o); }
      return;
    }
    var w = img.naturalWidth || img.width * 2 || 1500, h = img.naturalHeight || img.height * 2 || 1000;
    if (!img.naturalWidth && img.width && img.height) { w = img.width * 2; h = img.height * 2; }
    img.classList.add('rds-img');
    img.removeAttribute('srcset'); img.removeAttribute('sizes');
    img.setAttribute('alt', (img.getAttribute('alt') || '') ? img.getAttribute('alt') : T.imgTxt);
    img.src = placeholder(Math.round(w), Math.round(h));
  }
  window.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG') { styles(); imgFail(t); } }, true);
  /* Photos ratées avant le chargement de ce fichier */
  (window.__rdImgErr || []).forEach(function (i) { styles(); imgFail(i); }); window.__rdImgErr = { push: function (i) { styles(); imgFail(i); } };

  /* 2. Page restée vide */
  function pageOk() {
    var b = document.body; if (!b) return false;
    var main = document.querySelector('main, .page-main, x-dc');
    var txt = (b.innerText || '').replace(/\s+/g, ' ').trim();
    return txt.length > 60 && (!main || (main.innerText || '').trim().length > 20 || main.querySelector('img,video,iframe'));
  }
  function showPage() {
    if (document.querySelector('.rds-ov')) return;
    styles();
    var ov = document.createElement('div'); ov.className = 'rds-ov'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-labelledby', 'rds-t');
    ov.innerHTML = '<div class="rds-c"><div>' +
      '<div class="rds-k">' + T.k + '</div>' +
      '<h1 class="rds-t" id="rds-t">' + T.t1 + ' <em>' + T.t2 + '</em></h1>' +
      '<p class="rds-p">' + T.p + '</p>' +
      '<div class="rds-bs"><button type="button" class="rds-b pl" data-rds="re">' + T.re + ' <span class="rds-r" aria-hidden="true">↻</span></button>' +
      '<a class="rds-b" href="/">' + T.home + '</a><a class="rds-b" href="/contact.html">' + T.contact + '</a></div>' +
      '</div><div class="rds-v" aria-hidden="true"><span class="rds-co a"></span><span class="rds-co b"></span><span class="rds-co c"></span><span class="rds-co d"></span>' + DIAPH +
      '<div class="rds-in"><span><i></i>DEV</span><span>' + (en ? 'Developing…' : 'Développement…') + '</span></div></div></div>';
    ov.querySelector('[data-rds="re"]').addEventListener('click', function () { location.reload(); });
    document.body.appendChild(ov);
  }
  function watchPage() {
    if (/\/404(\.html)?$/.test(location.pathname)) return;
    setTimeout(function () { if (!pageOk()) setTimeout(function () { if (!pageOk()) showPage(); }, 3000); }, 5000);
  }
  if (document.readyState === 'complete') watchPage(); else window.addEventListener('load', watchPage);

  /* 3. Connexion perdue */
  var toast = null, tHide = null;
  function off() {
    styles(); clearTimeout(tHide);
    if (!toast) { toast = document.createElement('div'); toast.className = 'rds-off'; toast.setAttribute('role', 'status'); document.body.appendChild(toast); }
    toast.classList.remove('ok'); toast.innerHTML = '<b aria-hidden="true"><i></i><i></i><i></i></b><span>' + T.off + '</span>';
  }
  function on() {
    if (!toast) return;
    toast.classList.add('ok'); toast.innerHTML = '<b></b><span>' + T.on + '</span>';
    tHide = setTimeout(function () { if (toast) { toast.remove(); toast = null; } }, 2500);
  }
  window.addEventListener('offline', off);
  window.addEventListener('online', on);

  /* Mode démonstration : ?test-secours=page | image | hors-ligne */
  var m = /[?&]test-secours=([a-z-]+)/.exec(location.search);
  if (m) {
    var go = function () {
      if (m[1] === 'page') showPage();
      else if (m[1] === 'hors-ligne') { off(); }
      else if (m[1] === 'image') { styles(); document.querySelectorAll('img').forEach(function (i) { i.dataset.rdsEssai = '1'; imgFail(i); }); }
    };
    if (document.readyState === 'complete') setTimeout(go, 800); else window.addEventListener('load', function () { setTimeout(go, 1500); });
  }
})();
