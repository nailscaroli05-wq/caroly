/*
 * app.js — Catálogo de Carolí: servicios, productos, pedido y WhatsApp.
 * Sin dependencias. Los datos están en data.js. El sitio no envía nada por sí mismo:
 * arma el mensaje y el visitante decide si lo envía por WhatsApp.
 */
(function () {
  "use strict";

  var B = window.CAROLI, SERVICES = window.CAROLI_SERVICES || [], PRODUCTS = window.CAROLI_PRODUCTS || [];
  var KEY = "caroli-pedido", MAX = 99;
  var byId = {};
  PRODUCTS.forEach(function (p) { byId[p.id] = p; });

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function money(n) { return B.currency + n.toFixed(2); }
  function waUrl(text) { return "https://wa.me/" + B.whatsapp + "?text=" + encodeURIComponent(text); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }

  /* ── Pedido (se guarda solo mientras la pestaña esté abierta) ── */
  var cart = load();
  function load() {
    try {
      var d = JSON.parse(sessionStorage.getItem(KEY) || "[]");
      return Array.isArray(d) ? d.filter(function (i) { return i && byId[i.id] && i.qty >= 1 && i.qty <= MAX; })
        .map(function (i) { return { id: i.id, qty: Math.floor(i.qty) }; }) : [];
    } catch (e) { return []; }
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* sin almacenamiento */ } }
  function units() { return cart.reduce(function (n, i) { return n + i.qty; }, 0); }
  function add(id, qty) {
    var f = cart.filter(function (i) { return i.id === id; })[0];
    if (f) f.qty = Math.min(MAX, f.qty + qty); else cart.push({ id: id, qty: Math.min(MAX, qty) });
    save(); renderCart();
  }
  function setQty(id, qty) {
    if (qty < 1) cart = cart.filter(function (i) { return i.id !== id; });
    else cart.forEach(function (i) { if (i.id === id) i.qty = Math.min(MAX, qty); });
    save(); renderCart();
  }
  // Total solo de productos con precio; los que no lo tienen se cotizan por WhatsApp.
  function totals() {
    var total = 0, pending = false;
    cart.forEach(function (i) {
      var p = byId[i.id];
      if (p.price === null) pending = true; else total += Math.round(p.price * 100) * i.qty;
    });
    return { cents: total, pending: pending };
  }
  function orderMessage() {
    var t = totals();
    var out = ["Hola, quiero hacer un pedido de Carolí.", "", "Mi pedido:"];
    cart.forEach(function (i) {
      var p = byId[i.id];
      out.push("- " + p.name + " — Cantidad: " + i.qty + " — " + (p.price === null ? "precio por confirmar" : money(p.price) + " c/u"));
    });
    out.push("", "Total de unidades: " + units());
    if (t.cents > 0) out.push((t.pending ? "Subtotal estimado (sin los productos por confirmar): " : "Total estimado: ") + money(t.cents / 100));
    out.push("", "Quisiera confirmar disponibilidad, forma de pago y entrega.",
      "(Esto es una solicitud, no un pedido confirmado.)", "", "Gracias.");
    return out.join("\n");
  }
  function appointmentMessage(service) {
    return "Hola, quiero agendar una cita en Carolí Nails" + (service ? " para: " + service + "." : ".") +
      "\n¿Qué día y hora tienen disponibles? Gracias.";
  }

  /* ── Servicios ── */
  function renderServices() {
    var ul = $("service-list");
    SERVICES.forEach(function (s) {
      var li = el("li", "service");
      li.appendChild(el("h3", "", s.name));
      li.appendChild(el("p", "service-detail", s.detail));
      li.appendChild(el("p", "service-text", s.text));
      var a = el("a", "btn btn-ghost", "Agendar este servicio");
      a.href = waUrl(appointmentMessage(s.name + " (" + s.detail + ")"));
      a.target = "_blank"; a.rel = "noopener";
      li.appendChild(a);
      ul.appendChild(li);
    });
  }

  /* ── Productos ── */
  var filter = "Todos";
  function renderFilters() {
    var cats = ["Todos"];
    PRODUCTS.forEach(function (p) { if (cats.indexOf(p.category) < 0) cats.push(p.category); });
    var box = $("filters");
    cats.forEach(function (c) {
      var b = el("button", "chip" + (c === filter ? " is-on" : ""), c);
      b.type = "button";
      b.setAttribute("aria-pressed", c === filter ? "true" : "false");
      b.addEventListener("click", function () {
        filter = c;
        Array.prototype.forEach.call(box.children, function (x) {
          var on = x.textContent === c;
          x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        renderProducts();
      });
      box.appendChild(b);
    });
  }
  function renderProducts() {
    var grid = $("product-grid");
    grid.textContent = "";
    PRODUCTS.filter(function (p) { return filter === "Todos" || p.category === filter; }).forEach(function (p) {
      var li = el("li", "card");
      var fig = el("div", "card-media");
      var img = document.createElement("img");
      img.src = p.image; img.alt = p.alt; img.width = 800; img.height = 800;
      img.loading = "lazy"; img.decoding = "async";
      fig.appendChild(img);
      fig.appendChild(el("span", "card-tag", p.category));
      li.appendChild(fig);
      var body = el("div", "card-body");
      body.appendChild(el("h3", "card-title", p.name));
      body.appendChild(el("p", "card-desc", p.description));
      body.appendChild(el("p", "card-price", p.price === null ? "Precio a consultar" : money(p.price)));
      var b = el("button", "btn btn-primary btn-block", "Agregar al pedido");
      b.type = "button";
      b.setAttribute("aria-label", "Agregar " + p.name + " al pedido");
      b.addEventListener("click", function () {
        add(p.id, 1);
        toast(p.name + " agregado. Llevas " + plural(units(), "producto", "productos") + ".");
      });
      body.appendChild(b);
      li.appendChild(body);
      grid.appendChild(li);
    });
  }

  /* ── Panel del pedido ── */
  var dlg = $("order-dialog");
  function renderCart() {
    var n = units();
    $("cart-count").textContent = String(n);
    $("cart-count-sr").textContent = n ? ", " + plural(n, "producto", "productos") : ", vacío";
    $("cart-count").classList.toggle("has-items", n > 0);
    var has = cart.length > 0;
    $("order-empty").hidden = has;
    $("order-body").hidden = !has;
    var ul = $("order-list");
    ul.textContent = "";
    cart.forEach(function (i) {
      var p = byId[i.id];
      var li = el("li", "order-item");
      var img = document.createElement("img");
      img.src = p.image; img.alt = ""; img.width = 56; img.height = 56;
      li.appendChild(img);
      var info = el("div", "order-info");
      info.appendChild(el("p", "order-name", p.name));
      info.appendChild(el("p", "order-price", p.price === null ? "Precio por confirmar" : money(p.price) + " c/u · " + money(p.price * i.qty)));
      var step = el("div", "stepper");
      var minus = el("button", "stepper-btn", "−"); minus.type = "button";
      minus.setAttribute("aria-label", "Quitar una unidad de " + p.name);
      var q = el("span", "stepper-qty", String(i.qty)); q.setAttribute("aria-live", "polite");
      var plus = el("button", "stepper-btn", "+"); plus.type = "button";
      plus.setAttribute("aria-label", "Agregar una unidad de " + p.name);
      minus.addEventListener("click", function () { setQty(p.id, i.qty - 1); });
      plus.addEventListener("click", function () { setQty(p.id, i.qty + 1); });
      step.appendChild(minus); step.appendChild(q); step.appendChild(plus);
      info.appendChild(step);
      li.appendChild(info);
      var rm = el("button", "btn-remove", "Quitar"); rm.type = "button";
      rm.setAttribute("aria-label", "Quitar " + p.name + " del pedido");
      rm.addEventListener("click", function () { setQty(p.id, 0); });
      li.appendChild(rm);
      ul.appendChild(li);
    });
    var t = totals();
    $("order-total").textContent = t.cents > 0 ? money(t.cents / 100) : "Por confirmar";
    $("order-total-label").textContent = t.cents > 0 && t.pending ? "Subtotal estimado" : "Total estimado";
    $("order-pending").hidden = !(t.cents > 0 && t.pending);
  }
  function openOrder() {
    renderCart();
    $("order-feedback").textContent = "";
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function closeOrder() { if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open"); }
  var downOnBackdrop = false;
  dlg.addEventListener("mousedown", function (e) { downOnBackdrop = e.target === dlg; });
  dlg.addEventListener("click", function (e) { if (e.target === dlg && downOnBackdrop) closeOrder(); });
  $("cart-btn").addEventListener("click", openOrder);
  $("order-close").addEventListener("click", closeOrder);
  $("order-keep").addEventListener("click", closeOrder);
  $("order-go").addEventListener("click", function () {
    closeOrder();
    $("productos").scrollIntoView({ behavior: "smooth" });
  });
  $("order-send").addEventListener("click", function () {
    if (!cart.length) return;
    window.open(waUrl(orderMessage()), "_blank", "noopener");
    $("order-feedback").textContent = "Abriendo WhatsApp con tu pedido. Si no se abre, permite ventanas emergentes.";
  });
  $("order-clear").addEventListener("click", function () { cart = []; save(); renderCart(); });

  /* ── Aviso breve ── */
  var tt = null;
  function toast(text) {
    var t = $("toast");
    t.textContent = text;
    t.classList.add("is-on");
    clearTimeout(tt);
    tt = setTimeout(function () { t.classList.remove("is-on"); }, 3200);
  }

  /* ── Menú móvil ── */
  var menu = $("menu-btn"), nav = $("main-nav");
  menu.addEventListener("click", function () {
    var open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    menu.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) { nav.classList.remove("is-open"); menu.setAttribute("aria-expanded", "false"); }
  });

  /* ── Enlaces de contacto desde data.js (una sola fuente del número) ── */
  function wire(id, href) { var n = $(id); if (n) { n.href = href; n.target = "_blank"; n.rel = "noopener"; } }
  wire("hero-book", waUrl(appointmentMessage()));
  wire("contact-book", waUrl(appointmentMessage()));
  wire("contact-shop", waUrl("Hola, quiero consultar por los productos de Carolí."));
  wire("footer-wa", waUrl("Hola, quiero más información sobre Carolí."));
  wire("top-ig", B.instagram.url);
  wire("top-tt", B.tiktok.url);
  wire("footer-ig", B.instagram.url);
  wire("footer-tt", B.tiktok.url);
  var tel = $("footer-tel"); if (tel) tel.href = "tel:+" + B.whatsapp;

  /* ── Producto destacado de la portada ── */
  function initFeatured() {
    var p = byId[B.featuredId] || PRODUCTS[0];
    if (!p || !$("feat-name")) return;
    var words = p.name.split(" ");
    var first = words.slice(0, Math.ceil(words.length / 2)).join(" ");
    var rest = words.slice(Math.ceil(words.length / 2)).join(" ");
    var nm = $("feat-name");
    nm.textContent = first + " ";
    nm.appendChild(el("span", "", rest));
    $("feat-tag").textContent = B.featuredTagline || p.description;
    $("feat-price").textContent = p.price === null ? "Precio a consultar" : money(p.price);
    var img = $("feat-img"); img.src = p.image; img.alt = p.alt;
    $("feat-add").addEventListener("click", function () {
      add(p.id, 1);
      toast(p.name + " agregado. Llevas " + plural(units(), "producto", "productos") + ".");
    });
  }

  /* ── Carrusel de productos: flechas que desplazan el carril ── */
  function initCarousel() {
    var rail = $("product-grid");
    function by(dir) { rail.scrollBy({ left: dir * Math.max(240, rail.clientWidth * 0.8), behavior: "smooth" }); }
    $("car-prev").addEventListener("click", function () { by(-1); });
    $("car-next").addEventListener("click", function () { by(1); });
  }

  /* ── Efecto navideño (se activa con christmas: true en data.js) ── */
  function initChristmas() {
    if (!B.christmas) return;
    document.body.classList.add("xmas");
    var bar = $("xmas-bar");
    bar.textContent = "🎄 " + (B.christmasText || "¡Feliz Navidad!") + " 🎁";
    bar.hidden = false;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var box = $("snow");
    if (reduce || !box) return;
    var n = window.innerWidth < 640 ? 24 : 50;
    for (var i = 0; i < n; i++) {
      var s = el("span", "flake", i % 3 === 0 ? "❄" : "•");
      s.style.left = (Math.random() * 100).toFixed(1) + "%";
      s.style.fontSize = (8 + Math.random() * 14).toFixed(0) + "px";
      s.style.opacity = (0.7 + Math.random() * 0.3).toFixed(2);
      s.style.animationDuration = (8 + Math.random() * 10).toFixed(1) + "s";
      s.style.animationDelay = "-" + (Math.random() * 16).toFixed(1) + "s";
      s.style.setProperty("--drift", (Math.random() * 80 - 40).toFixed(0) + "px");
      box.appendChild(s);
    }
  }

  initChristmas();
  initFeatured();
  initCarousel();
  renderServices();
  renderFilters();
  renderProducts();
  renderCart();
})();
