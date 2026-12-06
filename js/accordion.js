/*
  accordion.js — "Show more" / "Hide" buttons (subject cards, hobby cards, world map country list).
  - Each button has aria-expanded and aria-controls (the id of the hidden text).
  - It is a real <button>, so Enter and Space work automatically.
  - The button label is a translation key, so it changes with the language.
    Default keys: "toggle.more" / "toggle.hide". A button can use its own keys with
    data-label-more="..." and data-label-hide="..." (for example the world map list).
*/
(function () {
  "use strict";

  var buttons = document.querySelectorAll("[data-accordion]");
  if (!buttons.length) {
    return;
  }

  /* Change the button text to the translation of the given key. */
  function setLabel(button, key) {
    var label = button.querySelector("[data-i18n]");
    if (!label) return;
    label.setAttribute("data-i18n", key); // i18n.js will use this key after a language change
    label.textContent = window.I18n ? window.I18n.t(key) : label.textContent;
  }

  function setOpen(button, open) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;

    button.setAttribute("aria-expanded", open ? "true" : "false");
    panel.hidden = !open;
    var moreKey = button.getAttribute("data-label-more") || "toggle.more";
    var hideKey = button.getAttribute("data-label-hide") || "toggle.hide";
    setLabel(button, open ? hideKey : moreKey);
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function (event) {
      var button = event.currentTarget;
      setOpen(button, button.getAttribute("aria-expanded") !== "true");
    });
  }
})();
