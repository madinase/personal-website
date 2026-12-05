/*
  form.js — contact form.
  - Checks name, email and message (no data is sent or stored).
  - Shows error messages in the current language.
  - If everything is correct, opens the visitor's email app with a mailto: link.
*/
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form || !window.I18n) {
    return;
  }

  var TO_EMAIL = "m_sakpanova@kbtu.kz";
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var t = window.I18n.t;

  var fields = {
    name: form.elements["name"],
    email: form.elements["email"],
    message: form.elements["message"]
  };
  var status = document.getElementById("form-status");

  /* Returns the translation key of the error, or "" if the value is OK. */
  function check(fieldName) {
    var value = fields[fieldName].value.trim();

    if (fieldName === "name") {
      if (value === "") return "form.err.nameEmpty";
      if (value.length < 2) return "form.err.nameShort";
      if (value.length > 60) return "form.err.nameLong";
    }
    if (fieldName === "email") {
      if (value === "") return "form.err.emailEmpty";
      if (!EMAIL_PATTERN.test(value)) return "form.err.emailInvalid";
    }
    if (fieldName === "message") {
      if (value === "") return "form.err.messageEmpty";
      if (value.length < 10) return "form.err.messageShort";
      if (value.length > 300) return "form.err.messageLong"; // short, so the mailto link works in every email app
    }
    return "";
  }

  /* Show or hide the error under one field. The key is kept so the text can be translated later. */
  function showError(fieldName, errorKey) {
    var input = fields[fieldName];
    var errorBox = document.getElementById(fieldName + "-error");

    if (errorKey) {
      input.setAttribute("aria-invalid", "true");
      errorBox.setAttribute("data-error-key", errorKey);
      errorBox.textContent = t(errorKey);
    } else {
      input.removeAttribute("aria-invalid");
      errorBox.removeAttribute("data-error-key");
      errorBox.textContent = "";
    }
  }

  function setStatus(key, type) {
    if (!key) {
      status.textContent = "";
      status.removeAttribute("data-status-key");
      status.className = "form-status";
      return;
    }
    status.setAttribute("data-status-key", key);
    status.textContent = t(key);
    status.className = "form-status form-status--" + type;
  }

  /* After a field was wrong once, re-check it while the visitor types. */
  Object.keys(fields).forEach(function (fieldName) {
    fields[fieldName].addEventListener("input", function () {
      if (fields[fieldName].getAttribute("aria-invalid") === "true") {
        showError(fieldName, check(fieldName));
      }
    });
    fields[fieldName].addEventListener("blur", function () {
      if (fields[fieldName].value.trim() !== "") {
        showError(fieldName, check(fieldName));
      }
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var firstWrong = null;
    Object.keys(fields).forEach(function (fieldName) {
      var errorKey = check(fieldName);
      showError(fieldName, errorKey);
      if (errorKey && !firstWrong) {
        firstWrong = fields[fieldName];
      }
    });

    if (firstWrong) {
      setStatus("form.summary", "error");
      firstWrong.focus();
      return;
    }

    // Everything is correct: prepare the email.
    var name = fields.name.value.trim();
    var email = fields.email.value.trim();
    var message = fields.message.value.trim();

    var subject = t("mail.subject", { name: name });
    var body = message + "\n\n— " + t("mail.from") + ": " + name + " (" + email + ")";

    var mailtoLink =
      "mailto:" + TO_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    setStatus("form.success", "success");
    window.location.href = mailtoLink;
  });

  /* When the language changes, translate the visible error and status messages. */
  window.I18n.onChange(function () {
    var boxes = form.querySelectorAll("[data-error-key]");
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].textContent = t(boxes[i].getAttribute("data-error-key"));
    }
    var statusKey = status.getAttribute("data-status-key");
    if (statusKey) {
      status.textContent = t(statusKey);
    }
  });
})();
