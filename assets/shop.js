/* متجر شمس النيل — منطق مشترك */
var SHOP = (function () {
  var DATA = null, KEY = 'shams_cart_v1';
  var FORM = 'https://script.google.com/macros/s/AKfycbx278OjIN86hqEsf5VQKZEYnmzR_diowD6TLsgbaK6A3Q3LTC0LqWzqkdyNPZa_eFKm/exec';
  var WA = '201111201009';

  function load() {
    if (DATA) return Promise.resolve(DATA);
    return fetch('products.json?v=' + Math.floor(Date.now() / 300000))
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = d; return d; });
  }
  function byId(id) {
    return (DATA.products || []).filter(function (p) { return p.id === id; })[0] || null;
  }
  function fmt(n) {
    if (n == null) return 'السعر عند الطلب';
    return Number(n).toLocaleString('en-US');
  }
  function money(n) { return fmt(n) + ' ج.م'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---- cart ---- */
  function cart() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function save(c) { localStorage.setItem(KEY, JSON.stringify(c)); paintBadge(); }
  function add(id, qty) {
    var c = cart(), hit = false;
    for (var i = 0; i < c.length; i++) if (c[i].id === id) { c[i].qty += (qty || 1); hit = true; }
    if (!hit) c.push({ id: id, qty: qty || 1 });
    save(c);
  }
  function setQty(id, qty) {
    var c = cart();
    for (var i = 0; i < c.length; i++) if (c[i].id === id) c[i].qty = Math.max(0, qty);
    c = c.filter(function (x) { return x.qty > 0; });
    save(c);
  }
  function remove(id) { save(cart().filter(function (x) { return x.id !== id; })); }
  function count() { return cart().reduce(function (a, x) { return a + x.qty; }, 0); }
  function lines() {
    return cart().map(function (x) {
      var p = byId(x.id);
      return p ? { p: p, qty: x.qty, sum: p.price ? p.price * x.qty : null } : null;
    }).filter(Boolean);
  }
  function total() {
    var t = 0, open = false;
    lines().forEach(function (l) { if (l.sum == null) open = true; else t += l.sum; });
    return { total: t, hasQuote: open };
  }
  function orderText(extra) {
    var ls = lines(), out = ['طلب من متجر شمس النيل'];
    ls.forEach(function (l) {
      out.push('• ' + l.p.name + ' (' + l.p.model + ') × ' + l.qty + ' = ' + (l.sum == null ? 'السعر عند الطلب' : money(l.sum)));
    });
    var t = total();
    out.push('الإجمالي: ' + money(t.total) + (t.hasQuote ? ' + أصناف بسعر الطلب' : ''));
    if (extra) out.push(extra);
    return out.join('\n');
  }
  function waHref(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }

  function paintBadge() {
    var els = document.querySelectorAll('[data-cart-count]');
    var n = count();
    for (var i = 0; i < els.length; i++) els[i].textContent = n ? '(' + n + ')' : '';
  }

  function submitOrder(payload) {
    var body = new URLSearchParams();
    Object.keys(payload).forEach(function (k) { body.append(k, payload[k]); });
    body.append('page', location.pathname);
    return fetch(FORM, { method: 'POST', body: body.toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || j.ok !== true) throw new Error('bad'); return j; });
  }

  return {
    load: load, byId: byId, money: money, fmt: fmt, esc: esc,
    cart: cart, add: add, setQty: setQty, remove: remove, count: count,
    lines: lines, total: total, orderText: orderText, waHref: waHref,
    paintBadge: paintBadge, submitOrder: submitOrder, WA: WA
  };
})();
