/*
  nav.js — hamburger menu for small screens (below 768 px).
  - Opens and closes the menu, updates aria-expanded and the button label.
  - Closes the menu after a link is clicked, when Esc is pressed,
    or when the screen becomes wide.
*/
(function () {
  "use strict";

  var toggle = document.getElementById("menu-toggle");
  var menu = document.getElementById("main-menu");
  if (!toggle || !menu) {
    return;
  }

  var wideScreen = window.matchMedia("(min-width: 768px)");

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function updateLabel() {
    var key = isOpen() ? "menu.close" : "menu.open";
    toggle.setAttribute("aria-label", window.I18n ? window.I18n.t(key) : "Menu");
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    updateLabel();
  }

  toggle.addEventListener("click", function () {
    setOpen(!isOpen());
  });

  // Close after choosing a section
  menu.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("a")) {
      setOpen(false);
    }
  });

  // Close with the Esc key and give focus back to the button
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  // On a wide screen the menu is always visible, so reset the state
  function onScreenChange() {
    if (wideScreen.matches) {
      setOpen(false);
    }
  }
  if (wideScreen.addEventListener) {
    wideScreen.addEventListener("change", onScreenChange);
  } else if (wideScreen.addListener) {
    wideScreen.addListener(onScreenChange); // older Safari
  }

  if (window.I18n) {
    window.I18n.onChange(updateLabel);
  }
  updateLabel();
})();
