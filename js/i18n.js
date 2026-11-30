/*
  i18n.js — language switcher.
  1. Reads the saved language from localStorage (key "lang").
  2. Puts texts from translations.js into every element with data-i18n.
  3. Also changes attributes (aria-label, alt, content), <html lang> and the page title.
  4. Saves the new language when the visitor clicks ҚАЗ / РУС / ENG.
  Other scripts can use window.I18n.t(), getLanguage() and onChange().
*/
(function () {
  "use strict";

  var SUPPORTED = ["kk", "ru", "en"];
  var DEFAULT_LANG = "en";
  var STORAGE_KEY = "lang";
  var dict = window.TRANSLATIONS || {};
  var current = DEFAULT_LANG;
  var listeners = [];

  /* Get one text. vars = { n: 1, total: 5 } replaces {n} and {total}. */
  function t(key, vars) {
    var table = dict[current] || {};
    var text = table[key];
    if (text === undefined) {
      text = (dict[DEFAULT_LANG] || {})[key]; // fallback: English
    }
    if (text === undefined) {
      return key;
    }
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        text = text.split("{" + name + "}").join(String(vars[name]));
      });
    }
    return text;
  }

  /* localStorage can be blocked (private mode, strict settings), so use try/catch. */
  function readSaved() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.indexOf(value) !== -1 ? value : null;
    } catch (e) {
      return null;
    }
  }

  function save(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* Not saved. The site still works, it just will not remember the language. */
    }
  }

  /* Attributes that can be translated: data-i18n-aria-label="key" etc. */
  var ATTRIBUTES = ["aria-label", "alt", "title", "content"];

  function applyTexts() {
    document.documentElement.lang = current;
    document.title = t("meta.title");

    var description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute("content", t("meta.description"));
    }

    // Text content (always textContent, never innerHTML)
    var elements = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < elements.length; i++) {
      elements[i].textContent = t(elements[i].getAttribute("data-i18n"));
    }

    // Attributes
    ATTRIBUTES.forEach(function (attr) {
      var withAttr = document.querySelectorAll("[data-i18n-" + attr + "]");
      for (var j = 0; j < withAttr.length; j++) {
        var key = withAttr[j].getAttribute("data-i18n-" + attr);
        withAttr[j].setAttribute(attr, t(key));
      }
    });

    // Language buttons: show which one is active
    var buttons = document.querySelectorAll("[data-lang]");
    for (var k = 0; k < buttons.length; k++) {
      var isActive = buttons[k].getAttribute("data-lang") === current;
      buttons[k].setAttribute("aria-pressed", isActive ? "true" : "false");
    }
  }

  function setLanguage(lang) {
    if (SUPPORTED.indexOf(lang) === -1) {
      return;
    }
    current = lang;
    applyTexts();
    save(lang);
    listeners.forEach(function (fn) {
      fn(current);
    });
  }

  function getLanguage() {
    return current;
  }

  /* Other scripts (form.js, quiz.js, nav.js) call this to update their texts. */
  function onChange(fn) {
    listeners.push(fn);
  }

  // Click on ҚАЗ / РУС / ENG
  document.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("[data-lang]") : null;
    if (button) {
      setLanguage(button.getAttribute("data-lang"));
    }
  });

  // Start: saved language, or English by default.
  // Scripts use "defer", so the HTML is already loaded here.
  current = readSaved() || DEFAULT_LANG;
  applyTexts();

  window.I18n = {
    t: t,
    setLanguage: setLanguage,
    getLanguage: getLanguage,
    onChange: onChange
  };
})();
