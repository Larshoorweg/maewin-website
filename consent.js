/* Cookie choice for maewintrekking.com: a small banner with Accept and Decline.
   The choice is kept in the cookie mw_cc for 180 days and passed to Google Tag Manager (Consent Mode). */
(function(){
  var NAME = 'mw_cc', DAYS = 180;
  function saved(){ var m = document.cookie.match(/(?:^|; )mw_cc=v1\|(a[01])/); return m ? m[1] : null; }
  function gtag(){ (window.dataLayer = window.dataLayer || []).push(arguments); }
  function clearGa(){
    var host = location.hostname, parts = host.split('.');
    var domains = ['', host, '.' + host]; if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function(c){
      var n = c.trim().split('=')[0];
      if (/^_ga/.test(n) || n === '_gid' || /^_gat/.test(n)) domains.forEach(function(d){ document.cookie = n + '=; Max-Age=0; Path=/' + (d ? '; Domain=' + d : ''); });
    });
  }
  function choose(yes){
    document.cookie = NAME + '=v1|' + (yes ? 'a1' : 'a0') + '; Max-Age=' + DAYS * 86400 + '; Path=/; SameSite=Lax';
    gtag('consent', 'update', { analytics_storage: yes ? 'granted' : 'denied' });
    if (!yes) clearGa();
    close();
  }
  var el = null;
  function close(){ if (el) { el.remove(); el = null; } }
  function open(){
    if (el) return;
    if (!document.getElementById('mw-cc-css')) {
      var st = document.createElement('style'); st.id = 'mw-cc-css';
      st.textContent = '.mw-cc{position:fixed;z-index:1000;left:12px;right:12px;bottom:12px;max-width:560px;margin:0 auto;background:#fff;color:#26302A;border:1px solid #DDD6C6;border-radius:18px;box-shadow:0 18px 44px -18px rgba(31,38,32,.45);padding:18px;font-family:Poppins,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:15px;line-height:1.55;box-sizing:border-box}'
        + '.mw-cc p{margin:0 0 14px}.mw-cc a{color:#2F5D3A;font-weight:600;text-decoration:underline;text-underline-offset:3px}'
        + '.mw-cc-b{display:flex;gap:10px}.mw-cc-b button{flex:1;min-height:48px;border-radius:999px;border:2px solid #2F5D3A;font:inherit;font-weight:600;cursor:pointer}'
        + '.mw-cc-n{background:#fff;color:#2F5D3A}.mw-cc-y{background:#2F5D3A;color:#fff}.mw-cc button:focus-visible{outline:3px solid #E08A1E;outline-offset:3px}';
      document.head.appendChild(st);
    }
    el = document.createElement('div'); el.className = 'mw-cc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Cookie choices');
    el.innerHTML = '<p>We use cookies to keep this website working and, if you agree, to measure how it is used. Read our <a href="/cookie-policy/">Cookie Policy</a>.</p>'
      + '<div class="mw-cc-b"><button type="button" class="mw-cc-n">Decline</button><button type="button" class="mw-cc-y">Accept</button></div>';
    el.querySelector('.mw-cc-n').addEventListener('click', function(){ choose(false); });
    el.querySelector('.mw-cc-y').addEventListener('click', function(){ choose(true); });
    document.body.appendChild(el);
  }
  window.mwCookiePrefs = open;
  if (!saved()) { if (document.body) open(); else document.addEventListener('DOMContentLoaded', open); }
})();
