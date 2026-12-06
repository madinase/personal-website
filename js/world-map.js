/*
  world-map.js — interactive world map in the Hobbies section.
  - Loads images/world-map.svg only when the map is near the screen (saves data).
  - About 40 countries are interactive. Hover (mouse) or tap (finger) on one:
    it lights up in blue and a tooltip shows "Country – Capital" in the current language.
  - The SVG map is aria-hidden. The same countries are a list of buttons under the map:
    pressing one (Tab + Enter/Space) highlights the country and shows "Country – Capital"
    in a status line that screen readers announce.
  - The SVG is inserted with DOMParser + importNode (never innerHTML).
  - All texts come from translations.js (keys map.<code>.name and map.<code>.capital).
*/
(function () {
  "use strict";

  var card = document.getElementById("world-map-card");
  var frame = document.getElementById("world-map");
  var tooltip = document.getElementById("map-tooltip");
  var status = document.getElementById("map-status");
  var list = document.getElementById("map-list");

  if (!card || !frame || !tooltip || !status || !list || !window.I18n) {
    return;
  }

  var t = window.I18n.t;
  var MAP_URL = "images/world-map.svg";
  var VIEW_WIDTH = 960;            // width of the SVG viewBox

  var svg = null;
  var paths = {};                  // code -> <path>
  var buttons = {};                // code -> <button>
  var selected = null;             // code chosen by click, tap or list button
  var hovered = null;              // code under the mouse
  var tooltipCode = null;          // code shown in the tooltip now
  var loadStarted = false;

  var items = list.querySelectorAll("[data-country]");
  for (var i = 0; i < items.length; i++) {
    buttons[items[i].getAttribute("data-country")] = items[i];
  }

  /* "Kazakhstan – Astana" in the current language */
  function label(code) {
    return t("map." + code + ".name") + " – " + t("map." + code + ".capital");
  }

  function setLit(code, on) {
    if (paths[code]) paths[code].classList.toggle("is-active", on);
  }

  /* ---------- tooltip ---------- */

  /* x, y = position in px inside the map frame */
  function showTooltip(code, x, y) {
    tooltipCode = code;
    tooltip.textContent = label(code);
    tooltip.hidden = false;

    var frameWidth = frame.clientWidth;
    var half = tooltip.offsetWidth / 2;
    var left = Math.min(Math.max(x, half + 4), frameWidth - half - 4);
    tooltip.style.left = left + "px";
    tooltip.style.top = y + "px";
    // Near the top edge the tooltip goes below the point, so it is not cut off
    tooltip.classList.toggle("is-below", y < tooltip.offsetHeight + 16);
  }

  function hideTooltip() {
    tooltipCode = null;
    tooltip.hidden = true;
  }

  /* Label point of a country (saved in the SVG as data-x / data-y) in frame pixels */
  function countryPoint(code) {
    var path = paths[code];
    var box = svg.getBoundingClientRect();
    var frameBox = frame.getBoundingClientRect();
    var scale = box.width / VIEW_WIDTH;
    return {
      x: box.left - frameBox.left + Number(path.getAttribute("data-x")) * scale,
      y: box.top - frameBox.top + Number(path.getAttribute("data-y")) * scale
    };
  }

  function pointerPoint(event) {
    var frameBox = frame.getBoundingClientRect();
    return { x: event.clientX - frameBox.left, y: event.clientY - frameBox.top };
  }

  function showSelectedTooltip() {
    if (selected && svg && paths[selected]) {
      var p = countryPoint(selected);
      showTooltip(selected, p.x, p.y);
    } else {
      hideTooltip();
    }
  }

  /* ---------- selection (click, tap, list button) ---------- */

  function select(code) {
    if (!buttons[code]) return;
    if (selected && selected !== code) {
      setLit(selected, false);
      buttons[selected].setAttribute("aria-pressed", "false");
    }
    selected = code;
    setLit(code, true);
    buttons[code].setAttribute("aria-pressed", "true");
    status.textContent = label(code);
    showSelectedTooltip();
  }

  list.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("[data-country]") : null;
    if (button) select(button.getAttribute("data-country"));
  });

  /* ---------- mouse and touch on the map ---------- */

  function countryFromEvent(event) {
    var target = event.target.closest ? event.target.closest("path.c") : null;
    return target ? target.getAttribute("data-country") : null;
  }

  function connectMap() {
    // Hover: only for a real mouse (on touch screens a tap = click)
    svg.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "mouse") return;
      var code = countryFromEvent(event);
      if (code !== hovered) {
        if (hovered && hovered !== selected) setLit(hovered, false);
        hovered = code;
        if (code) setLit(code, true);
      }
      if (code) {
        var p = pointerPoint(event);
        showTooltip(code, p.x, p.y);
      } else {
        showSelectedTooltip();
      }
    });

    svg.addEventListener("pointerleave", function () {
      if (hovered && hovered !== selected) setLit(hovered, false);
      hovered = null;
      showSelectedTooltip();
    });

    // Click (mouse) or tap (finger) on a country selects it
    svg.addEventListener("click", function (event) {
      var code = countryFromEvent(event);
      if (code) select(code);
    });
  }

  /* ---------- loading the SVG file ---------- */

  function showError() {
    frame.classList.add("is-error");
    var message = document.createElement("p");
    message.className = "map-error";
    message.setAttribute("data-i18n", "map.error"); // i18n.js translates it on language change
    message.textContent = t("map.error");
    card.insertBefore(message, status);
  }

  function loadMap() {
    if (loadStarted) return;
    loadStarted = true;
    if (!window.fetch || !window.DOMParser) {
      showError();
      return;
    }
    fetch(MAP_URL)
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      })
      .then(function (text) {
        var doc = new DOMParser().parseFromString(text, "image/svg+xml");
        if (doc.getElementsByTagName("parsererror").length) throw new Error("bad SVG");
        svg = document.importNode(doc.documentElement, true);
        svg.setAttribute("aria-hidden", "true");
        frame.insertBefore(svg, tooltip);

        var countryPaths = svg.querySelectorAll("path.c");
        for (var j = 0; j < countryPaths.length; j++) {
          paths[countryPaths[j].getAttribute("data-country")] = countryPaths[j];
        }
        frame.classList.add("is-loaded");
        connectMap();
        if (selected) select(selected); // a button was pressed before the map loaded
      })
      .catch(showError); // for example when index.html is opened as a file without a server
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        observer.disconnect();
        loadMap();
      }
    }, { rootMargin: "400px 0px" });
    observer.observe(card);
  } else {
    loadMap();
  }

  /* ---------- language change and resize ---------- */

  window.I18n.onChange(function () {
    if (selected) status.textContent = label(selected);
    if (tooltipCode && !tooltip.hidden) tooltip.textContent = label(tooltipCode);
  });

  window.addEventListener("resize", function () {
    if (!svg) return;
    hovered = null;
    showSelectedTooltip();
  });
})();
