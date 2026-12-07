// /invite/<token> on hosts without rewrites -> /invite/?t=<token>; anything else -> home.
(function () {
  var m = location.pathname.match(/\/invite\/([A-Za-z0-9]{40,100})\/?$/);
  location.replace(m ? '/invite/?t=' + m[1] : '/');
})();
