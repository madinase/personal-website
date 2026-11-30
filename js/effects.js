/*
  effects.js — visual effects only.
  1. Falling sakura petals (made with CSS shapes, no images).
  2. Sections fade in when they appear on the screen (IntersectionObserver).
  Both are switched off when the visitor has "reduce motion" turned on.
*/
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var petalBox = document.getElementById("petals");

  /* ---------- 1. Sakura petals ---------- */

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function addPetals() {
    if (!petalBox || petalBox.childElementCount > 0) return;
    var count = window.innerWidth < 768 ? 10 : 18;

    for (var i = 0; i < count; i++) {
      var petal = document.createElement("span");
      petal.className = "petal";
      // Each petal gets its own position, size and speed (CSS variables)
      petal.style.setProperty("--left", random(0, 100).toFixed(1) + "vw");
      petal.style.setProperty("--size", random(8, 16).toFixed(1) + "px");
      petal.style.setProperty("--fall", random(9, 18).toFixed(1) + "s");
      petal.style.setProperty("--delay", (-random(0, 18)).toFixed(1) + "s");
      petal.style.setProperty("--drift", random(-60, 60).toFixed(0) + "px");
      petal.style.setProperty("--opacity", random(0.45, 0.85).toFixed(2));
      petalBox.appendChild(petal);
    }
  }

  function removePetals() {
    if (petalBox) petalBox.textContent = "";
  }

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
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    for (var i = 0; i < revealItems.length; i++) {
      observer.observe(revealItems[i]);
    }
  }

  /* ---------- start, and react if the setting changes ---------- */

  function update() {
    if (reduceMotion.matches) {
      removePetals();
      if (observer) observer.disconnect();
      showAll();
    } else {
      addPetals();
      if (!observer) startReveal();
    }
  }

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", update);
  } else if (reduceMotion.addListener) {
    reduceMotion.addListener(update);
  }
  update();
})();
