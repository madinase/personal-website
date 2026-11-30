/*
  flip.js — flip cards in the Hobbies section.
  - "Show more" (front side) turns the card and shows the back side with a list.
  - "Back" (back side) turns the card back.
  - The "Show more" button has aria-expanded and aria-controls (id of the back side).
  - Focus moves to the button on the visible side, so keyboard users do not get lost.
  - The hidden side gets visibility: hidden in CSS, so it cannot be reached with Tab
    and is not read by screen readers.
  - With "reduce motion" the CSS shows the other side without the 3D rotation.
*/
(function () {
  "use strict";

  var cards = document.querySelectorAll("[data-flip]");

  function setFlipped(card, flipped) {
    var openButton = card.querySelector("[data-flip-open]");
    var backButton = card.querySelector("[data-flip-close]");

    card.classList.toggle("is-flipped", flipped);
    openButton.setAttribute("aria-expanded", flipped ? "true" : "false");

    // Move focus after the browser has updated the visible side
    window.requestAnimationFrame(function () {
      (flipped ? backButton : openButton).focus();
    });
  }

  for (var i = 0; i < cards.length; i++) {
    (function (card) {
      card.querySelector("[data-flip-open]").addEventListener("click", function () {
        setFlipped(card, true);
      });
      card.querySelector("[data-flip-close]").addEventListener("click", function () {
        setFlipped(card, false);
      });
    })(cards[i]);
  }
})();
