/* Anonymous visit counter. No names, no IPs, no ids ever leave the device:
   only increments of a few plain counters are sent. */
(function () {
  "use strict";
  var NS = "fb3c628455883eb0f70c", BASE = "https://abacus.jasoncameron.dev/hit/";
  try {
    var q = location.search || "";
    if (/[?&]owner(=|&|$)/.test(q)) localStorage.setItem("fb_me", "1");
    if (/[?&]owner=0/.test(q)) localStorage.removeItem("fb_me");
    if (localStorage.getItem("fb_me")) return;
  } catch (e) {}
  var ua = (navigator.userAgent || "");
  if (navigator.webdriver || /bot|crawl|spider|preview|headless|lighthouse/i.test(ua)) return;

  function hit(key) {
    var url = BASE + NS + "/" + key;
    try { fetch(url, { mode: "cors", keepalive: true, cache: "no-store" }).catch(function () {}); }
    catch (e) { try { new Image().src = url; } catch (e2) {} }
  }
  function once(flag, key) {
    try { if (sessionStorage.getItem(flag)) return; sessionStorage.setItem(flag, "1"); } catch (e) {}
    hit(key);
  }
  function $(id) { return document.getElementById(id); }

  // open (once per browser session) + unique visitor (once per device)
  once("fb_o", "opens");
  try { if (!localStorage.getItem("fb_v")) { localStorage.setItem("fb_v", String(Date.now())); hit("uniques"); } } catch (e) {}

  document.addEventListener("DOMContentLoaded", function () {
    var open = $("openBtn");
    if (open) open.addEventListener("click", function () { once("fb_t", "timeline"); });
    if ("IntersectionObserver" in window) {
      [["sorry", "fb_s", "sorry"], ["final", "fb_e", "ending"]].forEach(function (a) {
        var el = $(a[0]); if (!el) return;
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (x) { if (x.isIntersecting && x.intersectionRatio > 0) { once(a[1], a[2]); io.disconnect(); } });
        }, { threshold: 0.12 });
        io.observe(el);
      });
    }
    var t = $("talkBtn"), m = $("timeBtn");
    if (t) t.addEventListener("click", function () { hit("talk"); });
    if (m) m.addEventListener("click", function () { hit("time"); });
  });
})();
