/*
  quiz.js — mini-game "Guess the country".
  - 5 questions. Each question shows a flag and 3 answer buttons.
  - Flags are simple SVG drawings made in code (no images, no emoji),
    so they look the same on Windows, macOS, Android and iOS.
  - All texts come from translations.js, so the game works in kk / ru / en.
  - Everything is built with createElement + textContent (no innerHTML).
*/
(function () {
  "use strict";

  var root = document.getElementById("quiz");
  if (!root || !window.I18n) {
    return;
  }

  var t = window.I18n.t;
  var TOTAL = 5;
  var SVG_NS = "http://www.w3.org/2000/svg";

  /*
    Flag data. Colors: real flag colors (hex) + a color name key for the
    text description (for screen readers).
    v3 = 3 vertical stripes, h3 = 3 horizontal, h2 = 2 horizontal,
    circle = Japan, cross = Nordic cross.
  */
  var FLAGS = {
    jp: { type: "circle" },
    fr: { type: "v3", colors: ["#0055A4", "#FFFFFF", "#EF4135"], names: ["blue", "white", "red"] },
    it: { type: "v3", colors: ["#009246", "#FFFFFF", "#CE2B37"], names: ["green", "white", "red"] },
    ie: { type: "v3", colors: ["#169B62", "#FFFFFF", "#FF883E"], names: ["green", "white", "orange"] },
    be: { type: "v3", colors: ["#000000", "#FDDA24", "#EF3340"], names: ["black", "yellow", "red"] },
    ng: { type: "v3", colors: ["#008751", "#FFFFFF", "#008751"], names: ["green", "white", "green"] },
    de: { type: "h3", colors: ["#000000", "#DD0000", "#FFCE00"], names: ["black", "red", "yellow"] },
    ru: { type: "h3", colors: ["#FFFFFF", "#0039A6", "#D52B1E"], names: ["white", "blue", "red"] },
    nl: { type: "h3", colors: ["#AE1C28", "#FFFFFF", "#21468B"], names: ["red", "white", "blue"] },
    at: { type: "h3", colors: ["#ED2939", "#FFFFFF", "#ED2939"], names: ["red", "white", "red"] },
    hu: { type: "h3", colors: ["#CE2939", "#FFFFFF", "#477050"], names: ["red", "white", "green"] },
    bg: { type: "h3", colors: ["#FFFFFF", "#00966E", "#D62612"], names: ["white", "green", "red"] },
    ee: { type: "h3", colors: ["#0072CE", "#000000", "#FFFFFF"], names: ["blue", "black", "white"] },
    lt: { type: "h3", colors: ["#FDB913", "#006A44", "#C1272D"], names: ["yellow", "green", "red"] },
    pl: { type: "h2", colors: ["#FFFFFF", "#DC143C"], names: ["white", "red"] },
    id: { type: "h2", colors: ["#CE1126", "#FFFFFF"], names: ["red", "white"] },
    ua: { type: "h2", colors: ["#0057B7", "#FFD700"], names: ["blue", "yellow"] },
    se: { type: "cross", bg: "#006AA7", cross: "#FECC00", bgName: "blue", crossName: "yellow" },
    fi: { type: "cross", bg: "#FFFFFF", cross: "#002F6C", bgName: "white", crossName: "darkblue" },
    dk: { type: "cross", bg: "#C8102E", cross: "#FFFFFF", bgName: "red", crossName: "white" }
  };
  var CODES = Object.keys(FLAGS);

  /* Game state. It is kept when the language changes, so only the texts change. */
  var state = {
    phase: "start",   // "start" | "question" | "result"
    questions: [],    // [{ answer: "fr", options: ["fr", "it", "de"] }, ...]
    index: 0,
    score: 0,
    chosen: null      // the code the visitor clicked, or null
  };

  /* ---------- helpers ---------- */

  function shuffle(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function makeQuestions() {
    var answers = shuffle(CODES).slice(0, TOTAL);
    return answers.map(function (answer) {
      var wrong = shuffle(CODES.filter(function (c) { return c !== answer; })).slice(0, 2);
      return { answer: answer, options: shuffle([answer].concat(wrong)) };
    });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (name) {
      node.setAttribute(name, attrs[name]);
    });
    return node;
  }

  function colorList(names) {
    return names.map(function (n) { return t("color." + n); }).join(", ");
  }

  /* Text description of the flag (it does not say the country name). */
  function describeFlag(code) {
    var f = FLAGS[code];
    var text;
    if (f.type === "circle") text = t("quiz.flag.circle");
    else if (f.type === "cross") text = t("quiz.flag.cross", { cross: t("color." + f.crossName), bg: t("color." + f.bgName) });
    else text = t("quiz.flag." + f.type, { colors: colorList(f.names) });
    return t("quiz.flagPrefix") + " " + text;
  }

  /* Draw the flag as SVG (viewBox 30 x 20). */
  function drawFlag(code) {
    var f = FLAGS[code];
    var svg = svgEl("svg", {
      viewBox: "0 0 30 20",
      "class": "quiz-flag",
      role: "img",
      "aria-label": describeFlag(code)
    });

    if (f.type === "v3") {
      f.colors.forEach(function (c, i) {
        svg.appendChild(svgEl("rect", { x: i * 10, y: 0, width: 10.05, height: 20, fill: c }));
      });
    } else if (f.type === "h3") {
      f.colors.forEach(function (c, i) {
        svg.appendChild(svgEl("rect", { x: 0, y: i * (20 / 3), width: 30, height: 20 / 3 + 0.05, fill: c }));
      });
    } else if (f.type === "h2") {
      f.colors.forEach(function (c, i) {
        svg.appendChild(svgEl("rect", { x: 0, y: i * 10, width: 30, height: 10.05, fill: c }));
      });
    } else if (f.type === "circle") {
      svg.appendChild(svgEl("rect", { x: 0, y: 0, width: 30, height: 20, fill: "#FFFFFF" }));
      svg.appendChild(svgEl("circle", { cx: 15, cy: 10, r: 6, fill: "#BC002D" }));
    } else if (f.type === "cross") {
      svg.appendChild(svgEl("rect", { x: 0, y: 0, width: 30, height: 20, fill: f.bg }));
      svg.appendChild(svgEl("rect", { x: 9, y: 0, width: 3.5, height: 20, fill: f.cross }));
      svg.appendChild(svgEl("rect", { x: 0, y: 8.25, width: 30, height: 3.5, fill: f.cross }));
    }
    return svg;
  }

  /* ---------- screens ---------- */

  function renderStart() {
    var box = el("div", "quiz-screen");
    box.appendChild(el("p", "quiz-intro", t("quiz.intro")));
    var start = el("button", "btn btn--primary", t("quiz.start"));
    start.type = "button";
    start.addEventListener("click", function () {
      newGame();
    });
    box.appendChild(start);
    return box;
  }

  function renderQuestion() {
    var q = state.questions[state.index];
    var answered = state.chosen !== null;
    var box = el("div", "quiz-screen");

    box.appendChild(el("p", "quiz-progress", t("quiz.progress", { n: state.index + 1, total: TOTAL })));

    var ask = el("h4", "quiz-ask", t("quiz.ask"));
    ask.id = "quiz-ask";
    ask.tabIndex = -1; // can receive focus from code
    box.appendChild(ask);

    box.appendChild(drawFlag(q.answer));

    var options = el("div", "quiz-options");
    options.setAttribute("role", "group");
    options.setAttribute("aria-label", t("quiz.answersLabel"));

    q.options.forEach(function (code) {
      var button = el("button", "quiz-option");
      button.type = "button";
      button.appendChild(el("span", "", t("country." + code)));

      if (answered) {
        button.disabled = true;
        if (code === q.answer) {
          button.classList.add("is-correct");
          var ok = el("span", "quiz-mark", "✓");
          ok.setAttribute("aria-hidden", "true");
          button.appendChild(ok);
        } else if (code === state.chosen) {
          button.classList.add("is-wrong");
          var no = el("span", "quiz-mark", "✗");
          no.setAttribute("aria-hidden", "true");
          button.appendChild(no);
        }
      } else {
        button.addEventListener("click", function () {
          answer(code);
        });
      }
      options.appendChild(button);
    });
    box.appendChild(options);

    // Feedback text is read by screen readers (aria-live)
    var feedback = el("p", "quiz-feedback");
    feedback.setAttribute("role", "status");
    if (answered) {
      var right = state.chosen === q.answer;
      feedback.textContent = right
        ? t("quiz.correct")
        : t("quiz.wrong", { country: t("country." + q.answer) });
      feedback.classList.add(right ? "is-correct" : "is-wrong");
    }
    box.appendChild(feedback);

    if (answered) {
      var isLast = state.index === TOTAL - 1;
      var next = el("button", "btn btn--primary quiz-next", t(isLast ? "quiz.finish" : "quiz.next"));
      next.type = "button";
      next.id = "quiz-next";
      next.addEventListener("click", function () {
        if (isLast) {
          state.phase = "result";
          render("quiz-result-title");
        } else {
          state.index += 1;
          state.chosen = null;
          render("quiz-ask");
        }
      });
      box.appendChild(next);
    }
    return box;
  }

  function renderResult() {
    var box = el("div", "quiz-screen quiz-result");
    var title = el("h4", "quiz-ask", t("quiz.resultTitle"));
    title.id = "quiz-result-title";
    title.tabIndex = -1;
    box.appendChild(title);

    box.appendChild(el("p", "quiz-score", t("quiz.score", { score: state.score, total: TOTAL })));

    var msgKey = state.score === TOTAL ? "quiz.msg.perfect"
      : state.score >= 3 ? "quiz.msg.good"
      : "quiz.msg.low";
    box.appendChild(el("p", "quiz-intro", t(msgKey)));

    var again = el("button", "btn btn--primary", t("quiz.again"));
    again.type = "button";
    again.addEventListener("click", function () {
      newGame();
    });
    box.appendChild(again);
    return box;
  }

  /* Draw the current screen. focusId = element that gets keyboard focus after drawing. */
  function render(focusId) {
    var screen;
    if (state.phase === "start") screen = renderStart();
    else if (state.phase === "question") screen = renderQuestion();
    else screen = renderResult();

    root.replaceChildren ? root.replaceChildren(screen) : (root.textContent = "", root.appendChild(screen));

    if (focusId) {
      var target = document.getElementById(focusId);
      if (target) target.focus();
    }
  }

  /* ---------- game actions ---------- */

  function newGame() {
    state.phase = "question";
    state.questions = makeQuestions();
    state.index = 0;
    state.score = 0;
    state.chosen = null;
    render("quiz-ask");
  }

  function answer(code) {
    if (state.chosen !== null) return;
    state.chosen = code;
    if (code === state.questions[state.index].answer) {
      state.score += 1;
    }
    render("quiz-next"); // focus moves to "Next question"
  }

  // Language changed: draw the same screen again with new texts
  window.I18n.onChange(function () {
    render(null);
  });

  render(null);
})();
