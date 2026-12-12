/* Kuber Lahare, portfolio v2
   Small, hand-written interactions. No libraries. */

(function () {
  "use strict";

  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  body.classList.add("js");

  /* ---------- hero: staggered reveal on load ---------- */

  var heroItems = [].slice.call(document.querySelectorAll("[data-hero]"));
  heroItems.forEach(function (el, i) {
    el.style.setProperty("--d", 140 + i * 120 + "ms");
  });

  /* Force a layout pass so the hidden state is committed, then reveal.
     No requestAnimationFrame here: in a background or non-painting tab the
     callback can be deferred and the hero would stay invisible. */
  void document.documentElement.offsetWidth;
  body.classList.add("hero-ready");
  window.setTimeout(function () { body.classList.add("hero-ready"); }, 400);

  /* ---------- sections: fade and slide on scroll ---------- */

  var revealables = [].slice.call(document.querySelectorAll("[data-reveal]"));

  revealables.forEach(function (el) {
    var siblings = [].slice.call(el.parentNode.children).filter(function (n) {
      return n.nodeType === 1 && n.hasAttribute("data-reveal");
    });
    var index = siblings.indexOf(el);
    if (index > 0) el.style.setProperty("--d", Math.min(index * 70, 360) + "ms");
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    revealables.forEach(function (el) { observer.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Safety net: if the observer never fires for something already on screen,
     reveal it anyway so content is never left invisible. */
  window.setTimeout(function () {
    var viewport = window.innerHeight || 800;
    revealables.forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      var rect = el.getBoundingClientRect();
      if (rect.top < viewport * 0.92 && rect.bottom > 0) el.classList.add("is-in");
    });
  }, 700);

  /* ---------- project cards: 3D tilt ---------- */

  var tiltCards = [].slice.call(document.querySelectorAll("[data-tilt]"));

  if (finePointer && !reduceMotion) {
    var MAX_TILT = 7;

    tiltCards.forEach(function (card) {
      var frame = null;

      card.addEventListener("pointermove", function (event) {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          var rect = card.getBoundingClientRect();
          var px = (event.clientX - rect.left) / rect.width - 0.5;
          var py = (event.clientY - rect.top) / rect.height - 0.5;

          card.style.transform =
            "perspective(900px) rotateX(" + (-py * MAX_TILT).toFixed(2) + "deg)" +
            " rotateY(" + (px * MAX_TILT).toFixed(2) + "deg) translateY(-4px)";
          card.style.setProperty("--mx", ((px + 0.5) * 100).toFixed(1) + "%");
          card.style.setProperty("--my", ((py + 0.5) * 100).toFixed(1) + "%");
        });
      });

      card.addEventListener("pointerleave", function () {
        if (frame) { cancelAnimationFrame(frame); frame = null; }
        card.style.transform = "";
      });
    });
  }

  /* ---------- soft cursor glow (desktop only) ---------- */

  var glow = document.getElementById("cursorGlow");

  if (glow && finePointer && !reduceMotion) {
    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight / 3;
    var currentX = targetX;
    var currentY = targetY;
    var ticking = false;

    var render = function () {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow.style.transform = "translate3d(" + currentX.toFixed(1) + "px," + currentY.toFixed(1) + "px,0)";

      if (Math.abs(targetX - currentX) > 0.4 || Math.abs(targetY - currentY) > 0.4) {
        requestAnimationFrame(render);
      } else {
        ticking = false;
      }
    };

    window.addEventListener("pointermove", function (event) {
      targetX = event.clientX;
      targetY = event.clientY;
      body.classList.add("has-pointer");
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(render);
      }
    }, { passive: true });
  }

  /* ---------- primary button: magnetic hover ---------- */

  var magnetic = document.querySelector(".magnetic");

  if (magnetic && finePointer && !reduceMotion) {
    var label = magnetic.querySelector(".btn-label");
    var maxShift = 9;

    magnetic.addEventListener("pointermove", function (event) {
      var rect = magnetic.getBoundingClientRect();
      var dx = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      var dy = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      dx = Math.max(-1, Math.min(1, dx));
      dy = Math.max(-1, Math.min(1, dy));

      magnetic.style.transform = "translate(" + (dx * maxShift).toFixed(2) + "px," + (dy * maxShift * 0.7).toFixed(2) + "px)";
      if (label) label.style.transform = "translate(" + (dx * 2.4).toFixed(2) + "px," + (dy * 1.8).toFixed(2) + "px)";
    });

    magnetic.addEventListener("pointerleave", function () {
      magnetic.style.transform = "";
      if (label) label.style.transform = "";
    });
  }

  /* ---------- nav: solid after the hero starts moving ---------- */

  var nav = document.getElementById("nav");

  if (nav) {
    var setNavState = function () {
      nav.classList.toggle("scrolled", window.scrollY > 40);
    };
    setNavState();
    window.addEventListener("scroll", setNavState, { passive: true });
  }

  /* ---------- footer year ---------- */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
