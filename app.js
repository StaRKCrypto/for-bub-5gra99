/* memories-app — plain JS, no build step. Content comes from data.js */
(function () {
  "use strict";

  var D = window.MEMORIES || {};
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  var herName = D.herName || "Her Name";
  var nick = (D.nickname || "").trim();
  var hisName = D.hisName || "";

  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  function isMonthOnly(s) {
    return /^\d{4}-\d{2}$/.test(String(s || "").trim());
  }
  function parseDate(s) {
    s = String(s || "").trim();
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    // month-only "YYYY-MM": sort at the end of that month
    var mm = /^(\d{4})-(\d{2})$/.exec(s);
    if (mm) return new Date(+mm[1], +mm[2], 0);
    return null;
  }
  function formatDate(s) {
    var d = parseDate(s);
    if (!d) return s || "";
    if (isMonthOnly(s)) return MONTHS[d.getMonth()] + " " + d.getFullYear();
    return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function brightClass(m) {
    return m && m.brighten ? " brighten" : "";
  }

  function fitClass(m) {
    return m && m.fit === "contain" ? " fit-contain" : "";
  }

  function focusStyle(m) {
    return m && m.focus ? ' style="object-position:' + esc(m.focus) + '"' : "";
  }

  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.1C.8 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.8 0 6 3.9 4.4 7.4C19.5 16.4 12 21 12 21z"/></svg>';
  var PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zm0-9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>';
  var ZOOM = '<span class="zoom-hint" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg></span>';

  /* ---------- intro ---------- */
  $("introTitle").textContent = "For " + herName;
  document.title = "For " + herName + " \u2665";
  if (nick) { $("introNick").textContent = "my " + nick; } else { $("introNick").hidden = true; }
  $("introLine").textContent = D.intro || "";
  $("introFrom").textContent = hisName ? "with love, " + hisName : "";

  var since = parseDate(D.togetherSince);
  if (since) {
    var today = new Date();
    today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var days = Math.max(0, Math.round((today - since) / 86400000));
    $("counter").hidden = false;
    countUp($("counterNum"), days);
  }

  function countUp(el, target) {
    if (reduceMotion || target === 0) { el.textContent = target.toLocaleString("en-IN"); return; }
    var start = null, dur = 1800;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-IN");
      if (p < 1) requestAnimationFrame(step);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 700);
  }

  /* ---------- timeline ---------- */
  function isExample(m) {
    return m.example === true || /^\s*example\b/i.test(m.title || "") || /placeholder-\d+\.svg$/i.test(m.photo || "");
  }
  var allMemories = (D.memories || []).slice();
  var realOnes = allMemories.filter(function (m) { return !isExample(m); });
  // Example placeholders stay only while the timeline has no real memories yet.
  var memories = (realOnes.length ? realOnes : allMemories).sort(function (a, b) {
    var da = parseDate(a.date), db = parseDate(b.date);
    return (da ? da.getTime() : 0) - (db ? db.getTime() : 0);
  });

  // Normalise: every memory gets a "media" list, whether it uses photo, video or media: [...]
  function mediaOf(m) {
    var arr = [];
    if (Array.isArray(m.media) && m.media.length) {
      arr = m.media.map(function (x) {
        if (typeof x === "string") x = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(x) ? { video: x } : { photo: x };
        return {
          video: x.video || "",
          photo: x.photo || "",
          poster: x.poster || "",
          focus: x.focus || m.focus || "",
          brighten: x.brighten || m.brighten || false,
          fit: x.fit || m.fit || "",
          crop: x.crop || m.crop || ""
        };
      });
    } else if (m.video) {
      arr = [{ video: m.video, photo: "", poster: m.poster || "", focus: m.focus || "", fit: m.fit || "", crop: m.crop || "" }];
    } else {
      arr = [{ video: "", photo: m.photo || "", poster: "", focus: m.focus || "", fit: m.fit || "", crop: m.crop || "", brighten: m.brighten || false }];
    }
    return arr;
  }
  memories.forEach(function (m) { m._media = mediaOf(m); });

  // Flat list of every media item, in timeline order, for the lightbox
  var slides = [];
  memories.forEach(function (m, i) {
    m._media.forEach(function (md, k) { slides.push({ m: m, md: md, i: i, k: k }); });
  });
  function slideIndex(i, k) {
    for (var s = 0; s < slides.length; s++) if (slides[s].i === i && slides[s].k === k) return s;
    return 0;
  }

  $("storyTitle").innerHTML = nick ? 'Our Memories<span class="story-nick"></span>' : "Our Memories";
  if (nick) $("storyTitle").querySelector(".story-nick").textContent = "for my " + nick;
  var n = memories.length;
  $("storySub").textContent = n ? n + (n === 1 ? " moment" : " moments") + " I keep close to my heart" : "";

  var PLAY = '<span class="play-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>';
  var EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';

  function mediaMarkup(md, i, k, title, multi) {
    var ids = ' data-index="' + i + '" data-media="' + k + '"';
    var label = multi ? " (" + (k + 1) + ")" : "";
    if (md.video) {
      return '<div class="video-box' + fitClass(md) + '"' + ids + '>' +
          '<button class="photo-btn video-poster' + fitClass(md) + '" type="button"' + ids + ' aria-label="Play video' + label + ': ' + esc(title) + '">' +
            '<img src="' + esc(md.poster || md.photo || "") + '" alt="' + esc(title) + '" loading="lazy"' + focusStyle(md) + ' />' + PLAY +
          '</button>' +
          '<video class="inline-video" playsinline webkit-playsinline preload="none" controls' +
            ' poster="' + esc(md.poster || "") + '" data-src="' + esc(md.video) + '"' + focusStyle(md) + ' hidden></video>' +
          '<button class="expand-btn" type="button"' + ids + ' aria-label="Open video' + label + ' full screen: ' + esc(title) + '">' + EXPAND + '</button>' +
        '</div>';
    }
    if (md.crop === "top-square") {
      return '<button class="photo-btn crop-top-square" type="button"' + ids + ' aria-label="Open photo' + label + ': ' + esc(title) + '">' +
          '<span class="crop-blur" style="background-image:url(\'' + esc(md.photo || "") + '\')" aria-hidden="true"></span>' +
          '<img class="crop-img" src="' + esc(md.photo || "") + '" alt="' + esc(title) + '" loading="lazy" />' + ZOOM +
        '</button>';
    }
    return '<button class="photo-btn' + fitClass(md) + '" type="button"' + ids + ' aria-label="Open photo' + label + ': ' + esc(title) + '">' +
          '<img class="' + brightClass(md).trim() + '" src="' + esc(md.photo || "") + '" alt="' + esc(title) + '" loading="lazy"' + focusStyle(md) + ' />' + ZOOM +
        '</button>';
  }

  function galleryMarkup(m, i, title) {
    var list = m._media;
    if (list.length === 1) return mediaMarkup(list[0], i, 0, title, false);
    // frame shape: tall if any item asks to be shown whole
    var tall = list.some(function (md) { return md.fit === "contain"; }) && m.frame !== "square";
    return '<div class="gallery' + (tall ? " fit-contain" : "") + '" data-index="' + i + '">' +
        '<div class="gallery-track" tabindex="0" aria-label="' + esc(title) + ': ' + list.length + ' photos and videos, swipe to see more">' +
          list.map(function (md, k) {
            return '<div class="gallery-slide">' + mediaMarkup(md, i, k, title, true) + '</div>';
          }).join("") +
        '</div>' +
        '<div class="gallery-dots" aria-hidden="true">' +
          list.map(function (_, k) { return '<span class="gdot' + (k === 0 ? " on" : "") + '"></span>'; }).join("") +
        '</div>' +
        '<span class="gallery-count">1 / ' + list.length + '</span>' +
        '<span class="gallery-hint" aria-hidden="true">swipe &#8250;</span>' +
      '</div>';
  }

  function anniversaryText(dateStr) {
    var d = parseDate(dateStr);
    if (!d) return "";
    var now = new Date();
    var years = now.getFullYear() - d.getFullYear();
    var sameDay = now.getMonth() === d.getMonth() && now.getDate() === d.getDate();
    var passed = (now.getMonth() > d.getMonth()) || sameDay;
    if (!passed) years -= 1;
    if (years <= 0) {
      var days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - d) / 86400000);
      return sameDay && years === 0 ? "today" : Math.max(0, days) + " days ago";
    }
    var txt = years + (years === 1 ? " year ago" : " years ago");
    return sameDay ? txt + " today" : txt;
  }

  var TILTS = [-1.8, 1.6, -1.2, 2.0, -1.6, 1.3];
  var list = $("timeline");
  list.innerHTML = memories.map(function (m, i) {
    var title = m.title || "";
    return '<li class="memory' + (m.featured ? " featured" : "") + '" style="--tilt:' + (m.featured ? "0" : TILTS[i % TILTS.length]) + 'deg">' +
      '<span class="memory-dot">' + HEART + '</span>' +
      '<figure class="polaroid">' +
        (m.featured ? '<span class="feature-badge">' + HEART + '<span>' + esc(anniversaryText(m.date)) + '</span></span>' : "") +
        galleryMarkup(m, i, title) +
        '<figcaption class="polaroid-caption">' +
          '<span class="m-date">' + esc(formatDate(m.date)) + '</span>' +
          (m.note ? '<span class="m-note">' + HEART + esc(m.note) + '</span>' : "") +
          (title && title !== formatDate(m.date) ? '<h3 class="m-title">' + esc(title) + '</h3>' : "") +
          (m.caption ? '<p class="m-caption">' + esc(m.caption) + '</p>' : "") +
          (m.place ? '<span class="m-place">' + PIN + esc(m.place) + '</span>' : "") +
        '</figcaption>' +
      '</figure>' +
    '</li>';
  }).join("");

  /* gallery dots / counter follow the swipe */
  Array.prototype.forEach.call(list.querySelectorAll(".gallery"), function (g) {
    var track = g.querySelector(".gallery-track");
    var dots = g.querySelectorAll(".gdot");
    var count = g.querySelector(".gallery-count");
    var hint = g.querySelector(".gallery-hint");
    track.addEventListener("scroll", function () {
      var k = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      Array.prototype.forEach.call(dots, function (d, j) { d.classList.toggle("on", j === k); });
      if (count) count.textContent = (k + 1) + " / " + dots.length;
      if (hint && track.scrollLeft > 10) hint.classList.add("gone");
      // pause inline videos that were swiped away
      Array.prototype.forEach.call(track.querySelectorAll("video"), function (v) {
        var slide = v.closest(".gallery-slide");
        if (slide && Math.round(slide.offsetLeft / Math.max(1, track.clientWidth)) !== k) v.pause();
      });
    }, { passive: true });
  });

  /* broken photos -> soft heart fallback */
  Array.prototype.forEach.call(list.querySelectorAll("img"), function (img) {
    img.addEventListener("error", function () {
      img.src = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#f8d5dc"/><path d="M50 80 C22 62 10 48 10 33 C10 22 19 14 29 14 C37 14 44 18 50 25 C56 18 63 14 71 14 C81 14 90 22 90 33 C90 48 78 62 50 80Z" fill="#e58a9f"/></svg>');
    }, { once: true });
  });

  /* ---------- sorry section ---------- */
  var sorry = D.sorry || {};
  $("sorryTitle").textContent = sorry.title || ("I'm sorry, " + (nick || herName));
  $("sorryText").innerHTML = (sorry.paragraphs || []).map(function (t, i) {
    return '<p class="sorry-line" style="transition-delay:' + (0.25 + i * 0.35).toFixed(2) + 's">' + esc(t) + "</p>";
  }).join("");
  $("sorrySign").textContent = hisName ? "\u2014 " + hisName : "";
  (function () {
    var card = $("sorry").querySelector(".sorry-card");
    if (!("IntersectionObserver" in window) || reduceMotion) { card.classList.add("shown"); return; }
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { card.classList.add("shown"); so.disconnect(); } });
    }, { threshold: 0.3 });
    so.observe(card);
  })();

  /* ---------- final page ---------- */
  $("finalTitle").textContent = nick ? "For you, " + nick : "For you, " + herName;
  $("finalSign").textContent = D.finalSignOff || (hisName ? "Forever yours, " + hisName : "");
  $("footerNote").textContent = herName + (hisName ? " & " + hisName : "");

  // Each non-empty line of finalMessage is one revealed line; blank lines become gaps.
  var lines = String(D.finalMessage || "").split(/\n/).map(function (l) { return l.trim(); });
  while (lines.length && !lines[0]) lines.shift();
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  var greeting = (D.finalGreeting || "").trim();
  var finalText = $("finalText");
  var finalStarted = false;
  var runId = 0;
  var OPENING = "Yes, I was wrong.";

  function lineHTML(l) {
    if (l.indexOf(OPENING) === 0) {
      return '<span class="wrong">' + esc(OPENING) + "</span>" + esc(l.slice(OPENING.length));
    }
    return esc(l);
  }
  function buildLines(visible) {
    var html = "";
    if (greeting) html += '<p class="final-greet script fline' + (visible ? " in" : "") + '">' + esc(greeting) + "</p>";
    var gap = false;
    lines.forEach(function (l) {
      if (!l) { gap = true; return; }
      html += '<p class="fline' + (gap ? " gap" : "") + (visible ? " in" : "") + '">' + lineHTML(l) + "</p>";
      gap = false;
    });
    return html;
  }
  finalText.innerHTML = buildLines(false);

  function showFinal() {
    if (finalStarted) return;
    finalStarted = true;
    var myRun = ++runId;
    var sign = $("finalSign"), replay = $("replayBtn") || $("replayBtn2");
    var els = Array.prototype.slice.call(finalText.querySelectorAll(".fline"));
    if (reduceMotion) {
      els.forEach(function (el) { el.classList.add("in"); });
      sign.classList.add("show"); replay && replay.classList.add("show");
      return;
    }
    var i = 0;
    (function next() {
      if (myRun !== runId) return;
      if (i >= els.length) {
        setTimeout(function () { if (myRun === runId) sign.classList.add("show"); }, 500);
        setTimeout(function () { if (myRun === runId) replay && replay.classList.add("show"); }, 1400);
        return;
      }
      var el = els[i++];
      el.classList.add("in");
      var pause = 1250;
      if (el.classList.contains("gap")) pause += 450;
      if (el.classList.contains("final-greet")) pause = 1100;
      setTimeout(next, pause);
    })();
  }

  function finishFinal() {
    runId++;
    Array.prototype.forEach.call(finalText.querySelectorAll(".fline"), function (el) { el.classList.add("in"); });
    $("finalSign").classList.add("show");
    if ($("replayBtn")) $("replayBtn").classList.add("show");
  }
  // tap the letter to reveal everything at once
  $("final").querySelector(".final-card").addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("button")) return;
    if (!finalStarted || reduceMotion) return;
    if (finalText.querySelector(".fline:not(.in)")) finishFinal();
  });

  /* ---------- reveal on scroll ---------- */
  var io = null;
  if ("IntersectionObserver" in window && !reduceMotion) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  }
  function observeReveals() {
    var els = document.querySelectorAll(".reveal, .memory");
    Array.prototype.forEach.call(els, function (el) { if (io) io.observe(el); else el.classList.add("visible"); });
  }
  if ("IntersectionObserver" in window) {
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { showFinal(); fio.disconnect(); } });
    }, { threshold: 0.35 });
    fio.observe($("final"));
  }

  /* ---------- open ---------- */
  var intro = $("intro"), story = $("story");
  $("openBtn").addEventListener("click", function () {
    var go = function () {
      intro.hidden = true;
      story.hidden = false;
      if (!reduceMotion) story.classList.add("entering");
      window.scrollTo(0, 0);
      observeReveals();
      $("story").querySelector(".story-head").classList.add("visible");
    };
    if (reduceMotion) { go(); return; }
    intro.classList.add("leaving");
    setTimeout(go, 700);
  });

  if ($("replayBtn")) $("replayBtn").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- lightbox ---------- */
  var lb = $("lightbox"), lbImg = $("lbImg"), lbVideo = $("lbVideo"), current = 0, lastFocus = null;
  function showAt(s) {
    current = Math.max(0, Math.min(slides.length - 1, s));
    var sl = slides[current] || { m: {}, md: {} };
    var m = sl.m, md = sl.md;
    lbVideo.pause();
    if (md.video) {
      lbImg.hidden = true;
      lbVideo.hidden = false;
      if (md.poster) lbVideo.setAttribute("poster", md.poster); else lbVideo.removeAttribute("poster");
      if (lbVideo.getAttribute("src") !== md.video) lbVideo.setAttribute("src", md.video);
    } else {
      lbVideo.hidden = true;
      lbVideo.removeAttribute("src");
      lbVideo.load();
      lbImg.hidden = false;
      lbImg.src = md.photo || "";
      lbImg.alt = m.title || "";
      lbImg.style.objectPosition = md.focus || "";
      lbImg.classList.toggle("brighten", !!md.brighten);
    }
    lb.querySelector(".lb-polaroid").classList.toggle("fit-contain", md.fit === "contain");
    var multi = m._media && m._media.length > 1;
    $("lbDate").textContent = formatDate(m.date) + (multi ? "  \u00b7  " + (sl.k + 1) + " / " + m._media.length : "");
    $("lbTitle").textContent = (m.title && m.title !== formatDate(m.date)) ? m.title : "";
    $("lbPrev").disabled = current === 0;
    $("lbNext").disabled = current === slides.length - 1;
    var single = slides.length < 2;
    $("lbPrev").hidden = single;
    $("lbNext").hidden = single;
  }
  function openLb(i, k) {
    lastFocus = document.activeElement;
    pauseInlineVideos(null);
    showAt(slideIndex(i, k || 0));
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $("lbClose").focus();
  }
  function closeLb() {
    lbVideo.pause();
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function pauseInlineVideos(except) {
    Array.prototype.forEach.call(list.querySelectorAll("video"), function (v) { if (v !== except) v.pause(); });
  }
  function playInline(box) {
    var poster = box.querySelector(".video-poster");
    var v = box.querySelector("video");
    var ex = box.querySelector(".expand-btn");
    if (!v.getAttribute("src")) v.setAttribute("src", v.dataset.src);
    pauseInlineVideos(v);
    poster.hidden = true;
    v.hidden = false;
    if (ex) ex.hidden = true;
    box.classList.add("playing");
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  list.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var poster = e.target.closest(".video-poster");
    if (poster) { playInline(poster.closest(".video-box")); return; }
    var btn = e.target.closest(".photo-btn, .expand-btn");
    if (btn) openLb(+btn.dataset.index, +btn.dataset.media || 0);
  });
  // when an inline video finishes, bring back the poster + play icon
  list.addEventListener("ended", function (e) {
    var v = e.target;
    if (!v.classList || !v.classList.contains("inline-video")) return;
    var box = v.closest(".video-box");
    v.hidden = true;
    box.querySelector(".video-poster").hidden = false;
    box.querySelector(".expand-btn").hidden = false;
    box.classList.remove("playing");
    try { v.currentTime = 0; } catch (err) {}
  }, true);
  $("lbClose").addEventListener("click", closeLb);
  $("lbPrev").addEventListener("click", function () { showAt(current - 1); });
  $("lbNext").addEventListener("click", function () { showAt(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-figure")) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showAt(current - 1);
    if (e.key === "ArrowRight") showAt(current + 1);
  });
  var touchX = null, touchY = null;
  lb.addEventListener("touchstart", function (e) {
    if (e.target.closest && e.target.closest("video")) { touchX = null; return; } // don't hijack video controls
    touchX = e.changedTouches[0].clientX; touchY = e.changedTouches[0].clientY;
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) showAt(current + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });


  /* ---------- ending choices ---------- */
  var END = D.ending || {};
  $("talkBtn").textContent = END.talkLabel || "Can we talk?";
  $("timeBtn").textContent = END.timeLabel || "I need time";
  function chooseEnding(which) {
    var reply = $("endingReply");
    var talk = which === "talk";
    reply.textContent = talk ? (END.talkReply || "") : (END.timeReply || "");
    reply.classList.toggle("warm", talk);
    reply.hidden = false;
    $("talkBtn").classList.toggle("chosen", talk);
    $("timeBtn").classList.toggle("chosen", !talk);
    $("talkBtn").setAttribute("aria-pressed", String(talk));
    $("timeBtn").setAttribute("aria-pressed", String(!talk));
    if (!reduceMotion) {
      reply.classList.remove("pop");
      void reply.offsetWidth;
      reply.classList.add("pop");
    }
  }
  $("talkBtn").setAttribute("aria-pressed", "false");
  $("timeBtn").setAttribute("aria-pressed", "false");
  $("talkBtn").addEventListener("click", function () { chooseEnding("talk"); });
  $("timeBtn").addEventListener("click", function () { chooseEnding("time"); });
  $("replayBtn2").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

/* ---------- music ----------
     If <audio id="music"> has a src, that file is used.
     Otherwise the button plays a soft piano-like ambience generated in the browser
     with WebAudio (original, no audio files). Off by default. */
  var audio = $("music"), musicBtn = $("musicBtn");
  var actx = null, master = null, ambTimer = null, ambOn = false, step = 0;
  // gentle chord progression (Hz): Fmaj7, Dm7, Bbmaj7, C
  var CHORDS = [
    [174.61, 220.00, 261.63, 329.63],
    [146.83, 174.61, 220.00, 261.63],
    [146.83, 174.61, 233.08, 293.66],
    [130.81, 164.81, 196.00, 246.94]
  ];
  var PATTERN = [0, 2, 1, 3, 2, 1];
  function pianoNote(freq, when, dur, vol) {
    var g = actx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    var lp = actx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 1800;
    var o1 = actx.createOscillator(); o1.type = "triangle"; o1.frequency.value = freq;
    var o2 = actx.createOscillator(); o2.type = "sine"; o2.frequency.value = freq * 2;
    var g2 = actx.createGain(); g2.gain.value = 0.18;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(lp); lp.connect(master);
    o1.start(when); o2.start(when); o1.stop(when + dur + 0.1); o2.stop(when + dur + 0.1);
  }
  function ambStep() {
    if (!ambOn) return;
    var chord = CHORDS[Math.floor(step / 6) % CHORDS.length];
    var idx = PATTERN[step % 6];
    var t = actx.currentTime + 0.05;
    pianoNote(chord[idx] * 2, t, 3.2, 0.16);
    if (step % 6 === 0) pianoNote(chord[0] / 2, t, 5.5, 0.12);
    step++;
    ambTimer = setTimeout(ambStep, 1150);
  }
  function startAmbience() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!actx) {
      actx = new AC();
      master = actx.createGain();
      master.gain.value = 0;
      master.connect(actx.destination);
    }
    if (actx.state === "suspended") actx.resume();
    ambOn = true;
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setValueAtTime(master.gain.value, actx.currentTime);
    master.gain.linearRampToValueAtTime(0.5, actx.currentTime + 2.5);
    ambStep();
    return true;
  }
  function stopAmbience() {
    ambOn = false;
    clearTimeout(ambTimer);
    if (master) {
      master.gain.cancelScheduledValues(actx.currentTime);
      master.gain.setValueAtTime(master.gain.value, actx.currentTime);
      master.gain.linearRampToValueAtTime(0, actx.currentTime + 1.2);
    }
  }
  function setMusicUI(on) {
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    musicBtn.setAttribute("aria-label", on ? "Turn soft music off" : "Turn soft music on");
  }
  musicBtn.addEventListener("click", function () {
    var on = musicBtn.getAttribute("aria-pressed") === "true";
    var src = audio.getAttribute("src");
    if (src) {
      if (on) { audio.pause(); setMusicUI(false); }
      else {
        audio.volume = 0.5;
        var p = audio.play();
        if (p && p.then) p.then(function () { setMusicUI(true); }).catch(function () {});
      }
      return;
    }
    if (on) { stopAmbience(); setMusicUI(false); }
    else if (startAmbience()) { setMusicUI(true); }
  });

  /* ---------- petals & hearts ---------- */
  (function petals() {
    if (reduceMotion) return;
    var box = $("petals");
    var count = window.innerWidth < 760 ? 16 : 26;
    var colors = ["#f2a3b5", "#e58a9f", "#f7c3cc", "#e8cf9a", "#f6b8a8", "#ffffff"];
    var heartPath = "M12 21s-7.5-4.6-9.6-9.1C.8 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.8 0 6 3.9 4.4 7.4C19.5 16.4 12 21 12 21z";
    var petalPath = "M12 2 C18 6 20 14 12 22 C4 14 6 6 12 2Z";
    var html = "";
    for (var i = 0; i < count; i++) {
      var isHeart = i % 3 !== 0;
      var size = 10 + Math.random() * 16;
      var dur = 11 + Math.random() * 12;
      var delay = -Math.random() * dur;
      var drift = (Math.random() * 80 - 40).toFixed(0);
      var o = (0.35 + Math.random() * 0.4).toFixed(2);
      var c = colors[i % colors.length];
      html += '<span class="petal" style="left:' + (Math.random() * 100).toFixed(1) + '%;width:' + size.toFixed(0) + 'px;height:' + size.toFixed(0) + 'px;' +
        'animation-duration:' + dur.toFixed(1) + 's;animation-delay:' + delay.toFixed(1) + 's;--drift:' + drift + 'px;--o:' + o + '">' +
        '<svg viewBox="0 0 24 24"><path d="' + (isHeart ? heartPath : petalPath) + '" fill="' + c + '"/></svg></span>';
    }
    box.innerHTML = html;
  })();
})();
