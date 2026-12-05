/*
  effects.js — visual effects only.
  1. Grid lines glow softly around the mouse cursor
     (desktop with a mouse only; off on touch screens and with "reduce motion").
  2. Sections fade in when they appear on the screen (IntersectionObserver).
*/
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------- 1. Glow around the cursor ---------- */

  var glow = document.getElementById("grid-glow");
  var glowOn = false;
  var frameRequested = false;
  var mouseX = 0;
  var mouseY = 0;

  function updateGlowSetting() {
    glowOn = !!glow && finePointer.matches && !reduceMotion.matches;
    if (glow && !glowOn) {
      glow.classList.remove("is-on");
    }
  }

  function moveGlow() {
    frameRequested = false;
    glow.style.setProperty("--mx", mouseX + "px");
    glow.style.setProperty("--my", mouseY + "px");
  }

  window.addEventListener("pointermove", function (event) {
    if (!glowOn || event.pointerType !== "mouse") return;
    mouseX = event.clientX;
    mouseY = event.clientY;
    glow.classList.add("is-on");
    if (!frameRequested) {
      frameRequested = true;
      window.requestAnimationFrame(moveGlow); // max. one update per frame
    }
  }, { passive: true });

  document.addEventListener("mouseleave", function () {
    if (glow) glow.classList.remove("is-on");
  });

  /* ---------- 2. Fade-in on scroll ---------- */

  var revealItems = document.querySelectorAll(".reveal");
  var observer = null;

  function showAll() {
    for (var i = 0; i < revealItems.length; i++) {
      revealItems[i].classList.add("is-visible");
    }
  }

  function startReveal() {
    if (!("IntersectionObserver" in window)) {
      showAll();
      return;
    }
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target); // animate only once
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    for (var i = 0; i < revealItems.length; i++) {
      observer.observe(revealItems[i]);
    }
  }

  /* ---------- start, and react if the settings change ---------- */

  function update() {
    updateGlowSetting();
    if (reduceMotion.matches) {
      if (observer) observer.disconnect();
      showAll();
    } else if (!observer) {
      startReveal();
    }
  }

  [reduceMotion, finePointer].forEach(function (query) {
    if (query.addEventListener) {
      query.addEventListener("change", update);
    } else if (query.addListener) {
      query.addListener(update);
    }
  });
  update();
})();
