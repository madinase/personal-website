/*
  skills-physics.js — "Skills playground".
  Skill blocks fall into a box with gravity. Visitors can drag and throw them
  with the mouse or a finger. Uses Matter.js 0.20.0 (MIT License, js/vendor/matter.min.js).

  Rules:
  - The canvas is decoration only (aria-hidden="true"). The same skills are
    shown as a normal text list (#skills-list) for screen readers and keyboard users.
  - The block labels are read from that list, so the skills are written in one place.
  - The physics starts only when the box is visible on screen (IntersectionObserver)
    and stops when it is not visible, to save battery and CPU.
  - Walls on all four sides + a position check, so blocks never leave the box.
  - prefers-reduced-motion: no falling; blocks are placed already lying on the
    floor, but they can still be dragged.
  - On touch screens a finger on a block drags it; a finger on an empty
    place scrolls the page as usual.
*/
(function () {
  "use strict";

  var box = document.getElementById("skills-box");
  var canvas = document.getElementById("skills-canvas");
  var list = document.getElementById("skills-list");
  var resetButton = document.getElementById("skills-reset");

  if (!box || !canvas || !list) {
    return;
  }

  // If Matter.js could not load, hide the playground. The text list stays.
  if (!window.Matter || !canvas.getContext) {
    var playground = box.closest(".playground");
    if (playground) playground.hidden = true;
    return;
  }

  var Engine = Matter.Engine;
  var Bodies = Matter.Bodies;
  var Body = Matter.Body;
  var Composite = Matter.Composite;
  var Constraint = Matter.Constraint;
  var Query = Matter.Query;
  var Events = Matter.Events;
  var Sleeping = Matter.Sleeping;

  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- settings ---------- */
  var BLOCK_HEIGHT = 38;   // changed by updateBlockSize() for small boxes
  var BLOCK_RADIUS = 8;
  var PADDING_X = 15;      // space between text and block edge
  var WALL = 200;          // thick walls: fast blocks cannot jump through them
  var STEP = 1000 / 60;    // physics step in ms (60 times per second)
  var MAX_SPEED = 35;
  var DROP_DELAY = 90;     // ms between two falling blocks
  var FONT_FAMILY = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
  var FONT = "500 13.5px " + FONT_FAMILY;

  /* Smaller blocks on phones, so all skills fit into the box */
  function updateBlockSize() {
    var small = width < 520;
    BLOCK_HEIGHT = small ? 32 : 38;
    PADDING_X = small ? 10 : 15;
    FONT = (small ? "500 12px " : "500 13.5px ") + FONT_FAMILY;
  }

  // Labels come from the text list in index.html
  var labels = [];
  var items = list.querySelectorAll("li");
  for (var i = 0; i < items.length; i++) {
    labels.push(items[i].textContent.trim());
  }

  /* ---------- state ---------- */
  var engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1;

  var width = 0;
  var height = 0;
  var walls = [];
  var blocks = [];
  var dropTimers = [];
  var drag = null;          // { constraint, body, pointerId }
  var hoverBody = null;
  var started = false;
  var visible = false;
  var rafId = null;
  var lastTime = 0;
  var timeBank = 0;
  var colors = {};

  /* ---------- helpers ---------- */

  function readColors() {
    var style = getComputedStyle(document.documentElement);
    function css(name, fallback) {
      var value = style.getPropertyValue(name).trim();
      return value || fallback;
    }
    colors.block = css("--pg-block", "#18181b");
    colors.border = css("--pg-border", "#3f3f46");
    colors.text = css("--pg-text", "#ededef");
    colors.accent = css("--pg-accent", "#5b9dff");
    colors.accent2 = css("--pg-accent-2", "#a78bfa");
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  /* Canvas size = box size (sharp on Retina screens) */
  function resizeCanvas() {
    width = box.clientWidth;
    height = box.clientHeight;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    updateBlockSize();
  }

  /* 4 static walls just outside the visible box */
  function buildWalls() {
    if (walls.length) {
      Composite.remove(engine.world, walls);
    }
    var options = { isStatic: true, friction: 0.6, restitution: 0.2 };
    walls = [
      Bodies.rectangle(width / 2, height + WALL / 2, width + WALL * 2, WALL, options), // floor
      Bodies.rectangle(width / 2, -WALL / 2, width + WALL * 2, WALL, options),         // ceiling
      Bodies.rectangle(-WALL / 2, height / 2, WALL, height + WALL * 2, options),       // left
      Bodies.rectangle(width + WALL / 2, height / 2, WALL, height + WALL * 2, options) // right
    ];
    Composite.add(engine.world, walls);
  }

  function blockWidth(label) {
    ctx.font = FONT;
    var w = Math.ceil(ctx.measureText(label).width + PADDING_X * 2);
    return Math.min(w, Math.max(80, width - 16)); // never wider than the box
  }

  function createBlock(label, index, x, y, angle) {
    var w = blockWidth(label);
    var body = Bodies.rectangle(x, y, w, BLOCK_HEIGHT, {
      chamfer: { radius: BLOCK_RADIUS },
      restitution: 0.3,
      friction: 0.4,
      frictionAir: 0.012,
      density: 0.002,
      angle: angle || 0
    });
    body.plugin.skill = { label: label, w: w, h: BLOCK_HEIGHT, font: FONT, accent: index % 4 === 0 ? 1 : index % 4 === 2 ? 2 : 0 };
    blocks.push(body);
    Composite.add(engine.world, body);
    return body;
  }

  function clearBlocks() {
    dropTimers.forEach(clearTimeout);
    dropTimers = [];
    stopDrag();
    if (blocks.length) {
      Composite.remove(engine.world, blocks);
    }
    blocks = [];
  }

  /* Normal mode: blocks fall one after another from the top of the box */
  function dropBlocks() {
    labels.forEach(function (label, index) {
      var timer = setTimeout(function () {
        var w = blockWidth(label);
        var x = random(w / 2 + 8, Math.max(w / 2 + 8, width - w / 2 - 8));
        createBlock(label, index, x, BLOCK_HEIGHT, random(-0.4, 0.4));
      }, index * DROP_DELAY);
      dropTimers.push(timer);
    });
  }

  /* Reduced motion: blocks are already lying in rows on the floor */
  function placeBlocks() {
    var gap = 8;
    var x = gap;
    var y = height - gap - BLOCK_HEIGHT / 2;
    labels.forEach(function (label, index) {
      var w = blockWidth(label);
      if (x + w > width - gap && x > gap) {
        x = gap;
        y -= BLOCK_HEIGHT + 4;
      }
      var body = createBlock(label, index, x + w / 2, y, 0);
      Sleeping.set(body, true); // lying still until someone touches it
      x += w + gap;
    });
  }

  function resetBlocks() {
    clearBlocks();
    if (reduceMotion.matches) {
      placeBlocks();
    } else {
      dropBlocks();
    }
  }

  /* Keep every block inside the box (extra safety on top of the walls) */
  function keepInside() {
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      var half = b.plugin.skill.w / 2;
      var bh = b.plugin.skill.h;
      var minX = Math.min(half, width / 2);
      var maxX = Math.max(width - half, width / 2);
      var minY = bh / 2;
      var maxY = height - bh / 2;
      var x = b.position.x;
      var y = b.position.y;
      var outside = x < minX - 20 || x > maxX + 20 || y < minY - 20 || y > maxY + 20;
      if (outside) {
        Body.setPosition(b, {
          x: Math.min(Math.max(x, minX), maxX),
          y: Math.min(Math.max(y, minY), maxY)
        });
        Body.setVelocity(b, { x: 0, y: 0 });
      }
      // Limit the speed of very hard throws
      var speed = Math.sqrt(b.velocity.x * b.velocity.x + b.velocity.y * b.velocity.y);
      if (speed > MAX_SPEED) {
        Body.setVelocity(b, { x: b.velocity.x * MAX_SPEED / speed, y: b.velocity.y * MAX_SPEED / speed });
      }
    }
  }
  Events.on(engine, "afterUpdate", keepInside);

  /* ---------- drawing ---------- */

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.font = FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      var info = b.plugin.skill;
      var active = (drag && drag.body === b) || hoverBody === b;

      ctx.save();
      ctx.translate(b.position.x, b.position.y);
      ctx.rotate(b.angle);

      roundedRect(-info.w / 2, -info.h / 2, info.w, info.h, BLOCK_RADIUS);
      ctx.fillStyle = colors.block;
      ctx.fill();
      ctx.lineWidth = active ? 2 : 1;
      ctx.strokeStyle = active ? colors.accent
        : info.accent === 1 ? colors.accent
        : info.accent === 2 ? colors.accent2
        : colors.border;
      ctx.stroke();

      ctx.fillStyle = colors.text;
      ctx.font = info.font;
      ctx.fillText(info.label, 0, 1);
      ctx.restore();
    }
  }

  /* ---------- main loop (fixed 60 steps per second on every screen) ---------- */

  function frame(time) {
    if (!lastTime) lastTime = time;
    timeBank += Math.min(time - lastTime, 100);
    lastTime = time;
    while (timeBank >= STEP) {
      Engine.update(engine, STEP);
      timeBank -= STEP;
    }
    draw();
    rafId = window.requestAnimationFrame(frame);
  }

  function startLoop() {
    if (rafId === null) {
      lastTime = 0;
      timeBank = 0;
      rafId = window.requestAnimationFrame(frame);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  /* ---------- dragging (mouse, pen and touch) ---------- */

  function pointFromEvent(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(Math.max(event.clientX - rect.left, 0), width),
      y: Math.min(Math.max(event.clientY - rect.top, 0), height)
    };
  }

  function blockAt(point) {
    var hits = Query.point(blocks, point);
    return hits.length ? hits[hits.length - 1] : null;
  }

  function stopDrag() {
    if (drag) {
      Composite.remove(engine.world, drag.constraint);
      if (canvas.hasPointerCapture && canvas.hasPointerCapture(drag.pointerId)) {
        canvas.releasePointerCapture(drag.pointerId);
      }
      drag = null;
      canvas.classList.remove("is-dragging");
    }
  }

  canvas.addEventListener("pointerdown", function (event) {
    var point = pointFromEvent(event);
    var body = blockAt(point);
    if (!body) return;

    event.preventDefault();
    stopDrag();
    Sleeping.set(body, false);
    var constraint = Constraint.create({
      pointA: point,
      bodyB: body,
      pointB: { x: point.x - body.position.x, y: point.y - body.position.y },
      length: 0,
      stiffness: 0.2,
      damping: 0.1
    });
    Composite.add(engine.world, constraint);
    drag = { constraint: constraint, body: body, pointerId: event.pointerId };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add("is-dragging");
  });

  canvas.addEventListener("pointermove", function (event) {
    var point = pointFromEvent(event);
    if (drag && event.pointerId === drag.pointerId) {
      drag.constraint.pointA = point;
      Sleeping.set(drag.body, false);
      return;
    }
    if (event.pointerType === "mouse") {
      hoverBody = blockAt(point);
      canvas.classList.toggle("is-over-block", !!hoverBody);
    }
  });

  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("pointerleave", function () {
    hoverBody = null;
    canvas.classList.remove("is-over-block");
  });

  /* Touch: block under the finger → drag it (no page scroll);
     empty place → the page scrolls as usual. */
  canvas.addEventListener("touchstart", function (event) {
    var touch = event.touches[0];
    if (touch && blockAt(pointFromEvent(touch))) {
      event.preventDefault();
    }
  }, { passive: false });

  canvas.addEventListener("touchmove", function (event) {
    if (drag) event.preventDefault();
  }, { passive: false });

  /* ---------- start / stop ---------- */

  function setup() {
    readColors();
    resizeCanvas();
    lastWidth = box.clientWidth;
    buildWalls();
    resetBlocks();
  }

  function start() {
    if (!started) {
      started = true;
      var fontReady = document.fonts && document.fonts.load
        ? document.fonts.load(FONT).catch(function () {})
        : Promise.resolve();
      fontReady.then(function () {
        setup();
        if (visible && !document.hidden) startLoop();
      });
      return;
    }
    if (!document.hidden) startLoop();
  }

  // Start only when the box is on the screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start();
      else stopLoop();
    }, { threshold: 0.15 }).observe(box);
  } else {
    visible = true;
    start();
  }

  // Pause when the browser tab is hidden
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopLoop();
    else if (visible && started) startLoop();
  });

  // The box changed size (window resize, phone rotation)
  var lastWidth = 0;
  function onResize() {
    if (!started || box.clientWidth === lastWidth) return;
    lastWidth = box.clientWidth;
    resizeCanvas();
    buildWalls();
    keepInside();
    if (!rafId) draw();
  }
  if ("ResizeObserver" in window) {
    new ResizeObserver(onResize).observe(box);
  } else {
    window.addEventListener("resize", onResize);
  }

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      if (!started) {
        start();
        return;
      }
      resetBlocks();
    });
  }
})();
