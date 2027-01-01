// 生成物。手で直さない。直すのは src/neko-hiza/（直したら docker compose run --rm build-neko-hiza で作り直す）
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/neko-hiza/domain/items.ts
  var ITEMS = [
    { id: "remote", name: "リモコン", progress: 3, meters: 1, title: "ふつうの飼い主", shareName: "リモコン" },
    { id: "chips", name: "ポテチ", progress: 8, meters: 3, title: "横着な飼い主", shareName: "ポテチ" },
    { id: "tea", name: "冷蔵庫の麦茶", progress: 14, meters: 8, title: "台所まで届く飼い主", shareName: "冷蔵庫の麦茶" },
    { id: "parcel", name: "玄関の荷物", progress: 22, meters: 15, title: "置き配いらずの飼い主", shareName: "玄関の荷物" },
    { id: "circular", name: "隣の家の回覧板", progress: 31, meters: 40, title: "ご近所に知られた飼い主", shareName: "隣の家の回覧板" },
    { id: "onigiri", name: "隣町のコンビニのおにぎり", progress: 42, meters: 5e3, title: "隣町まで届く飼い主", shareName: "コンビニのおにぎり" },
    { id: "fuji", name: "富士山の山頂の石", progress: 55, meters: 1e5, title: "登らない登山家", shareName: "富士山の山頂の石" },
    { id: "moon", name: "月の石", progress: 70, meters: 38e7, title: "人類の飼い主", shareName: "月の石" }
  ];
  var NO_ITEM_TITLE = "猫に負けた人";
  var GOAL_PROGRESS = 70;
  function takenItems(progress) {
    return ITEMS.filter((item) => item.progress <= progress);
  }
  function nextItem(progress) {
    return ITEMS.find((item) => item.progress > progress) ?? null;
  }

  // src/neko-hiza/domain/game.ts
  var TICKS_PER_SECOND = 60;
  var TIME_LIMIT_SECONDS = 60;
  var ACCELERATION = 1.6;
  var MAX_SPEED = 2.2;
  var BRAKE = 14;
  var SLEEP_SECONDS = [1.6, 4.5];
  var PEEK_SECONDS = [0.8, 1.6];
  var EAR_SECONDS_AT_START = 0.75;
  var EAR_SECONDS_AT_GOAL = 0.55;
  var TIME_LIMIT_TICKS = TIME_LIMIT_SECONDS * TICKS_PER_SECOND;
  function ticksOf(seconds) {
    return Math.round(seconds * TICKS_PER_SECOND);
  }
  function between([min, max], random) {
    return min + (max - min) * random();
  }
  function startGame(random) {
    return {
      tick: 0,
      carry: 0,
      progress: 0,
      speed: 0,
      cat: { phase: "sleeping", ticksLeft: ticksOf(between(SLEEP_SECONDS, random)) },
      ending: null
    };
  }
  function earSeconds(progress) {
    return EAR_SECONDS_AT_START + (EAR_SECONDS_AT_GOAL - EAR_SECONDS_AT_START) * (progress / GOAL_PROGRESS);
  }
  function secondsLeft(game) {
    return (TIME_LIMIT_TICKS - game.tick) / TICKS_PER_SECOND;
  }
  function stopArm(game) {
    return { ...game, speed: 0 };
  }
  function nextCat(cat, progress, random) {
    if (cat.ticksLeft > 1) return { ...cat, ticksLeft: cat.ticksLeft - 1 };
    switch (cat.phase) {
      case "sleeping":
        return { phase: "ear", ticksLeft: ticksOf(earSeconds(progress)) };
      case "ear":
        return { phase: "peeking", ticksLeft: ticksOf(between(PEEK_SECONDS, random)) };
      case "peeking":
        return { phase: "sleeping", ticksLeft: ticksOf(between(SLEEP_SECONDS, random)) };
    }
  }
  function endingOf(progress, speed, phase, tick) {
    if (progress >= GOAL_PROGRESS) return "moon";
    if (phase === "peeking" && speed > 0) return "caught";
    if (tick >= TIME_LIMIT_TICKS) return "numb";
    return null;
  }
  function step(game, holding, random) {
    const change = (holding ? ACCELERATION : -BRAKE) / TICKS_PER_SECOND;
    const speed = Math.min(MAX_SPEED, Math.max(0, game.speed + change));
    const progress = Math.min(GOAL_PROGRESS, game.progress + speed / TICKS_PER_SECOND);
    const cat = nextCat(game.cat, progress, random);
    const tick = game.tick + 1;
    return { ...game, tick, progress, speed, cat, ending: endingOf(progress, speed, cat.phase, tick) };
  }
  function advance(game, holding, seconds, random) {
    if (game.ending) return game;
    const total = game.carry + seconds;
    const ticks = Math.floor(total * TICKS_PER_SECOND + 1e-6);
    let next = { ...game, carry: Math.max(0, total - ticks / TICKS_PER_SECOND) };
    for (let i = 0; i < ticks && !next.ending; i++) next = step(next, holding, random);
    return next;
  }

  // src/neko-hiza/application/best.ts
  var BEST_KEY = "neko-hiza";
  var VERSION = 1;
  function loadBest(store2) {
    try {
      const saved = JSON.parse(store2.get(BEST_KEY) ?? "null");
      if (typeof saved !== "object" || saved === null || !("v" in saved) || !("best" in saved)) return null;
      const { v, best } = saved;
      if (v !== VERSION || typeof best !== "number") return null;
      return best >= 0 && best <= GOAL_PROGRESS ? best : null;
    } catch {
      return null;
    }
  }
  function saveBest(store2, progress) {
    try {
      store2.set(BEST_KEY, JSON.stringify({ v: VERSION, best: progress }));
      return true;
    } catch {
      return false;
    }
  }

  // src/neko-hiza/domain/distance.ts
  function metersAt(progress) {
    const first = ITEMS[0];
    const last = ITEMS[ITEMS.length - 1];
    if (progress <= first.progress) return Math.max(0, progress) / first.progress * first.meters;
    if (progress >= last.progress) return last.meters;
    const index = ITEMS.findIndex((item) => item.progress > progress);
    const from = ITEMS[index - 1];
    const to = ITEMS[index];
    const ratio = (progress - from.progress) / (to.progress - from.progress);
    return from.meters * (to.meters / from.meters) ** ratio;
  }
  function round(value) {
    return value < 9.95 ? Math.round(value * 10) / 10 : Math.round(value);
  }
  function formatDistance(meters) {
    if (round(meters) < 1e3) return `${round(meters)} m`;
    const km = meters / 1e3;
    if (round(km) < 1e4) return `${round(km).toLocaleString("en-US")} km`;
    return `${round(km / 1e4)} 万 km`;
  }
  function formatGap(meters) {
    return formatDistance(Math.max(0.1, meters));
  }

  // src/neko-hiza/application/result.ts
  var SHARE_URL = "https://fu-koro.com/neko-hiza/?utm_source=share";
  var COMMENTS = {
    caught: "猫は、もう戻ってきません",
    numb: "猫は、まだ寝ています",
    moon: "猫は、まだ寝ています"
  };
  function resultOf(progress, ending) {
    const items = takenItems(progress);
    const next = nextItem(progress);
    const meters = metersAt(progress);
    return {
      ending,
      progress,
      items,
      distance: formatDistance(meters),
      title: items.at(-1)?.title ?? NO_ITEM_TITLE,
      comment: COMMENTS[ending],
      next: next && { name: next.name, gap: formatGap(next.meters - meters) }
    };
  }
  function shareText(result) {
    const last = result.items.at(-1);
    const story = last ? `腕を ${result.distance} 伸ばして${last.shareName}を取りました。` : "何も取れませんでした。";
    return `膝に猫がいるので、${story}
称号「${result.title}」
#猫が膝にいるので動けません`;
  }

  // src/neko-hiza/application/Session.ts
  var MAX_FRAME_SECONDS = 0.1;
  var ENDING_SECONDS = 1.1;
  var RESTART_GUARD_SECONDS = 0.4;
  var ROUNDING = 1e-9;
  var Session = class {
    constructor(deps) {
      __publicField(this, "deps", deps);
      __publicField(this, "phase", "start");
      __publicField(this, "game");
      __publicField(this, "holding", false);
      __publicField(this, "result", null);
      __publicField(this, "best");
      __publicField(this, "isNewBest", false);
      __publicField(this, "endingSeconds", 0);
      __publicField(this, "resultSeconds", 0);
      this.game = startGame(deps.random);
      this.best = loadBest(deps.store);
    }
    view() {
      const { phase, game, holding, result, best, isNewBest, endingSeconds } = this;
      return { phase, game, holding, result, best, isNewBest, endingSeconds, canRestart: this.canRestart() };
    }
    start() {
      if (this.phase !== "start" && !this.canRestart()) return;
      this.game = startGame(this.deps.random);
      this.phase = "playing";
      this.holding = false;
      this.result = null;
      this.isNewBest = false;
      this.endingSeconds = 0;
      this.resultSeconds = 0;
    }
    press() {
      if (this.phase === "playing") this.holding = true;
    }
    release() {
      this.holding = false;
    }
    frame(seconds) {
      const elapsed = Math.min(MAX_FRAME_SECONDS, Math.max(0, seconds));
      if (this.phase === "result") this.resultSeconds += elapsed;
      if (this.phase === "ending") {
        this.endingSeconds += elapsed;
        if (this.endingSeconds >= ENDING_SECONDS - ROUNDING) this.phase = "result";
      }
      if (this.phase !== "playing") return;
      this.game = advance(this.game, this.holding, elapsed, this.deps.random);
      if (this.game.ending) this.finish(resultOf(this.game.progress, this.game.ending));
    }
    hide() {
      if (this.phase !== "playing") return;
      this.phase = "paused";
      this.holding = false;
      this.game = stopArm(this.game);
    }
    resume() {
      if (this.phase === "paused") this.phase = "playing";
    }
    finish(result) {
      this.phase = "ending";
      this.holding = false;
      this.result = result;
      if (result.progress > (this.best ?? 0)) {
        this.best = result.progress;
        this.isNewBest = true;
        saveBest(this.deps.store, result.progress);
      }
      this.deps.onPlayed();
    }
    canRestart() {
      return this.phase === "result" && this.resultSeconds >= RESTART_GUARD_SECONDS - ROUNDING;
    }
  };

  // src/neko-hiza/ui/PressGuard.ts
  var PressGuard = class {
    constructor() {
      __publicField(this, "held", /* @__PURE__ */ new Set());
      __publicField(this, "stale", false);
    }
    down(pointerId) {
      this.held.add(pointerId);
      this.stale = false;
    }
    up(pointerId) {
      this.held.delete(pointerId);
    }
    /** 結果の画面を出した */
    reveal() {
      this.stale = this.held.size > 0;
    }
    /** この click を受けてよいか。キーボードからの click は detail が 0 になる */
    allows(detail) {
      return detail === 0 || !this.stale;
    }
  };

  // src/neko-hiza/ui/art.ts
  var INK = "#2b1d2e";
  var SKIN = "#f7cda6";
  var SLEEVE = "#e0473a";
  var SLEEVE_DARK = "#b93128";
  var FUR = "#f39a3d";
  var FUR_DARK = "#c86f1e";
  var CREAM = "#fff3df";
  var ARM_HEIGHT = 112;
  var SHOULDER_X = -6;
  var STACK_STEP = 21;
  function roundRect(ctx, x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2);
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
  function shape(ctx, fill, trace, line = 3) {
    ctx.beginPath();
    trace();
    ctx.fillStyle = fill;
    ctx.fill();
    if (line > 0) {
      ctx.lineWidth = line;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }
  function stroke(ctx, color, width, trace) {
    ctx.beginPath();
    trace();
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function placed(ctx, x, y, scale, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    draw();
    ctx.restore();
  }
  var ITEM_ART = {
    remote: (ctx) => {
      shape(ctx, "#3c4257", () => roundRect(ctx, -7, -16, 14, 32, 4));
      shape(ctx, "#ff5a4f", () => ctx.arc(0, -10, 2.5, 0, 7), 0);
      for (const y of [-3, 3, 9]) shape(ctx, "#d7dcea", () => ctx.rect(-4, y, 8, 3), 0);
    },
    chips: (ctx) => {
      shape(ctx, "#ffd23f", () => {
        ctx.moveTo(-12, -16);
        ctx.lineTo(12, -16);
        ctx.quadraticCurveTo(9, 0, 13, 16);
        ctx.lineTo(-13, 16);
        ctx.quadraticCurveTo(-9, 0, -12, -16);
      });
      shape(ctx, "#e0473a", () => ctx.ellipse(0, 0, 8, 6, -0.3, 0, 7), 0);
      shape(ctx, "#ffe9a6", () => ctx.ellipse(0, 1, 5, 3.5, -0.3, 0, 7), 0);
    },
    tea: (ctx) => {
      shape(ctx, "#a5612a", () => roundRect(ctx, -10, -9, 20, 25, 3));
      shape(ctx, "#f4f7fa", () => roundRect(ctx, -8, -16, 16, 7, 2));
      shape(ctx, "#fff3df", () => ctx.rect(-6, -2, 12, 9), 0);
    },
    parcel: (ctx) => {
      shape(ctx, "#cf9c62", () => ctx.rect(-16, -13, 32, 28));
      shape(ctx, "#f0d6ab", () => ctx.rect(-4, -12, 8, 26), 0);
      shape(ctx, "#ffffff", () => ctx.rect(6, 2, 7, 7), 0);
    },
    circular: (ctx) => {
      shape(ctx, "#4fa06a", () => roundRect(ctx, -12, -15, 24, 31, 2));
      shape(ctx, "#ffffff", () => ctx.rect(-8, -8, 16, 20), 0);
      shape(ctx, "#c9ccd6", () => roundRect(ctx, -5, -18, 10, 6, 2), 2);
      for (const y of [-3, 2, 7]) stroke(ctx, "#8a8fa3", 1.6, () => {
        ctx.moveTo(-5, y);
        ctx.lineTo(5, y);
      });
    },
    onigiri: (ctx) => {
      shape(ctx, "#ffffff", () => {
        ctx.moveTo(0, -16);
        ctx.quadraticCurveTo(6, -16, 15, 8);
        ctx.quadraticCurveTo(17, 15, 8, 15);
        ctx.lineTo(-8, 15);
        ctx.quadraticCurveTo(-17, 15, -15, 8);
        ctx.quadraticCurveTo(-6, -16, 0, -16);
      });
      shape(ctx, "#25352f", () => ctx.rect(-6, 3, 12, 11.5), 0);
    },
    fuji: (ctx) => {
      shape(ctx, "#7d8597", () => {
        ctx.moveTo(-14, 12);
        ctx.lineTo(-11, -6);
        ctx.lineTo(0, -14);
        ctx.lineTo(13, -5);
        ctx.lineTo(15, 12);
        ctx.closePath();
      });
      shape(ctx, "#ffffff", () => {
        ctx.moveTo(-9, -6);
        ctx.lineTo(0, -12.5);
        ctx.lineTo(10, -4.5);
        ctx.lineTo(4, -2);
        ctx.lineTo(0, -5);
        ctx.lineTo(-4, -1);
        ctx.closePath();
      }, 0);
    },
    moon: (ctx) => {
      shape(ctx, "#ffe48a", () => ctx.ellipse(0, 1, 15, 14, 0, 0, 7));
      for (const [x, y, r] of [[-5, -3, 3.5], [5, 4, 4], [5, -6, 2]]) {
        shape(ctx, "#dcb84e", () => ctx.arc(x, y, r, 0, 7), 0);
      }
    }
  };
  function drawItem(ctx, id, x, y, size) {
    placed(ctx, x, y, size / 34, () => ITEM_ART[id](ctx));
  }
  function drawCatFace(ctx, mood, lift) {
    const ears = mood === "sleeping" ? 0 : 13;
    for (const side of [-1, 1]) {
      shape(ctx, FUR, () => {
        ctx.moveTo(side * 23, -6);
        ctx.lineTo(side * (22 + ears * 0.3), -27 - ears);
        ctx.lineTo(side * 5, -20);
        ctx.closePath();
      });
      shape(ctx, "#ffb7a8", () => {
        ctx.moveTo(side * 19, -12);
        ctx.lineTo(side * 19, -22 - ears);
        ctx.lineTo(side * 10, -18);
        ctx.closePath();
      }, 0);
    }
    shape(ctx, FUR, () => ctx.ellipse(0, 0, 27, 22, 0, 0, 7));
    shape(ctx, CREAM, () => ctx.ellipse(0, 8, 14, 10, 0, 0, 7), 0);
    for (const x of [-7, 0, 7]) stroke(ctx, FUR_DARK, 3, () => {
      ctx.moveTo(x, -18);
      ctx.lineTo(x * 0.8, -11);
    });
    for (const side of [-1, 1]) {
      if (mood === "peeking") {
        shape(ctx, "#fff7b0", () => ctx.arc(side * 11, -2, 7.5, 0, Math.PI), 2.5);
        shape(ctx, INK, () => ctx.arc(side * 11 + 2, -1.5, 4, 0, Math.PI), 0);
        stroke(ctx, INK, 3.5, () => {
          ctx.moveTo(side * 11 - 9, -2);
          ctx.lineTo(side * 11 + 9, -2);
        });
      } else {
        stroke(ctx, INK, 2.6, () => ctx.arc(side * 11, -3, 5.5, 0.25, Math.PI - 0.25));
      }
      for (const y of [5, 10]) stroke(ctx, INK, 1.4, () => {
        ctx.moveTo(side * 16, y);
        ctx.lineTo(side * 32, y - 2 + (y - 5) * 0.8 - lift);
      });
    }
    shape(ctx, "#d9576a", () => {
      ctx.moveTo(-3, 4);
      ctx.lineTo(3, 4);
      ctx.lineTo(0, 7.5);
      ctx.closePath();
    }, 0);
    stroke(ctx, INK, 2, () => {
      ctx.moveTo(-5, 10);
      ctx.quadraticCurveTo(-2.5, 12.5, 0, 8.5);
      ctx.quadraticCurveTo(2.5, 12.5, 5, 10);
    });
  }
  function drawLapCat(ctx, mood, stacked, breath) {
    stroke(ctx, INK, 15, () => {
      ctx.moveTo(-26, -46);
      ctx.bezierCurveTo(-62, -34, -50, -16, -18, -24);
    });
    stroke(ctx, FUR, 9.5, () => {
      ctx.moveTo(-26, -46);
      ctx.bezierCurveTo(-62, -34, -50, -16, -18, -24);
    });
    const top = -56 - 24 - breath;
    shape(ctx, FUR, () => ctx.ellipse(12, -50 - breath / 2, 52, 29 + breath / 2, 0, 0, 7));
    for (const x of [-16, -2, 12]) {
      stroke(ctx, FUR_DARK, 5, () => {
        ctx.moveTo(x, top + 6);
        ctx.quadraticCurveTo(x + 4, top + 14, x + 1, top + 21);
      });
    }
    stacked.forEach((item, i) => drawItem(ctx, item.id, 4 + (i % 2 === 0 ? -3 : 3), top - 12 - i * STACK_STEP, 31));
    ctx.save();
    ctx.translate(60, -54 - breath / 2);
    drawCatFace(ctx, mood, mood === "peeking" ? 3 : 0);
    ctx.restore();
    for (const x of [34, 50]) shape(ctx, CREAM, () => ctx.ellipse(x, -24, 9, 6, 0, 0, 7), 2.5);
  }
  function drawLeavingCat(ctx, x, floorY, scale) {
    placed(ctx, x, floorY, scale, () => {
      for (const side of [-1, 1]) {
        shape(ctx, FUR, () => roundRect(ctx, side * 13 - 6, -20, 12, 22, 5));
        shape(ctx, FUR, () => {
          ctx.moveTo(side * 17, -62);
          ctx.lineTo(side * 16, -84);
          ctx.lineTo(side * 3, -74);
          ctx.closePath();
        });
      }
      shape(ctx, FUR, () => ctx.ellipse(0, -60, 20, 17, 0, 0, 7));
      shape(ctx, FUR, () => ctx.ellipse(0, -32, 25, 23, 0, 0, 7));
      for (const y of [-46, -36]) stroke(ctx, FUR_DARK, 4, () => {
        ctx.moveTo(-9, y);
        ctx.quadraticCurveTo(0, y + 5, 9, y);
      });
      stroke(ctx, INK, 13, () => {
        ctx.moveTo(0, -30);
        ctx.bezierCurveTo(6, -60, 34, -58, 26, -92);
      });
      stroke(ctx, FUR, 7.5, () => {
        ctx.moveTo(0, -30);
        ctx.bezierCurveTo(6, -60, 34, -58, 26, -92);
      });
    });
  }
  function drawArm(ctx, fromX, toX, y, scale, markOffset) {
    const wrist = Math.max(fromX + 4 * scale, toX - 16 * scale);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const line = (x1, x2) => () => {
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
    };
    stroke(ctx, INK, 20 * scale, line(wrist, toX - 4 * scale));
    stroke(ctx, SKIN, 14 * scale, line(wrist, toX - 4 * scale));
    stroke(ctx, INK, 30 * scale, line(fromX, wrist));
    stroke(ctx, SLEEVE, 24 * scale, line(fromX, wrist));
    const gap = 42 * scale;
    for (let x = wrist - markOffset * scale % gap; x > fromX; x -= gap) {
      if (x < wrist - 6 * scale) stroke(ctx, SLEEVE_DARK, 3 * scale, () => {
        ctx.moveTo(x, y - 9 * scale);
        ctx.quadraticCurveTo(x + 5 * scale, y, x, y + 9 * scale);
      });
    }
    ctx.translate(toX, y);
    ctx.scale(scale, scale);
    shape(ctx, SKIN, () => ctx.ellipse(0, 0, 13, 12, 0, 0, 7));
    for (const fy of [-8, -1, 6]) shape(ctx, SKIN, () => roundRect(ctx, 5, fy - 3.5, 15, 7, 3.5), 2.5);
    shape(ctx, SKIN, () => ctx.ellipse(3, 11, 9, 4.5, 0.4, 0, 7), 2.5);
    ctx.restore();
  }
  function drawOwner(ctx, { x, floorY, scale, mood }) {
    placed(ctx, x, floorY, scale, () => {
      shape(ctx, "#7a4fa3", () => roundRect(ctx, -92, -14, 186, 22, 10));
      shape(ctx, SLEEVE, () => roundRect(ctx, -58, -126, 62, 112, 20));
      shape(ctx, "#33528f", () => ctx.ellipse(4, -22, 82, 20, 0, 0, 7));
      const tense = mood === "peeking";
      shape(ctx, SKIN, () => roundRect(ctx, -36, -138, 18, 18, 4));
      shape(ctx, SKIN, () => ctx.ellipse(-27, -160, 29, 30, 0, 0, 7));
      shape(ctx, "#3a2a2a", () => {
        ctx.moveTo(-57, -156);
        ctx.bezierCurveTo(-62, -204, 4, -206, 3, -164);
        ctx.bezierCurveTo(-8, -176, -28, -180, -40, -174);
        ctx.quadraticCurveTo(-46, -168, -48, -152);
        ctx.closePath();
      });
      for (const ex of [-24, -5]) {
        if (mood === "sleeping") stroke(ctx, INK, 2.6, () => {
          ctx.moveTo(ex - 4, -158);
          ctx.lineTo(ex + 4, -157);
        });
        else shape(ctx, "#ffffff", () => ctx.arc(ex, -158, tense ? 6.5 : 5, 0, 7), 2);
        if (mood !== "sleeping") shape(ctx, INK, () => ctx.arc(ex + 1.5, -156, 2.2, 0, 7), 0);
      }
      if (mood === "gone") stroke(ctx, INK, 2.6, () => ctx.arc(-13, -137, 5, Math.PI + 0.2, -0.2));
      else if (tense) stroke(ctx, INK, 2.6, () => {
        ctx.moveTo(-20, -142);
        ctx.lineTo(-15, -145);
        ctx.lineTo(-11, -141);
        ctx.lineTo(-6, -144);
      });
      else shape(ctx, INK, () => ctx.ellipse(-13, -143, 3, 2, 0, 0, 7), 0);
      if (tense || mood === "gone") {
        shape(ctx, "#8fd3f5", () => {
          ctx.moveTo(-52, -196);
          ctx.quadraticCurveTo(-60, -182, -53, -180);
          ctx.quadraticCurveTo(-46, -181, -52, -196);
        }, 2);
      }
    });
  }
  function drawCatOnLap(ctx, { x, floorY, scale, mood, stacked, breath }) {
    if (mood === "gone") return;
    placed(ctx, x, floorY, scale, () => drawLapCat(ctx, mood, stacked, breath * 5));
  }

  // src/neko-hiza/ui/backdrop.ts
  var ZONES = [
    { from: -40, sky: "#2f7f83", ground: "#c98b4e" },
    { from: 14, sky: "#4c8f78", ground: "#a8764a" },
    { from: 22, sky: "#f7a35c", ground: "#6e6f7d" },
    { from: 31, sky: "#ee7f6b", ground: "#61637a" },
    { from: 42, sky: "#8a6fc0", ground: "#4f8a5b" },
    { from: 55, sky: "#1d1b45", ground: "#1d1b45" }
  ];
  var DOOR = 23.6;
  var wood = "#8a5a34";
  function table(ctx) {
    for (const x of [-22, 22]) shape(ctx, wood, () => ctx.rect(x - 3, -88, 6, 88));
    shape(ctx, "#b57a48", () => roundRect(ctx, -32, -95, 64, 10, 3));
  }
  function house(ctx, wall, roof) {
    shape(ctx, wall, () => ctx.rect(-70, -150, 140, 150));
    shape(ctx, roof, () => {
      ctx.moveTo(-88, -148);
      ctx.lineTo(0, -218);
      ctx.lineTo(88, -148);
      ctx.closePath();
    });
    shape(ctx, "#ffe9a0", () => ctx.rect(-48, -122, 36, 32));
    shape(ctx, "#ffe9a0", () => ctx.rect(14, -122, 36, 32));
    shape(ctx, wood, () => ctx.rect(-16, -62, 32, 62));
  }
  function building(ctx, w, h, color) {
    shape(ctx, color, () => ctx.rect(-w / 2, -h, w, h));
    for (let y = -h + 16; y < -24; y += 30) {
      for (let x = -w / 2 + 12; x < w / 2 - 14; x += 24) shape(ctx, "#ffe9a0", () => ctx.rect(x, y, 12, 15), 0);
    }
  }
  function tree(ctx) {
    shape(ctx, wood, () => ctx.rect(-5, -40, 10, 40));
    shape(ctx, "#2f6b4a", () => {
      ctx.moveTo(-30, -30);
      ctx.lineTo(0, -112);
      ctx.lineTo(30, -30);
      ctx.closePath();
    });
  }
  var PROPS = [
    [-0.8, (ctx) => {
      shape(ctx, "#f7a35c", () => ctx.rect(-50, -330, 100, 108));
      shape(ctx, "#ffe08a", () => ctx.arc(14, -262, 15, 0, 7), 0);
      stroke(ctx, INK, 3, () => {
        ctx.moveTo(0, -330);
        ctx.lineTo(0, -222);
        ctx.moveTo(-50, -276);
        ctx.lineTo(50, -276);
      });
      for (const side of [-1, 1]) shape(ctx, "#f6e3c5", () => roundRect(ctx, side * 54 - 14, -340, 28, 134, 5));
    }],
    [3, table],
    [5.6, (ctx) => {
      shape(ctx, "#e9c46a", () => ctx.rect(-34, -290, 68, 54));
      shape(ctx, "#fff3df", () => ctx.rect(-26, -282, 52, 38));
      shape(ctx, "#f39a3d", () => {
        ctx.arc(0, -258, 12, 0, 7);
      }, 2);
      shape(ctx, "#f39a3d", () => {
        ctx.moveTo(-11, -263);
        ctx.lineTo(-10, -276);
        ctx.lineTo(-2, -269);
        ctx.moveTo(11, -263);
        ctx.lineTo(10, -276);
        ctx.lineTo(2, -269);
      }, 2);
    }],
    [8, (ctx) => {
      shape(ctx, "#b57a48", () => ctx.rect(-44, -95, 88, 95));
      for (const y of [-84, -40]) shape(ctx, "#5d3a22", () => ctx.rect(-37, y, 74, 34), 2);
      ["#e0473a", "#ffd23f", "#4fa06a", "#5b8fd6", "#fff3df"].forEach((color, i) => shape(ctx, color, () => ctx.rect(-32 + i * 11, -79, 10, 29), 1.5));
    }],
    [11, (ctx) => {
      for (const a of [-0.9, -0.4, 0.1, 0.6]) shape(ctx, "#4fa06a", () => ctx.ellipse(a * 34, -76 + Math.abs(a) * 16, 9, 34, a, 0, 7));
      shape(ctx, "#d9694a", () => {
        ctx.moveTo(-20, -44);
        ctx.lineTo(20, -44);
        ctx.lineTo(14, 0);
        ctx.lineTo(-14, 0);
        ctx.closePath();
      });
    }],
    [14, (ctx) => {
      shape(ctx, "#e8eef2", () => roundRect(ctx, -46, -236, 92, 236, 8));
      shape(ctx, "#fffbe0", () => ctx.rect(-36, -174, 72, 162));
      for (const y of [-95, -48]) stroke(ctx, "#a9b6c2", 4, () => {
        ctx.moveTo(-35, y);
        ctx.lineTo(35, y);
      });
      shape(ctx, "#7cc36a", () => ctx.arc(-18, -60, 10, 0, 7), 2);
      shape(ctx, "#e0473a", () => ctx.arc(10, -59, 9, 0, 7), 2);
      shape(ctx, "#f4f7fa", () => roundRect(ctx, 46, -182, 16, 180, 4));
    }],
    [18, (ctx) => {
      shape(ctx, "#3c5a86", () => ctx.rect(-48, -262, 96, 62));
      stroke(ctx, INK, 3, () => {
        ctx.moveTo(-16, -262);
        ctx.lineTo(-16, -200);
        ctx.moveTo(16, -262);
        ctx.lineTo(16, -200);
      });
      stroke(ctx, wood, 7, () => {
        ctx.moveTo(-58, -264);
        ctx.lineTo(58, -264);
      });
    }],
    [22, (ctx) => {
      shape(ctx, "#b57a48", () => ctx.rect(-42, -97, 84, 97));
      stroke(ctx, INK, 3, () => {
        ctx.moveTo(0, -95);
        ctx.lineTo(0, 0);
      });
    }],
    [27, (ctx) => house(ctx, "#f6e3c5", "#5b6fa8")],
    [31, (ctx) => {
      shape(ctx, "#b9bdc9", () => ctx.rect(-118, -66, 236, 66));
      for (const x of [-78, -38, 38, 78]) stroke(ctx, "#8d92a3", 2.5, () => {
        ctx.moveTo(x, -64);
        ctx.lineTo(x, 0);
      });
      shape(ctx, "#9ba1b3", () => ctx.rect(-22, -95, 44, 95));
    }],
    [34.2, (ctx) => {
      shape(ctx, "#84899c", () => ctx.rect(-5, -330, 10, 330));
      for (const y of [-310, -286]) stroke(ctx, INK, 6, () => {
        ctx.moveTo(-34, y);
        ctx.lineTo(34, y);
      });
    }],
    [36.6, (ctx) => building(ctx, 110, 270, "#b56a7c")],
    [38.8, (ctx) => building(ctx, 90, 200, "#7d6a9c")],
    [42, (ctx) => {
      shape(ctx, "#f4f7fa", () => ctx.rect(-130, -180, 260, 180));
      shape(ctx, "#2f9e7a", () => ctx.rect(-136, -206, 272, 40));
      shape(ctx, "#ffd23f", () => ctx.rect(-134, -176, 268, 9), 0);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 24px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("コンビニ", 0, -183);
      shape(ctx, "#fffbe0", () => ctx.rect(-116, -150, 232, 150));
      shape(ctx, "#d8dde6", () => ctx.rect(-50, -95, 100, 95));
    }],
    [46, tree],
    [47.2, tree],
    [55, (ctx) => {
      shape(ctx, "#5a6fb5", () => {
        ctx.moveTo(-430, 0);
        ctx.quadraticCurveTo(-130, -28, -38, -94);
        ctx.lineTo(38, -94);
        ctx.quadraticCurveTo(130, -28, 430, 0);
        ctx.closePath();
      });
      shape(ctx, "#ffffff", () => {
        ctx.moveTo(-38, -94);
        ctx.lineTo(38, -94);
        ctx.quadraticCurveTo(64, -74, 92, -58);
        ctx.lineTo(56, -62);
        ctx.lineTo(34, -44);
        ctx.lineTo(8, -62);
        ctx.lineTo(-20, -42);
        ctx.lineTo(-46, -62);
        ctx.lineTo(-92, -58);
        ctx.quadraticCurveTo(-64, -74, -38, -94);
      }, 0);
    }],
    [61, (ctx) => {
      shape(ctx, "#5b8fd6", () => ctx.rect(-74, -262, 44, 26));
      shape(ctx, "#5b8fd6", () => ctx.rect(30, -262, 44, 26));
      shape(ctx, "#d8dde6", () => roundRect(ctx, -26, -272, 52, 46, 8));
      shape(ctx, "#ffd23f", () => ctx.arc(0, -249, 9, 0, 7), 2);
    }],
    [65.5, (ctx) => {
      shape(ctx, "#aef0dc", () => ctx.arc(0, -38, 24, Math.PI, 0));
      shape(ctx, "#c9ccd6", () => ctx.ellipse(0, -34, 52, 14, 0, 0, 7));
      for (const x of [-28, 0, 28]) shape(ctx, "#ffd23f", () => ctx.arc(x, -32, 4, 0, 7), 0);
    }],
    [70, (ctx) => {
      shape(ctx, "#ffe48a", () => ctx.arc(70, 92, 200, 0, 7));
      for (const [x, y, r] of [[-30, 10, 26], [60, -40, 18], [120, 40, 34], [20, 110, 30]]) {
        shape(ctx, "#e6c65e", () => ctx.arc(x, y, r, 0, 7), 0);
      }
    }]
  ];
  function hexToRgb(hex) {
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  function zoneFill(ctx, view, pick) {
    const start = -40;
    const end = GOAL_PROGRESS + 40;
    const xOf = (p) => view.originX + p * view.pixelsPerProgress;
    const fill = ctx.createLinearGradient(xOf(start), 0, xOf(end), 0);
    ZONES.forEach((zone, i) => {
      const color = `rgb(${hexToRgb(pick(zone)).join(",")})`;
      const until = ZONES[i + 1]?.from ?? end;
      fill.addColorStop((Math.max(start, zone.from + (i === 0 ? 0 : 1)) - start) / (end - start), color);
      fill.addColorStop((Math.min(end, until - 1) - start) / (end - start), color);
    });
    return fill;
  }
  function scatter(i, salt) {
    const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return v - Math.floor(v);
  }
  function drawBackdrop(ctx, view) {
    const { width, height, floorY, originX, pixelsPerProgress, scale, drift } = view;
    const xOf = (p) => originX + p * pixelsPerProgress;
    const progressAt = (x) => (x - originX) / pixelsPerProgress;
    ctx.fillStyle = zoneFill(ctx, view, (zone) => zone.sky);
    ctx.fillRect(0, 0, width, floorY + 1);
    ctx.fillStyle = zoneFill(ctx, view, (zone) => zone.ground);
    ctx.fillRect(0, floorY, width, height - floorY);
    const span = width + 160;
    for (let i = 0; i < 46; i++) {
      const x = ((scatter(i, 1) * span - drift * 0.25) % span + span) % span - 80;
      const p = progressAt(x);
      const y = scatter(i, 2) * height * (p > 58 ? 1 : 0.5);
      const night = Math.min(1, Math.max(0, (p - 50) / 7));
      if (night > 0) {
        ctx.globalAlpha = night * (0.5 + scatter(i, 3) / 2);
        shape(ctx, "#fff7d6", () => ctx.arc(x, y, (1 + scatter(i, 4) * 2.2) * Math.max(0.7, scale), 0, 7), 0);
        ctx.globalAlpha = 1;
      } else if (i < 9 && p > DOOR + 1.5 && p < 50) {
        ctx.globalAlpha = 0.75;
        shape(ctx, "#fff1dc", () => {
          for (const [dx, r] of [[-26, 13], [0, 20], [26, 14]]) ctx.arc(x + dx * scale, y * 0.8 + 20, r * scale, 0, 7);
        }, 0);
        ctx.globalAlpha = 1;
      }
    }
    const wall = xOf(DOOR);
    if (wall > -40 && wall < width + 40) {
      shape(ctx, "#e9d7b8", () => ctx.rect(wall - 8 * scale, -10, 16 * scale, floorY + 10), 3 * scale);
    }
    ctx.fillStyle = "rgb(43 29 46 / 0.55)";
    const spaceX = Math.min(width, xOf(54.5));
    if (spaceX > 0) ctx.fillRect(0, floorY - 1.5 * scale, spaceX, 3 * scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const [p, draw] of PROPS) {
      const x = xOf(p);
      if (x < -460 * scale || x > width + 460 * scale) continue;
      ctx.save();
      ctx.translate(x, floorY);
      ctx.scale(scale, scale);
      draw(ctx);
      ctx.restore();
    }
  }

  // src/neko-hiza/ui/scene.ts
  var PIXELS_PER_PROGRESS = 120;
  var HAND_AT = 0.66;
  var CUES = { ear: "ピクッ", peeking: "じーっ" };
  function drawCue(ctx, text, x, y, scale, alert) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.06);
    ctx.font = `900 ${(alert ? 58 : 52) * scale}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 10 * scale;
    ctx.strokeStyle = INK;
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = alert ? "#ff7a6b" : "#ffe08a";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  function drawScene(ctx, width, height, input) {
    const { game, seconds, sinceEnding, reducedMotion } = input;
    const scale = Math.min(width / 400, height / 600, 1.4);
    const floorY = Math.round(height * 0.68);
    const figureX = Math.max(94 * scale, width * 0.2);
    const shoulderX = figureX + SHOULDER_X * scale;
    const handRest = shoulderX + 122 * scale;
    const pixels = PIXELS_PER_PROGRESS * scale;
    const reached = handRest + game.progress * pixels;
    const handX = Math.min(reached, Math.max(handRest, width * HAND_AT));
    const scroll = reached - handX;
    const armY = floorY - ARM_HEIGHT * scale;
    ctx.clearRect(0, 0, width, height);
    const originX = handRest - scroll + 16 * scale;
    drawBackdrop(ctx, { width, height, floorY, originX, pixelsPerProgress: pixels, scale, drift: reducedMotion ? 0 : scroll });
    for (const item of ITEMS) {
      if (item.progress > game.progress) drawItem(ctx, item.id, originX + item.progress * pixels, armY, 34 * scale);
    }
    const left = game.ending === "caught";
    const figure = {
      x: figureX,
      floorY,
      scale,
      mood: left ? "gone" : game.cat.phase,
      stacked: takenItems(game.progress),
      breath: reducedMotion ? 0.5 : (Math.sin(seconds * 2.4) + 1) / 2
    };
    drawOwner(ctx, figure);
    drawArm(ctx, shoulderX, handX, armY, scale, scroll / scale);
    drawCatOnLap(ctx, figure);
    if (left) drawLeavingCat(ctx, figureX + (90 + (reducedMotion ? 60 : sinceEnding * 90)) * scale, floorY + 46 * scale, scale);
    const cue = game.ending ? void 0 : CUES[game.cat.phase];
    if (cue) {
      const shake = reducedMotion || game.cat.phase !== "ear" ? 0 : Math.sin(seconds * 60) * 3 * scale;
      drawCue(ctx, cue, figureX + 40 * scale + shake, floorY + 58 * scale, scale, game.cat.phase === "peeking");
    }
  }

  // src/neko-hiza/ui/share.ts
  var CANCELLED = ["AbortError", "InvalidStateError"];
  function xIntentUrl(text, url) {
    return `https://x.com/intent/post?${new URLSearchParams({ text, url })}`;
  }
  async function shareResult(env, text, url, image) {
    if (image && env.canShareFiles(image)) {
      try {
        await env.share({ text: `${text}
${url}`, files: [image] });
        return "shared";
      } catch (error) {
        if (error instanceof Error && CANCELLED.includes(error.name)) return "cancelled";
      }
    }
    env.open(xIntentUrl(text, url));
    return "opened";
  }

  // src/neko-hiza/ui/shareImage.ts
  var SHARE_WIDTH = 1200;
  var SHARE_HEIGHT = 675;
  function drawPicture(ctx, progress, ending) {
    const scale = 1.5;
    const floorY = 590;
    const figureX = 170;
    const shoulderX = figureX + SHOULDER_X * scale;
    const armY = floorY - ARM_HEIGHT * scale;
    const items = takenItems(progress);
    const last = items.at(-1);
    const handX = last ? 1010 : shoulderX + (122 + progress * 60) * scale;
    const startX = shoulderX + 122 * scale;
    const pixelsPerProgress = last ? (handX - startX) / progress : 180;
    ctx.clearRect(0, 0, SHARE_WIDTH, SHARE_HEIGHT);
    drawBackdrop(ctx, {
      width: SHARE_WIDTH,
      height: SHARE_HEIGHT,
      floorY,
      originX: startX,
      pixelsPerProgress,
      scale: Math.max(0.42, Math.min(scale, pixelsPerProgress / 120 * 1.15)),
      drift: 0
    });
    const figure = {
      x: figureX,
      floorY,
      scale,
      mood: ending === "caught" ? "gone" : "sleeping",
      stacked: items.slice(0, -1),
      breath: 0.5
    };
    drawOwner(ctx, figure);
    if (last) drawItem(ctx, last.id, handX + 30, armY, 92);
    drawArm(ctx, shoulderX, handX, armY, scale, 0);
    drawCatOnLap(ctx, figure);
    if (ending === "caught") drawLeavingCat(ctx, figureX + 250, floorY + 62, scale * 1.05);
  }
  function outlined(ctx, text, x, y, size, fill) {
    ctx.font = `900 ${size}px system-ui, sans-serif`;
    ctx.lineJoin = "round";
    ctx.lineWidth = size * 0.24;
    ctx.strokeStyle = INK;
    ctx.strokeText(text, x, y, SHARE_WIDTH - 60);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y, SHARE_WIDTH - 60);
  }
  function drawShareImage(ctx, result) {
    drawPicture(ctx, result.progress, result.ending);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const headline = result.items.length > 0 ? `膝に猫がいるので、腕を ${result.distance} 伸ばしました` : "膝に猫がいるので、何も取れませんでした";
    outlined(ctx, headline, SHARE_WIDTH / 2, 92, 54, "#ffffff");
    outlined(ctx, `称号「${result.title}」`, SHARE_WIDTH / 2, 176, 60, "#ffe08a");
    ctx.textAlign = "right";
    outlined(ctx, "猫が膝にいるので動けません  fu-koro.com/neko-hiza/", SHARE_WIDTH - 24, SHARE_HEIGHT - 22, 26, "#ffffff");
  }
  function createShareImage(canvas) {
    return new Promise((resolve) => {
      try {
        canvas.toBlob((blob) => resolve(blob && new File([blob], "neko-hiza.png", { type: "image/png" })), "image/png");
      } catch {
        resolve(null);
      }
    });
  }

  // src/neko-hiza/ui/App.ts
  var MAX_PIXEL_RATIO = 2;
  var HINT_UNTIL = 2;
  function byId(id) {
    const element = document.getElementById(id);
    if (!element) throw new Error(`#${id} がない`);
    return element;
  }
  function contextOf(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas が使えない");
    return ctx;
  }
  var shareEnv = {
    canShareFiles: (file) => typeof navigator.share === "function" && navigator.canShare?.({ files: [file] }) === true,
    share: (data) => navigator.share(data),
    open: (url) => void window.open(url, "_blank", "noopener")
  };
  function setText(element, text) {
    if (element.textContent !== text) element.textContent = text;
  }
  function mountApp(session) {
    const stage = byId("stage");
    const scene = byId("scene");
    const picture = byId("picture");
    const again = byId("again");
    const sceneCtx = contextOf(scene);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let size = { width: 0, height: 0 };
    let lastTime = null;
    let seconds = 0;
    let pointer = null;
    const guard = new PressGuard();
    let shown = null;
    let image = null;
    let imageUrl = "";
    function fit() {
      const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
      size = { width: stage.clientWidth, height: stage.clientHeight };
      scene.width = Math.round(size.width * ratio);
      scene.height = Math.round(size.height * ratio);
      sceneCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function showScreen(name) {
      byId("start").hidden = name !== "start";
      byId("result").hidden = name !== "result";
      stage.hidden = name !== "stage";
      document.documentElement.classList.toggle("is-playing", name === "stage");
    }
    function begin() {
      session.start();
      if (session.view().phase !== "playing") return;
      pointer = null;
      shown = null;
      byId("result-summary").textContent = "";
      showScreen("stage");
      fit();
      stage.focus();
      draw();
      run();
    }
    function draw() {
      const { game, phase, endingSeconds } = session.view();
      drawScene(sceneCtx, size.width, size.height, { game, seconds, sinceEnding: endingSeconds, reducedMotion: reduced.matches });
      const meters = metersAt(game.progress);
      const next = nextItem(game.progress);
      setText(byId("distance"), formatDistance(meters));
      setText(byId("next"), next ? `${next.name}まで あと ${formatGap(next.meters - meters)}` : "月に届いた");
      setText(byId("time"), `足のしびれまで ${Math.ceil(secondsLeft(game))} 秒`);
      byId("time-bar").style.transform = `scaleX(${secondsLeft(game) / TIME_LIMIT_SECONDS})`;
      byId("hint").hidden = game.progress >= HINT_UNTIL || phase !== "playing";
      byId("paused").hidden = phase !== "paused";
    }
    function showResult(result) {
      shown = result;
      const { best, isNewBest } = session.view();
      drawShareImage(contextOf(picture), result);
      void prepareImage(result);
      byId("result-distance").textContent = result.distance;
      byId("result-title").textContent = result.title;
      byId("result-comment").textContent = result.comment;
      byId("result-next").textContent = result.next ? `${result.next.name}まで あと ${result.next.gap}` : "膝から、ぜんぶ取れました";
      byId("result-best").textContent = isNewBest ? "自己最高！" : best === null ? "" : `自己最高 ${formatDistance(metersAt(best))}`;
      showScreen("result");
      guard.reveal();
      window.scrollTo(0, 0);
      byId("result-summary").textContent = `腕は ${result.distance} 伸びました。称号は「${result.title}」。${result.comment}。`;
    }
    async function prepareImage(result) {
      image = null;
      byId("save").hidden = true;
      byId("save-panel").hidden = true;
      const file = await createShareImage(picture);
      if (!file || shown !== result) return;
      image = file;
      URL.revokeObjectURL(imageUrl);
      imageUrl = URL.createObjectURL(file);
      byId("save").hidden = false;
    }
    function openSavePanel() {
      byId("save-image").src = imageUrl;
      byId("save-link").href = imageUrl;
      byId("save-panel").hidden = false;
      byId("save-link").focus();
    }
    async function share() {
      if (!shown) return;
      const outcome = await shareResult(shareEnv, shareText(shown), SHARE_URL, image);
      if (outcome !== "cancelled") window.gameStats?.shared();
    }
    function run() {
      lastTime = null;
      window.requestAnimationFrame(frame);
    }
    function frame(time) {
      const elapsed = lastTime === null ? 0 : (time - lastTime) / 1e3;
      lastTime = time;
      session.frame(elapsed);
      const view = session.view();
      seconds += Math.min(0.1, elapsed);
      if (!shown) draw();
      if (view.result && !shown && view.phase === "result") showResult(view.result);
      again.disabled = !view.canRestart;
      if (shown && view.canRestart) {
        again.focus({ preventScroll: true });
        return;
      }
      if (view.phase !== "paused") window.requestAnimationFrame(frame);
    }
    function pause() {
      session.hide();
      if (session.view().phase !== "paused") return;
      pointer = null;
      draw();
      byId("resume").focus();
    }
    stage.addEventListener("pointerdown", (event) => {
      if (pointer !== null || session.view().phase !== "playing") return;
      pointer = event.pointerId;
      session.press();
    });
    window.addEventListener("pointerdown", (event) => guard.down(event.pointerId), true);
    for (const type of ["pointerup", "pointercancel"]) {
      window.addEventListener(type, (event) => guard.up(event.pointerId), true);
    }
    byId("result").addEventListener("click", (event) => {
      if (guard.allows(event.detail)) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    const lift = (event) => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      session.release();
    };
    window.addEventListener("pointerup", lift);
    window.addEventListener("pointercancel", lift);
    window.addEventListener("blur", () => {
      pointer = null;
      session.release();
    });
    stage.addEventListener("contextmenu", (event) => event.preventDefault());
    document.addEventListener("keydown", (event) => {
      if (event.key !== " ") return;
      if (event.repeat) event.preventDefault();
      if (session.view().phase !== "playing") return;
      event.preventDefault();
      if (!event.repeat) session.press();
    });
    document.addEventListener("keyup", (event) => {
      if (event.key === " ") session.release();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause();
    });
    window.addEventListener("resize", () => {
      if (stage.hidden) return;
      fit();
      draw();
    });
    byId("share").addEventListener("click", () => void share());
    byId("save").addEventListener("click", openSavePanel);
    byId("play").addEventListener("click", begin);
    again.addEventListener("click", begin);
    byId("resume").addEventListener("click", () => {
      session.resume();
      stage.focus();
      draw();
      run();
    });
    const cover = contextOf(byId("cover"));
    cover.canvas.width = picture.width = SHARE_WIDTH;
    cover.canvas.height = picture.height = SHARE_HEIGHT;
    drawPicture(cover, 14, "numb");
    showScreen("start");
  }

  // src/neko-hiza/main.ts
  var store = {
    get: (key) => window.localStorage.getItem(key),
    set: (key, value) => window.localStorage.setItem(key, value)
  };
  mountApp(new Session({ random: Math.random, store, onPlayed: () => window.gameStats?.played() }));
})();
