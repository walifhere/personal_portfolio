/* Walif's Voyage: shared behaviour */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var openDlg = function (d) { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); };

  /* ---------- Toast ---------- */
  var toast = document.createElement("div");
  toast.className = "toast"; toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  var toastTimer;
  function say(msg) {
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }

  /* ---------- Navigation ---------- */
  var header = $(".site-header"), menuBtn = $("#menuBtn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }
  function closeMenu() {
    header.classList.remove("nav-open");
    if (menuBtn) { menuBtn.setAttribute("aria-expanded", "false"); menuBtn.setAttribute("aria-label", "Open menu"); }
  }
  $$("#navLinks a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  var subs = $$(".has-sub");
  subs.forEach(function (sub) {
    var btn = $(".sub-toggle", sub);
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !sub.classList.contains("open");
      subs.forEach(function (s) { s.classList.remove("open"); $(".sub-toggle", s).setAttribute("aria-expanded", "false"); });
      sub.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", function () {
    subs.forEach(function (s) { s.classList.remove("open"); $(".sub-toggle", s).setAttribute("aria-expanded", "false"); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { subs.forEach(function (s) { s.classList.remove("open"); }); closeMenu(); }
  });

  /* ---------- Copy email ---------- */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { say("Email address copied"); }, function () { say(text); });
      } else { say(text); }
    });
  });

  /* ---------- Get Blessed video ---------- */
  var bd = $("#blessDialog");
  if (bd) {
    var bv = $("#blessVideo"), bf = $("#blessFoot");
    var closeBless = function () { bv.pause(); if (bd.open) bd.close(); };
    $$("[data-bless]").forEach(function (b) {
      b.addEventListener("click", function () {
        closeMenu();
        bf.textContent = "Stay for the whole thing. It counts.";
        openDlg(bd);
        try { bv.currentTime = 0; } catch (e) { /* not ready */ }
        var p = bv.play();
        if (p && p.catch) p.catch(function () { bf.textContent = "Press play to receive your blessing."; });
      });
    });
    $("#blessClose").addEventListener("click", closeBless);
    bd.addEventListener("click", function (e) { if (e.target === bd) closeBless(); });
    bd.addEventListener("close", function () { bv.pause(); });
    bv.addEventListener("ended", function () { bf.textContent = "You have been blessed. Go in peace."; });
  }

  /* ---------- ID card: flip, and open from the intro ---------- */
  $$(".idflip").forEach(function (card) {
    var scope = card.closest(".idwrap");
    var flip = function () { card.classList.toggle("is-back"); };
    card.addEventListener("click", flip);
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
    var fb = scope && $("[data-flip]", scope);
    if (fb) fb.addEventListener("click", flip);
  });
  var idd = $("#idDialog");
  if (idd) {
    $$("[data-open-id]").forEach(function (b) { b.addEventListener("click", function () { openDlg(idd); }); });
    $("#idClose").addEventListener("click", function () { idd.close(); });
    idd.addEventListener("click", function (e) { if (e.target === idd) idd.close(); });
  }

  /* ---------- Lightbox ---------- */
  var lb = $("#lightbox");
  if (lb) {
    var lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbCount = $("#lbCount"), items = $$("[data-lb]"), gi = 0, startX = null;
    var show = function () {
      var t = items[gi], img = $("img", t);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = t.getAttribute("data-caption") || "";
      lbCount.textContent = (gi + 1) + " of " + items.length;
    };
    var step = function (d) { gi = (gi + d + items.length) % items.length; show(); };
    items.forEach(function (t, i) {
      t.addEventListener("click", function () { gi = i; show(); openDlg(lb); $("#lbClose").focus(); });
    });
    var multi = items.length > 1;
    $("#lbPrev").hidden = !multi; $("#lbNext").hidden = !multi;
    $("#lbPrev").addEventListener("click", function () { step(-1); });
    $("#lbNext").addEventListener("click", function () { step(1); });
    $("#lbClose").addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-in") || e.target.classList.contains("lb-fig")) lb.close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.open || !multi) return;
      if (e.key === "ArrowLeft") step(-1); else if (e.key === "ArrowRight") step(1);
    });
    lb.addEventListener("touchstart", function (e) { startX = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (startX === null || !multi) return;
      var dx = e.changedTouches[0].clientX - startX; startX = null;
      if (Math.abs(dx) > 50) step(dx > 0 ? -1 : 1);
    }, { passive: true });
  }

  /* ---------- About tabs (small screens) ---------- */
  var tabs = $$(".tabs button");
  if (tabs.length) {
    var cards = $$(".about .card");
    var pick = function (i) {
      tabs.forEach(function (b, k) { b.setAttribute("aria-selected", String(k === i)); });
      cards.forEach(function (c, k) { c.classList.toggle("is-on", k === i); });
    };
    tabs.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); });
    pick(0);
  }

  /* ---------- Memes viewer ---------- */
  var mview = $("#mview");
  if (mview) {
    var thumbs = $$(".thumb"), mi = 0, mimg = $("img", mview), mcount = $("#mcount");
    var seen = {};
    var setMeme = function (i) {
      mi = (i + thumbs.length) % thumbs.length;
      var t = thumbs[mi];
      mimg.src = t.getAttribute("data-src"); mimg.alt = t.getAttribute("data-alt");
      mview.classList.toggle("is-open", !!seen[mi]);
      mview.setAttribute("aria-label", seen[mi] ? "Meme " + (mi + 1) : "Tap to unblur meme " + (mi + 1));
      thumbs.forEach(function (x, k) { x.setAttribute("aria-current", String(k === mi)); });
      mcount.textContent = (mi + 1) + " of " + thumbs.length;
    };
    mview.addEventListener("click", function () {
      seen[mi] = true; mview.classList.add("is-open");
      thumbs[mi].classList.add("seen");
      mview.setAttribute("aria-label", "Meme " + (mi + 1));
    });
    thumbs.forEach(function (t, i) { t.addEventListener("click", function () { setMeme(i); }); });
    $("#mPrev").addEventListener("click", function () { setMeme(mi - 1); });
    $("#mNext").addEventListener("click", function () { setMeme(mi + 1); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") setMeme(mi - 1); else if (e.key === "ArrowRight") setMeme(mi + 1);
    });
    setMeme(0);
  }

  /* ---------- Favourites: channels ---------- */
  var chans = $$(".chan button");
  if (chans.length) {
    var panels = $$(".panel"), links = $$('.submenu a[href*="favourites.html#"]');
    var names = chans.map(function (b) { return b.getAttribute("data-chan"); });
    var go = function (name, push) {
      if (names.indexOf(name) < 0) name = names[0];
      chans.forEach(function (b) { var on = b.getAttribute("data-chan") === name; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
      panels.forEach(function (p) { p.classList.toggle("is-on", p.id === "p-" + name); });
      links.forEach(function (a) { a.classList.toggle("is-on", a.getAttribute("href").split("#")[1] === name); });
      if (push && history.replaceState) history.replaceState(null, "", "#" + name);
    };
    chans.forEach(function (b, i) {
      b.addEventListener("click", function () { go(b.getAttribute("data-chan"), true); });
      b.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = chans[(i + d + chans.length) % chans.length];
        n.focus(); go(n.getAttribute("data-chan"), true);
      });
    });
    window.addEventListener("hashchange", function () { go(location.hash.slice(1), false); });
    go(location.hash.slice(1), false);
  }

  /* Music */
  var tt = $(".turntable");
  if (tt) {
    var rows = $$(".tl button"), npTitle = $("#npTitle"), vl = $("#vlabelTxt"), yt = $("#ytLink"), pp = $("#playPause"), trk = $(".tracks");
    var pick2 = function (b) {
      rows.forEach(function (r) { r.setAttribute("aria-current", String(r === b)); });
      var t = b.getAttribute("data-title");
      npTitle.textContent = t; vl.textContent = t;
      yt.href = "https://www.youtube.com/results?search_query=" + encodeURIComponent(t);
      tt.classList.remove("paused"); trk.classList.remove("paused");
      pp.textContent = "Pause the record"; pp.setAttribute("aria-pressed", "true");
    };
    rows.forEach(function (b) { b.addEventListener("click", function () { pick2(b); }); });
    pp.addEventListener("click", function () {
      var paused = tt.classList.toggle("paused");
      trk.classList.toggle("paused", paused);
      pp.textContent = paused ? "Spin the record" : "Pause the record";
      pp.setAttribute("aria-pressed", String(!paused));
    });
    pick2(rows[0]);
  }

  /* Books */
  var books = $$(".book");
  if (books.length) {
    var dm = $("#bookMeta"), dt = $("#bookTitle"), db = $("#bookBy"), dd = $("#bookWhy"), dr = $("#bookRate");
    var sel = function (b) {
      books.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      dm.textContent = b.getAttribute("data-meta"); dt.textContent = b.getAttribute("data-title");
      db.textContent = b.getAttribute("data-by"); dd.textContent = b.getAttribute("data-why");
      var r = parseFloat(b.getAttribute("data-rate"));
      dr.querySelector("i").style.setProperty("--w", (r * 10) + "%");
      dr.querySelector("b").textContent = r.toFixed(1);
    };
    books.forEach(function (b) { b.addEventListener("click", function () { sel(b); }); });
    sel(books[1] || books[0]);
  }
})();
