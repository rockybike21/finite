// Invitation landing page: shows who invited you and lets you open Oraforth or download it.
// Nothing is accepted here: accepting always happens inside Oraforth, signed in, with an explicit tap.
(function () {
  const cfg = window.FINITE_CONFIG || {};
  const card = document.getElementById('card');
  const token = ((location.pathname.match(/\/invite\/([A-Za-z0-9]{40,100})/) || [])[1]
    || new URLSearchParams(location.search).get('t') || '').toLowerCase();

  // All text goes through textContent: names and descriptions are user-written.
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
    for (const k of kids) if (k != null) n.append(k);
    return n;
  }
  function show(...nodes) { card.replaceChildren(...nodes); }
  function initials(name) {
    const p = String(name || '?').trim().split(/\s+/);
    return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
  }
  function actions() {
    const a = el('div', { class: 'actions' },
      el('a', { class: 'btn primary', href: `finite://invite/${token}` }, 'Open in Oraforth'));
    if (cfg.downloadUrl && /^https:\/\//.test(cfg.downloadUrl)) a.append(el('a', { class: 'btn', href: cfg.downloadUrl, rel: 'noopener' }, 'Get Oraforth for Windows'));
    a.append(el('p', { class: 'small' }, "Don't have Oraforth yet? Install it, create a free account, then open this link again. Your invitation will be waiting."));
    return a;
  }
  function unavailable(text) {
    show(el('h1', null, 'This invitation has ended'), el('p', null, text || 'Ask your friend to send you a new link.'));
  }

  if (!token) return unavailable("This link isn't complete. Check that you copied all of it.");
  if (!/^https:\/\//.test(cfg.supabaseUrl || '') || !cfg.supabaseAnonKey) {
    return show(el('h1', null, "You're invited to Oraforth"), el('p', null, 'Open this invitation in the Oraforth app.'), actions());
  }

  fetch(`${cfg.supabaseUrl}/rest/v1/rpc/preview_invite`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_token: token }),
  })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((rows) => {
      const p = rows && rows[0];
      if (!p || p.status !== 'ok') return unavailable();
      const avatar = p.inviter_avatar && /^https:\/\//.test(p.inviter_avatar)
        ? el('img', { class: 'avatar', src: p.inviter_avatar, alt: '' })
        : el('div', { class: 'avatar', 'aria-hidden': 'true' }, initials(p.inviter_name));
      const who = `${p.inviter_name} (@${p.inviter_username})`;
      if (p.kind === 'circle') {
        show(avatar,
          el('h1', null, `Join ${p.circle_name} on Oraforth`),
          el('p', null, `${who} invited you · ${p.member_count} member${p.member_count === 1 ? '' : 's'}`),
          p.circle_description ? el('div', { class: 'desc' }, p.circle_description) : null,
          el('p', { class: 'small' }, "I've invited you to join my circle on Oraforth. Set boundaries, challenge your friends, and make time for life."),
          el('p', { class: 'small' }, 'Members see your name and @username. Your activity stays private unless you choose to share it.'),
          actions());
      } else {
        show(avatar,
          el('h1', null, `${p.inviter_name} invited you to Oraforth`),
          el('p', null, `@${p.inviter_username}`),
          el('p', { class: 'small' }, "Join me on Oraforth. Let's build better digital habits together."),
          actions());
      }
    })
    .catch(() => show(el('h1', null, "You're invited to Oraforth"), el('p', null, "We couldn't load the details right now, but you can still open it in Oraforth."), actions()));
})();
