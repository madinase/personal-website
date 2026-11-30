/*
  accordion.js — "Show more" / "Hide" buttons on the subject cards.
  - Each button has aria-expanded and aria-controls (the id of the hidden text).
  - It is a real <button>, so Enter and Space work automatically.
  - The button label is a translation key, so it changes with the language.
*/
(function () {
  "use strict";

  var buttons = document.querySelectorAll("[data-accordion]");
  if (!buttons.length) {
    return;
  }

  /* Change the button text: key is "toggle.more" or "toggle.hide". */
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
    setLabel(button, open ? "toggle.hide" : "toggle.more");
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function (event) {
      var button = event.currentTarget;
      setOpen(button, button.getAttribute("aria-expanded") !== "true");
    });
  }
})();
