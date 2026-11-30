/*
  modal.js — "More details" windows for the project cards.
  Uses the HTML <dialog> element with showModal():
  - the browser keeps focus inside the window and makes the page behind it inactive;
  - Esc closes the window (built into <dialog>);
  - the X button closes it;
  - a click on the dark background closes it;
  - after closing, focus goes back to the button that opened the window.
*/
(function () {
  "use strict";

  var openers = document.querySelectorAll("[data-modal]");
  var lastOpener = null;

  function openModal(dialog, opener) {
    lastOpener = opener;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", ""); // very old browsers: simple fallback
    }
    document.body.classList.add("modal-open");

    // Put focus on the close button (first element in the window)
    var closeButton = dialog.querySelector("[data-modal-close]");
    if (closeButton) closeButton.focus();
  }

  function closeModal(dialog) {
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close(); // fires the "close" event below
    } else {
      dialog.removeAttribute("open");
      afterClose();
    }
  }

  function afterClose() {
    document.body.classList.remove("modal-open");
    if (lastOpener) {
      lastOpener.focus();
      lastOpener = null;
    }
  }

  for (var i = 0; i < openers.length; i++) {
    openers[i].addEventListener("click", function (event) {
      var opener = event.currentTarget;
      var dialog = document.getElementById(opener.getAttribute("data-modal"));
      if (dialog) openModal(dialog, opener);
    });
  }

  var dialogs = document.querySelectorAll("dialog.modal");
  for (var j = 0; j < dialogs.length; j++) {
    (function (dialog) {
      // X button
      dialog.querySelector("[data-modal-close]").addEventListener("click", function () {
        closeModal(dialog);
      });

      // Click on the background: the click target is the <dialog> itself,
      // because the content is inside an inner wrapper.
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) {
          closeModal(dialog);
        }
      });

      // Keep Tab / Shift+Tab inside the window (go round from last to first element)
      dialog.addEventListener("keydown", function (event) {
        if (event.key !== "Tab") return;
        var items = dialog.querySelectorAll("button, a[href]");
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });

      // Esc and dialog.close() both end here
      dialog.addEventListener("close", afterClose);
    })(dialogs[j]);
  }
})();
