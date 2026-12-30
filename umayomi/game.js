// 生成物。手で直さない。直すのは src/umayomi/（直したら docker compose run --rm build-umayomi で作り直す）
"use strict";
(() => {
  // src/shared/Result.ts
  function ok(value) {
    return { ok: true, value };
  }
  function err(error) {
    return { ok: false, error };
  }

  // src/umayomi/domain/names.ts
  var SILK_PATTERNS = {
    sash: "sash",
    hoop: "hoop",
    stripe: "stripe",
    dots: "dots",
    stars: "stars"
  };
  var COURSE_NAMES = ["霧笛浜", "風待野", "雲母ヶ丘", "鈴鳴原", "月影台"];
  var RACE_NAMES = [
    "紙灯籠記念",
    "綿雲カップ",
    "千畳波ステークス",
    "火打石賞",
    "羅針盤カップ",
    "砂時計ステークス",
    "万華鏡賞",
    "硝子橋記念",
    "鐘楼賞",
    "櫂音カップ",
    "糸車記念",
    "遠雷ステークス",
    "雪解水賞",
    "夕凪記念",
    "流氷カップ",
    "蛍火ステークス",
    "木漏れ日賞",
    "影絵記念",
    "暁鴉カップ",
    "竹細工ステークス"
  ];
  var HEADS = [
    "ユキカゼ",
    "アオバネ",
    "トオヤマ",
    "ミナヅキ",
    "ハツシモ",
    "アサギリ",
    "ユウヅキ",
    "ツキカゲ",
    "ホシゾラ",
    "カザハナ",
    "タカミネ",
    "シノノメ",
    "クロガネ",
    "アオゾラ",
    "ムラクモ",
    "イザヨイ",
    "ハクウン",
    "アマツ",
    "ソウテン",
    "ヒムカ",
    "アカツキ",
    "ユキシロ",
    "ヴェルナ",
    "リベル",
    "ソレイユ",
    "フロレス",
    "ルミエール",
    "ノクターン",
    "セレスト",
    "オーロラ",
    "ミストラル",
    "ブリーズ",
    "ヴォラーレ",
    "エトワール",
    "クレール",
    "フォルテ",
    "アレグロ",
    "ノーチェ",
    "ヴェント",
    "ラピス",
    "オリオン",
    "ミラージュ",
    "シエル",
    "アルバ"
  ];
  var TAILS = [
    "コダマ",
    "シグレ",
    "ミサキ",
    "カゲロウ",
    "ツムジ",
    "イナホ",
    "ミナモ",
    "トウゲ",
    "ハヤセ",
    "アカネ",
    "ホタル",
    "ツバメ",
    "ヒバリ",
    "カモメ",
    "ハヤテ",
    "イブキ",
    "ウシオ",
    "ナギサ",
    "ミゾレ",
    "アラレ",
    "コガラシ",
    "ヤマビコ",
    "セセラギ",
    "ユウナギ",
    "アサツユ",
    "ヨイヤミ",
    "ホムラ",
    "シズク",
    "コハク",
    "ルリ",
    "アサギ",
    "モエギ",
    "ススキ",
    "ナズナ",
    "スミレ",
    "リンドウ",
    "ヒイラギ",
    "カエデ",
    "ケヤキ",
    "クヌギ",
    "イワオ",
    "タキビ",
    "トモシビ",
    "カガリビ",
    "ツララ",
    "コナユキ",
    "ニジ",
    "カスミ",
    "オボロ",
    "イサナ",
    "ミズチ",
    "ヌエ",
    "コマイヌ",
    "フクロウ",
    "カワセミ",
    "ヤマネ",
    "イタチ",
    "カモシカ",
    "トビウオ",
    "クジラ",
    "ウタゲ",
    "マツリ",
    "タイコ",
    "フエ",
    "スズ",
    "コマ",
    "タコ",
    "ハナビ",
    "ウキグモ",
    "オリガミ",
    "ノロシ",
    "イカリ",
    "ホカケ",
    "ワダチ",
    "ミチシオ",
    "ハルカ",
    "マホロバ",
    "ウタカタ",
    "シラベ",
    "ヒビキ"
  ];
  var DARK_COLORS = ["#2b3a67", "#8c3f2f", "#3f6b57", "#6a4c6b", "#3d3a36"];
  var LIGHT_COLORS = ["#ece5d3", "#e2b04a", "#a9cbd0", "#e3a99c", "#bccf8f"];
  function pick(rng, items) {
    return items[Math.floor(rng() * items.length)];
  }
  function horseName(rng) {
    return pick(rng, HEADS) + pick(rng, TAILS);
  }
  var MAX_REDRAWS = 100;
  function drawUniqueName(rng, taken) {
    let name = horseName(rng);
    for (let i = 0; i < MAX_REDRAWS && taken.has(name); i++) name = horseName(rng);
    if (!taken.has(name)) return name;
    for (const head of HEADS) {
      for (const tail of TAILS) {
        if (!taken.has(head + tail)) return head + tail;
      }
    }
    return name;
  }
  function createSilk(rng) {
    const darkBase = rng() < 0.5;
    return {
      base: pick(rng, darkBase ? DARK_COLORS : LIGHT_COLORS),
      pattern: pick(rng, Object.values(SILK_PATTERNS)),
      accent: pick(rng, darkBase ? LIGHT_COLORS : DARK_COLORS)
    };
  }

  // src/umayomi/domain/horse.ts
  var RUNNING_STYLES = {
    front: "front",
    stalk: "stalk",
    late: "late",
    closer: "closer"
  };
  var POOL_SIZE = 120;
  var APTITUDE_THRESHOLD = 0.5;
  var TURF_ONLY_RATE = 0.4;
  var DIRT_ONLY_RATE = 0.35;
  var MIN_CAREER_YEARS = 8;
  var MAX_CAREER_YEARS = 12;
  var FIRST_DEBUT_SHARE = 0.5;
  var STRONG_APTITUDE = { min: 0.7, max: 1 };
  var WEAK_APTITUDE = { min: 0, max: 0.3 };
  var FAIR_APTITUDE = { min: 0.55, max: 0.85 };
  function between(rng, min, max) {
    return min + rng() * (max - min);
  }
  function createAptitudes(rng) {
    const roll = rng();
    const strong = () => between(rng, STRONG_APTITUDE.min, STRONG_APTITUDE.max);
    const weak = () => between(rng, WEAK_APTITUDE.min, WEAK_APTITUDE.max);
    const fair = () => between(rng, FAIR_APTITUDE.min, FAIR_APTITUDE.max);
    if (roll < TURF_ONLY_RATE) return { turfAptitude: strong(), dirtAptitude: weak() };
    if (roll < TURF_ONLY_RATE + DIRT_ONLY_RATE) return { turfAptitude: weak(), dirtAptitude: strong() };
    return { turfAptitude: fair(), dirtAptitude: fair() };
  }
  function createHorse(rng, year, id, takenNames = /* @__PURE__ */ new Set()) {
    const styles = Object.values(RUNNING_STYLES);
    const career = MIN_CAREER_YEARS + Math.floor(rng() * (MAX_CAREER_YEARS - MIN_CAREER_YEARS + 1));
    return {
      id,
      name: drawUniqueName(rng, takenNames),
      // 2 つの平均にして、中ほどの馬を多く、飛び抜けた馬を少なくする
      talent: (rng() + rng()) / 2,
      ...createAptitudes(rng),
      style: styles[Math.floor(rng() * styles.length)],
      condVariance: between(rng, 0.5, 1.5),
      silk: createSilk(rng),
      debutYear: year,
      retireYear: year + career
    };
  }
  function createPool(rng, year) {
    const pool = [];
    const takenNames = /* @__PURE__ */ new Set();
    while (pool.length < POOL_SIZE) {
      const horse = createHorse(rng, year, `h${pool.length + 1}`, takenNames);
      takenNames.add(horse.name);
      const career = horse.retireYear - horse.debutYear;
      const elapsed = Math.floor(rng() * (career - 1 + FIRST_DEBUT_SHARE) + 1 - FIRST_DEBUT_SHARE);
      pool.push({ ...horse, debutYear: year - elapsed, retireYear: horse.retireYear - elapsed });
    }
    return pool;
  }

  // src/umayomi/domain/advanceYear.ts
  function rookieId(year, index) {
    return `y${year}h${index}`;
  }
  function advanceYear(world, random) {
    const year = world.year + 1;
    const pool = world.pool.filter((horse) => year < horse.retireYear);
    const takenNames = new Set(pool.map((horse) => horse.name));
    for (let index = 1; pool.length < POOL_SIZE; index++) {
      const rookie = createHorse(random, year, rookieId(year, index), takenNames);
      takenNames.add(rookie.name);
      pool.push(rookie);
    }
    return { ...world, year, day: 1, pool };
  }

  // src/umayomi/domain/bet.ts
  var BET_KINDS = { win: "win", place: "place", quinella: "quinella" };
  var NUMBERS_PER_BET = {
    win: 1,
    place: 1,
    quinella: 2
  };
  var BET_UNIT = 100;
  var INITIAL_FUNDS = 1e4;
  var BANKRUPT_BELOW = 100;
  function validateBet(bet, fieldSize) {
    const { kind, numbers, amount } = bet;
    const needed = NUMBERS_PER_BET[kind];
    if (numbers.length !== needed || new Set(numbers).size !== needed) return err("wrong-count");
    if (!numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= fieldSize)) {
      return err("unknown-number");
    }
    if (!(amount > 0 && amount % BET_UNIT === 0)) return err("not-a-unit");
    return ok(bet);
  }

  // src/umayomi/domain/calendar.ts
  var PROGRAM = [
    ["turf", 1800, 0],
    ["dirt", 1300, 3],
    ["turf", 2200, 1],
    ["turf", 1100, 4],
    ["dirt", 1900, 2],
    ["turf", 2600, 0],
    ["turf", 1500, 3],
    ["dirt", 1700, 1],
    ["turf", 2e3, 2],
    ["dirt", 1100, 4],
    ["turf", 1300, 1],
    ["turf", 2800, 4],
    ["dirt", 2300, 0],
    ["turf", 1700, 2],
    ["dirt", 1500, 3],
    ["turf", 2400, 1],
    ["dirt", 2200, 4],
    ["turf", 1e3, 0],
    ["turf", 2100, 3],
    ["dirt", 1400, 2]
  ];
  var RACE_CALENDAR = PROGRAM.map(
    ([surface, distance, course], i) => ({
      id: `g1-${String(i + 1).padStart(2, "0")}`,
      day: i + 1,
      name: RACE_NAMES[i],
      surface,
      distance,
      course: COURSE_NAMES[course]
    })
  );

  // src/umayomi/domain/entries.ts
  var FIELD_SIZE = 16;
  function canEnter(horse, surface, year) {
    const aptitude = surface === "turf" ? horse.turfAptitude : horse.dirtAptitude;
    return horse.debutYear <= year && year < horse.retireYear && aptitude >= APTITUDE_THRESHOLD;
  }
  function selectEntries(pool, card, year, random) {
    const candidates = pool.filter((horse) => canEnter(horse, card.surface, year));
    if (candidates.length < FIELD_SIZE) {
      throw new Error(`出走できる馬が足りない: ${candidates.length} 頭`);
    }
    return Array.from({ length: FIELD_SIZE }, () => {
      const [drawn] = candidates.splice(Math.floor(random() * candidates.length), 1);
      return drawn;
    });
  }

  // src/umayomi/domain/ledger.ts
  var PAST_RUNS_KEPT = 3;
  var MAX_RESULTS = RACE_CALENDAR.length * 3;
  var SECONDS_PER_RUN = 3;
  var LAST_FURLONG_BASE = { turf: 34.5, dirt: 37 };
  var LAST_FURLONG_KICK = {
    front: 0,
    stalk: 0.3,
    late: 0.7,
    closer: 1
  };
  var LAST_FURLONG_SPREAD = 0.5;
  var RUN_BASELINE = 0.85;
  function raceIdOf(card, year) {
    return `y${year}-${card.id}`;
  }
  function toTenths(seconds) {
    return Math.round(seconds * 10) / 10;
  }
  function createRaceResult(card, year, entries, outcome, random) {
    const { finishOrder, runs } = outcome;
    if (runs.length !== finishOrder.length) {
      throw new Error(`走りの値の数が着順と合わない: ${runs.length} / ${finishOrder.length}`);
    }
    const behind = runs.map((run) => toTenths((runs[0] - run) * SECONDS_PER_RUN));
    const gapAhead = (place) => toTenths(behind[place] - behind[place - 1]);
    const times = finishOrder.map((id, place) => {
      const i = entries.findIndex((h) => h.id === id);
      if (i < 0) throw new Error(`出走していない馬: ${id}`);
      const margin = runs.length > 1 ? gapAhead(Math.max(place, 1)) : 0;
      const lastFurlong = toTenths(
        LAST_FURLONG_BASE[card.surface] - (runs[place] - RUN_BASELINE) * SECONDS_PER_RUN / 2 - LAST_FURLONG_KICK[entries[i].style] + random() * LAST_FURLONG_SPREAD
      );
      return { margin, lastFurlong };
    });
    return {
      raceId: raceIdOf(card, year),
      year,
      cardId: card.id,
      finishOrder: [...finishOrder],
      margins: times.map((t) => t.margin),
      lastFurlongs: times.map((t) => t.lastFurlong)
    };
  }
  function appendResult(ledger, result) {
    const newestFirst = [result, ...[...ledger.results].reverse()];
    const runs = /* @__PURE__ */ new Map();
    const kept = newestFirst.filter((r) => {
      let needed = false;
      for (const id of r.finishOrder) {
        const count = runs.get(id) ?? 0;
        if (count < PAST_RUNS_KEPT) needed = true;
        runs.set(id, count + 1);
      }
      return needed;
    });
    return { results: kept.slice(0, MAX_RESULTS).reverse() };
  }
  var CARDS_BY_ID = new Map(
    RACE_CALENDAR.map((card) => [card.id, card])
  );
  function cardOf(cardId) {
    const card = CARDS_BY_ID.get(cardId);
    if (!card) throw new Error(`番組にないレース: ${cardId}`);
    return card;
  }
  function pastRunsOfMany(ledger, horseIds) {
    const slots = new Map(horseIds.map((id) => [id, []]));
    let unfilled = slots.size;
    for (let i = ledger.results.length - 1; i >= 0 && unfilled > 0; i--) {
      const result = ledger.results[i];
      const { finishOrder } = result;
      for (let place = 0; place < finishOrder.length; place++) {
        const runs = slots.get(finishOrder[place]);
        if (!runs || runs.length >= PAST_RUNS_KEPT) continue;
        const { surface, distance } = cardOf(result.cardId);
        runs.push({
          raceId: result.raceId,
          surface,
          distance,
          place: place + 1,
          fieldSize: finishOrder.length,
          margin: result.margins[place],
          lastFurlong: result.lastFurlongs[place]
        });
        if (runs.length === PAST_RUNS_KEPT) unfilled--;
      }
    }
    return horseIds.map((id) => slots.get(id));
  }

  // src/umayomi/domain/ability.ts
  var APTITUDE_WEIGHT = 0.4;
  function abilityOf(horse, card, year) {
    const aptitude = card.surface === "turf" ? horse.turfAptitude : horse.dirtAptitude;
    return horse.talent + APTITUDE_WEIGHT * aptitude;
  }
  var PACE_WEIGHT = 0.8;
  var PACE_PROFILES = {
    front: { forwardness: 1, fastPaceGain: -1 },
    stalk: { forwardness: 0.6, fastPaceGain: -0.4 },
    late: { forwardness: 0.2, fastPaceGain: 0.4 },
    closer: { forwardness: 0, fastPaceGain: 1 }
  };
  var PACE_BASELINE = Object.values(PACE_PROFILES).reduce((total, p) => total + p.forwardness, 0) / Object.keys(PACE_PROFILES).length;
  function paceAdjustments(entries, weight = PACE_WEIGHT) {
    const total = entries.reduce((sum, h) => sum + PACE_PROFILES[h.style].forwardness, 0);
    const rivals = entries.length - 1;
    return entries.map((h) => {
      const { forwardness, fastPaceGain } = PACE_PROFILES[h.style];
      const speed = rivals > 0 ? (total - forwardness) / rivals - PACE_BASELINE : 0;
      return weight * fastPaceGain * speed;
    });
  }

  // src/umayomi/domain/runRace.ts
  var NOISE_SCALE = 0.3;
  function swing(random) {
    return (random() + random() + random() - 1.5) * 2;
  }
  function runRace(entries, conditions, random, noiseScale = NOISE_SCALE) {
    const { card, year } = conditions;
    const pace = paceAdjustments(entries);
    const finishers = entries.map((horse, i) => ({
      id: horse.id,
      run: abilityOf(horse, card, year) + pace[i] + noiseScale * horse.condVariance * swing(random)
    })).sort((a, b) => b.run - a.run || (a.id < b.id ? -1 : 1));
    return { finishOrder: finishers.map((f) => f.id), runs: finishers.map((f) => f.run) };
  }

  // src/umayomi/domain/odds.ts
  var TAKEOUT_RATE = 0.25;
  var QUINELLA_TAKEOUT_RATE = 0.3;
  var LONGSHOT_BIAS = 0.15;
  var PUBLIC_NOISE_SCALE = 0.05;
  var MIN_ODDS = 1.1;
  var MIN_WIN_SHARE = 1e-3;
  var STEPS = 24;
  function sumBelow(x) {
    if (x <= 0) return 0;
    if (x >= 3) return 1;
    if (x < 1) return x * x * x / 6;
    if (x > 2) return 1 - (3 - x) * (3 - x) * (3 - x) / 6;
    return (-2 * x * x * x + 9 * x * x - 9 * x + 3) / 6;
  }
  function runnersOf(entries, card, year, noiseScale, misread = () => 0) {
    const pace = paceAdjustments(entries);
    return entries.map((horse, i) => ({
      merit: abilityOf(horse, card, year) + pace[i] + misread(),
      // ノイズ 0 でも割り算できるように下限を置く
      spread: Math.max(2 * noiseScale * horse.condVariance, 1e-9)
    }));
  }
  function firstPlaceProbabilities(runners) {
    let low = -Infinity;
    let high = -Infinity;
    for (const { merit, spread } of runners) {
      low = Math.max(low, merit - 1.5 * spread);
      high = Math.max(high, merit + 1.5 * spread);
    }
    const width = (high - low) / STEPS;
    const cells = runners.map(({ merit, spread }) => {
      const inverse = 1 / spread;
      const below = sumBelow((low - merit) * inverse + 1.5);
      const cell = { merit, inverse, below, middle: 0.5, gain: 0.5, win: 0.5 };
      cell.win = 0;
      return cell;
    });
    for (let k = 1; k <= STEPS; k++) {
      const run = low + width * k;
      let all = 1;
      for (const cell of cells) {
        const next = sumBelow((run - cell.merit) * cell.inverse + 1.5);
        cell.middle = (cell.below + next) / 2;
        cell.gain = next - cell.below;
        cell.below = next;
        all *= cell.middle;
      }
      if (all === 0) continue;
      for (const cell of cells) cell.win += cell.gain * all / cell.middle;
    }
    let sum = 0;
    for (const cell of cells) sum += cell.win;
    return cells.map((cell) => cell.win / sum);
  }
  function buildOdds(entries, card, year, random, settings = {}) {
    const {
      takeoutRate = TAKEOUT_RATE,
      longshotBias = LONGSHOT_BIAS,
      publicNoiseScale = PUBLIC_NOISE_SCALE,
      noiseScale = NOISE_SCALE
    } = settings;
    const misread = () => publicNoiseScale * swing(random);
    const estimates = runnersOf(entries, card, year, noiseScale, misread);
    const shares = firstPlaceProbabilities(estimates).map(
      (p) => Math.max((1 - longshotBias) * p + longshotBias / entries.length, MIN_WIN_SHARE)
    );
    const total = shares.reduce((a, b) => a + b, 0);
    return shares.map((share) => toOdds((1 - takeoutRate) * total / share));
  }
  function toOdds(multiplier) {
    return Math.max(Math.floor(multiplier * 10 + 1e-9) / 10, MIN_ODDS);
  }

  // src/umayomi/domain/payout.ts
  var PLACE_SMALL_FIELD_MAX = 7;
  var LOWER_PLACE_EXPONENT = 0.75;
  function sharesOf(odds) {
    const inverses = odds.map((value) => 1 / value);
    const total = inverses.reduce((a, b) => a + b, 0);
    return inverses.map((value) => value / total);
  }
  function allInTop(shares, weights, targets, places) {
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const isTarget = shares.map((_, i) => targets.includes(i));
    const taken = shares.map(() => false);
    const from = (depth, weightLeft, missing) => {
      const chances = depth === 0 ? shares : weights;
      const remaining = depth === 0 ? 1 : weightLeft;
      if (depth === places - 1 && missing === 1) {
        return chances[targets.find((t) => !taken[t])] / remaining;
      }
      let total = 0;
      for (let i = 0; i < chances.length; i++) {
        if (taken[i]) continue;
        const stillMissing = isTarget[i] ? missing - 1 : missing;
        if (stillMissing > places - depth - 1) continue;
        const chance = chances[i] / remaining;
        if (stillMissing === 0) {
          total += chance;
          continue;
        }
        taken[i] = true;
        total += chance * from(depth + 1, weightLeft - weights[i], stillMissing);
        taken[i] = false;
      }
      return total;
    };
    return from(0, totalWeight, targets.length);
  }
  function placedOdds(numbers, odds, places, takeoutRate) {
    const shares = sharesOf(odds);
    const weights = shares.map((share) => share ** LOWER_PLACE_EXPONENT);
    const targets = numbers.map((n) => n - 1);
    return toOdds((1 - takeoutRate) / allInTop(shares, weights, targets, places));
  }
  function payoutFor(bet, finishOrder, odds, fieldSize) {
    if (fieldSize !== odds.length) {
      throw new Error(`頭数とオッズの数が合わない: ${fieldSize} / ${odds.length}`);
    }
    const checked = validateBet(bet, fieldSize);
    if (!checked.ok) {
      throw new Error(`買えない馬券: ${checked.error} ${bet.kind} ${bet.numbers.join("-")}`);
    }
    const { kind, numbers, amount } = bet;
    const placePlaces = fieldSize <= PLACE_SMALL_FIELD_MAX ? 2 : 3;
    const places = { win: 1, place: placePlaces, quinella: 2 }[kind];
    const top = finishOrder.slice(0, places);
    if (!numbers.every((n) => top.includes(n))) return 0;
    const takeoutRate = kind === BET_KINDS.quinella ? QUINELLA_TAKEOUT_RATE : TAKEOUT_RATE;
    const multiplier = kind === BET_KINDS.win ? odds[numbers[0] - 1] : placedOdds(numbers, odds, places, takeoutRate);
    return Math.floor(amount * multiplier / 10 + 1e-9) * 10;
  }

  // src/umayomi/domain/raceRow.ts
  function aptitudeOf(horse) {
    const turf = horse.turfAptitude >= APTITUDE_THRESHOLD;
    const dirt = horse.dirtAptitude >= APTITUDE_THRESHOLD;
    if (turf && dirt) return "both";
    return turf ? "turf" : "dirt";
  }
  function buildRaceRows(ledger, entries, odds) {
    if (odds.length !== entries.length) {
      throw new Error(`オッズの数が出走馬と合わない: ${odds.length} / ${entries.length}`);
    }
    const byOdds = odds.map((_, i) => i).sort((a, b) => odds[a] - odds[b]);
    const pastRuns = pastRunsOfMany(
      ledger,
      entries.map((horse) => horse.id)
    );
    return entries.map((horse, i) => ({
      number: i + 1,
      horseId: horse.id,
      name: horse.name,
      silk: horse.silk,
      style: horse.style,
      aptitude: aptitudeOf(horse),
      pastRuns: pastRuns[i],
      odds: odds[i],
      popularity: byOdds.indexOf(i) + 1
    }));
  }
  function toNumbers(finishOrder, rows) {
    const numbers = new Map(rows.map((row) => [row.horseId, row.number]));
    return finishOrder.map((id) => {
      const number = numbers.get(id);
      if (number === void 0) throw new Error(`出走していない馬: ${id}`);
      return number;
    });
  }

  // src/umayomi/domain/Rng.ts
  function createRng(seed) {
    let state = seed >>> 0;
    return () => {
      state = state + 1831565813 >>> 0;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // src/umayomi/domain/world.ts
  var WORLD_SCHEMA = 1;
  var WARMUP_YEARS = 1;
  var FIRST_YEAR = 1;
  var RACE_STREAMS = {
    entries: 1,
    odds: 2,
    run: 3,
    pick: 4,
    year: 5,
    trace: 6
  };
  function mix(hash, value) {
    let h = Math.imul(hash ^ value, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    return (h ^ h >>> 16) >>> 0;
  }
  function createRaceRng(world, stream) {
    const race = (world.year * 256 + world.day) * 16 + stream;
    return createRng(mix(mix(world.seed, 1970102649), race));
  }
  function createYearRng(world) {
    if (world.day !== RACE_CALENDAR.length) {
      throw new Error(`翻年の乱数は年の最終開催日から引くこと: day ${world.day}`);
    }
    return createRaceRng(world, RACE_STREAMS.year);
  }
  function runCalendar(pool, year, ledger, random, noiseScale) {
    return RACE_CALENDAR.reduce((current, card) => {
      const entries = selectEntries(pool, card, year, random);
      const outcome = runRace(entries, { card, year }, random, noiseScale);
      return appendResult(current, createRaceResult(card, year, entries, outcome, random));
    }, ledger);
  }
  function bootstrapWorld(seed, noiseScale = NOISE_SCALE) {
    const random = createRng(seed);
    const pool = createPool(random, FIRST_YEAR);
    let ledger = { results: [] };
    for (let year = FIRST_YEAR - WARMUP_YEARS; year < FIRST_YEAR; year++) {
      ledger = runCalendar(pool, year, ledger, random, noiseScale);
    }
    return { schema: WORLD_SCHEMA, seed, year: FIRST_YEAR, day: 1, pool, ledger };
  }

  // src/umayomi/application/raceView.ts
  function ledgerBefore(ledger, raceId) {
    const results = ledger.results.filter((result) => result.raceId !== raceId);
    return results.length === ledger.results.length ? ledger : { results };
  }
  function raceSetupOf(world) {
    const { year } = world;
    const card = RACE_CALENDAR[world.day - 1];
    const entries = selectEntries(world.pool, card, year, createRaceRng(world, RACE_STREAMS.entries));
    const odds = buildOdds(entries, card, year, createRaceRng(world, RACE_STREAMS.odds));
    const rows = buildRaceRows(ledgerBefore(world.ledger, raceIdOf(card, year)), entries, odds);
    return { card, year, entries, rows, odds };
  }
  function raceViewOf(world) {
    const { card, year, rows, odds } = raceSetupOf(world);
    return { card, year, rows, odds };
  }

  // src/umayomi/application/Game.ts
  var PHASES = { betting: "betting", settled: "settled" };
  function startGame(seed) {
    return {
      world: bootstrapWorld(seed),
      funds: INITIAL_FUNDS,
      peak: INITIAL_FUNDS,
      peakRace: 0,
      races: 0,
      bets: 0,
      hits: 0,
      phase: PHASES.betting,
      pending: [],
      finishOrder: null
    };
  }
  function placeBet(game, bet) {
    if (game.phase !== PHASES.betting) return err("closed");
    const shape = validateBet(bet, FIELD_SIZE);
    if (!shape.ok) return err(shape.error);
    if (bet.amount > game.funds) return err("insufficient-funds");
    return ok({
      ...game,
      funds: game.funds - bet.amount,
      bets: game.bets + 1,
      pending: [...game.pending, bet]
    });
  }
  function closeAndRun(game) {
    if (game.phase !== PHASES.betting) return game;
    if (isBankrupt(game)) return game;
    const { world } = game;
    const { card, year, entries, rows, odds } = raceSetupOf(world);
    const run = createRaceRng(world, RACE_STREAMS.run);
    const outcome = runRace(entries, { card, year }, run);
    const result = createRaceResult(card, year, entries, outcome, run);
    const finishOrder = toNumbers(outcome.finishOrder, rows);
    let returned = 0;
    let hits = 0;
    for (const bet of game.pending) {
      const paid = payoutFor(bet, finishOrder, odds, rows.length);
      returned += paid;
      if (paid > 0) hits += 1;
    }
    const funds = game.funds + returned;
    const races = game.races + 1;
    const beatsPeak = funds > game.peak;
    return {
      ...game,
      world: { ...world, ledger: appendResult(world.ledger, result) },
      funds,
      peak: beatsPeak ? funds : game.peak,
      peakRace: beatsPeak ? races : game.peakRace,
      races,
      hits: game.hits + hits,
      phase: PHASES.settled,
      finishOrder
    };
  }
  function nextRace(game) {
    if (game.phase !== PHASES.settled) return game;
    const day = game.world.day + 1;
    const world = day <= RACE_CALENDAR.length ? { ...game.world, day } : advanceYear(game.world, createYearRng(game.world));
    return { ...game, world, phase: PHASES.betting, pending: [], finishOrder: null };
  }
  function isBankrupt(game) {
    if (game.funds >= BANKRUPT_BELOW) return false;
    return game.phase === PHASES.settled || game.pending.length === 0;
  }
  function recordOf(game) {
    return {
      funds: isBankrupt(game) ? 0 : game.funds,
      peak: game.peak,
      peakRace: game.peakRace,
      races: game.races,
      years: game.world.year,
      hitRate: game.bets === 0 ? 0 : game.hits / game.bets
    };
  }
  function yen(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function percent(rate) {
    return (Math.round(rate * 1e3) / 10).toString();
  }
  function shareText(record) {
    const { funds, peak, peakRace, races, years, hitRate } = record;
    return [
      `ウマ読み：${years} 年目・${races} 戦で終了。`,
      `手持ち ${yen(funds)} 円、`,
      `${peakRace} 戦目に最高 ${yen(peak)} 円、`,
      `的中率 ${percent(hitRate)}%。`,
      "架空の競馬の無料ゲームです（金額はゲーム内の数値）。"
    ].join("");
  }

  // src/umayomi/application/save.ts
  var SAVE_KEY = "umayomi";
  var SAVE_SCHEMA = 1;
  function isObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function isString(value) {
    return typeof value === "string";
  }
  function isNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }
  function isCount(value) {
    return isNumber(value) && Number.isInteger(value) && value >= 0;
  }
  function isArrayOf(value, item) {
    return Array.isArray(value) && value.every(item);
  }
  function isOneOf(value, allowed) {
    return isString(value) && allowed.includes(value);
  }
  var STYLES = Object.values(RUNNING_STYLES);
  var PATTERNS = Object.values(SILK_PATTERNS);
  var KINDS = Object.values(BET_KINDS);
  var PHASE_NAMES = Object.values(PHASES);
  var CARD_IDS = new Set(RACE_CALENDAR.map((card) => card.id));
  function isSilk(value) {
    return isObject(value) && isString(value.base) && isString(value.accent) && isOneOf(value.pattern, PATTERNS);
  }
  function isHorse(value) {
    return isObject(value) && isString(value.id) && isString(value.name) && isNumber(value.talent) && isNumber(value.turfAptitude) && isNumber(value.dirtAptitude) && isOneOf(value.style, STYLES) && isNumber(value.condVariance) && isSilk(value.silk) && isNumber(value.debutYear) && isNumber(value.retireYear);
  }
  function isRaceResult(value) {
    if (!isObject(value)) return false;
    if (!isString(value.raceId) || !isNumber(value.year) || !isString(value.cardId)) return false;
    if (!CARD_IDS.has(value.cardId)) return false;
    if (!isArrayOf(value.finishOrder, isString) || value.finishOrder.length === 0) return false;
    if (!isArrayOf(value.margins, isNumber) || !isArrayOf(value.lastFurlongs, isNumber)) return false;
    return value.margins.length === value.finishOrder.length && value.lastFurlongs.length === value.finishOrder.length;
  }
  function isLedger(value) {
    return isObject(value) && isArrayOf(value.results, isRaceResult);
  }
  var SURFACES = [...new Set(RACE_CALENDAR.map((card) => card.surface))];
  function hasEnoughRunners(pool, year) {
    return SURFACES.every(
      (surface) => pool.filter((horse) => canEnter(horse, surface, year)).length >= FIELD_SIZE
    );
  }
  function isWorld(value) {
    return isObject(value) && value.schema === WORLD_SCHEMA && isNumber(value.seed) && isCount(value.year) && isCount(value.day) && value.day >= 1 && value.day <= RACE_CALENDAR.length && isArrayOf(value.pool, isHorse) && hasEnoughRunners(value.pool, value.year) && isLedger(value.ledger);
  }
  function isBet(value) {
    if (!isObject(value)) return false;
    if (!isOneOf(value.kind, KINDS)) return false;
    if (!isArrayOf(value.numbers, isNumber) || !isNumber(value.amount)) return false;
    const bet = { kind: value.kind, numbers: value.numbers, amount: value.amount };
    return validateBet(bet, FIELD_SIZE).ok;
  }
  function isFinishOrder(value) {
    return isArrayOf(value, isCount) && value.length === FIELD_SIZE && value.every((number) => number >= 1 && number <= FIELD_SIZE) && new Set(value).size === FIELD_SIZE;
  }
  function gameOf(saved) {
    const { world, funds, peak, peakRace, races, bets, hits, phase, pending, finishOrder } = saved;
    if (!isWorld(world)) return null;
    if (!isCount(funds) || !isCount(peak) || !isCount(peakRace)) return null;
    if (!isCount(races) || !isCount(bets) || !isCount(hits)) return null;
    if (!isOneOf(phase, PHASE_NAMES)) return null;
    if (!isArrayOf(pending, isBet)) return null;
    const settled = phase === PHASES.settled;
    if (settled !== (finishOrder !== null)) return null;
    if (finishOrder !== null && !isFinishOrder(finishOrder)) return null;
    return {
      world,
      funds,
      peak,
      peakRace,
      races,
      bets,
      hits,
      phase,
      pending,
      finishOrder
    };
  }
  function serialize(game) {
    return JSON.stringify({
      schema: SAVE_SCHEMA,
      world: game.world,
      funds: game.funds,
      peak: game.peak,
      peakRace: game.peakRace,
      races: game.races,
      bets: game.bets,
      hits: game.hits,
      phase: game.phase,
      pending: game.pending,
      finishOrder: game.finishOrder
    });
  }
  function deserialize(text) {
    if (text === null || text === "") return err("empty");
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return err("broken-json");
    }
    if (!isObject(parsed)) return err("wrong-shape");
    if (parsed.schema !== SAVE_SCHEMA) return err("wrong-schema");
    if (isObject(parsed.world) && parsed.world.schema !== WORLD_SCHEMA) return err("wrong-schema");
    const game = gameOf(parsed);
    return game === null ? err("wrong-shape") : ok(game);
  }
  function saveGame(game, write) {
    try {
      write(serialize(game));
      return true;
    } catch {
      return false;
    }
  }
  function loadGame(read) {
    let text;
    try {
      text = read();
    } catch {
      return err("empty");
    }
    return deserialize(text);
  }

  // src/umayomi/domain/trace.ts
  var TRACE_TICKS = 40;
  var STYLE_LAG = {
    front: 0.02,
    stalk: 0.07,
    late: 0.12,
    closer: 0.17
  };
  var STYLE_JITTER = 0.02;
  var MIN_WIN_GAP = 0.02;
  var MIN_GAP = 4e-3;
  var LAG_PER_SECOND = 0.03;
  var MAX_FINISH_LAG = 0.35;
  var WOBBLE = 0.015;
  var WOBBLE_SEGMENTS = 4;
  function smooth(x) {
    return x * x * (3 - 2 * x);
  }
  function within(random, max) {
    return (random() * 2 - 1) * max;
  }
  function finishLags(margins) {
    const behind = margins.slice(1);
    if (behind.length === 0) return [0];
    const floor = MIN_WIN_GAP + (behind.length - 1) * MIN_GAP;
    const seconds = behind.reduce((sum, margin) => sum + margin, 0);
    const perSecond = Math.min(LAG_PER_SECOND, (MAX_FINISH_LAG - floor) / seconds);
    let lag = 0;
    return [
      0,
      ...behind.map((margin, i) => lag += (i === 0 ? MIN_WIN_GAP : MIN_GAP) + margin * perSecond)
    ];
  }
  function createRun(style, finishLag, random) {
    const styleLag = STYLE_LAG[style] + within(random, STYLE_JITTER);
    const knots = [
      0,
      ...Array.from({ length: WOBBLE_SEGMENTS - 1 }, () => within(random, WOBBLE)),
      0
    ];
    const wobble = (s) => {
      const x = s * WOBBLE_SEGMENTS;
      const i = Math.min(Math.floor(x), WOBBLE_SEGMENTS - 1);
      return knots[i] + (knots[i + 1] - knots[i]) * smooth(x - i);
    };
    return (s) => s - styleLag * 4 * s * (1 - s) - finishLag * smooth(s) - wobble(s);
  }
  function buildRaceTrace(finishOrder, margins, rows, random) {
    if (finishOrder.length !== rows.length) {
      throw new Error(`着順の頭数が出走表と合わない: ${finishOrder.length} / ${rows.length}`);
    }
    if (margins.length !== finishOrder.length) {
      throw new Error(`着差の数が着順と合わない: ${margins.length} / ${finishOrder.length}`);
    }
    const lags = finishLags(margins);
    const byNumber = [];
    for (const row of rows) {
      const place = finishOrder.indexOf(row.number);
      if (place < 0) throw new Error(`着順にいない馬番: ${row.number}`);
      byNumber[row.number - 1] = createRun(row.style, lags[place], random);
    }
    return Array.from(
      { length: TRACE_TICKS },
      (_, tick) => byNumber.map((run) => run(tick / (TRACE_TICKS - 1)))
    );
  }

  // src/umayomi/application/settlement.ts
  function settlementOf(game) {
    const { finishOrder } = game;
    if (game.phase !== PHASES.settled || finishOrder === null) return null;
    const { rows, odds } = raceViewOf(game.world);
    const payouts = game.pending.map((bet) => ({
      bet,
      payout: payoutFor(bet, finishOrder, odds, rows.length)
    }));
    return {
      rows,
      finishOrder,
      payouts,
      staked: game.pending.reduce((sum, bet) => sum + bet.amount, 0),
      returned: payouts.reduce((sum, paid) => sum + paid.payout, 0)
    };
  }
  function raceTraceOf(game) {
    const { finishOrder } = game;
    if (game.phase !== PHASES.settled || finishOrder === null) return null;
    const { card, year, rows } = raceViewOf(game.world);
    const raceId = raceIdOf(card, year);
    const result = game.world.ledger.results.find((saved) => saved.raceId === raceId);
    if (!result) return null;
    return buildRaceTrace(
      finishOrder,
      result.margins,
      rows,
      createRaceRng(game.world, RACE_STREAMS.trace)
    );
  }

  // src/umayomi/domain/frame.ts
  var FRAME_COUNT = 8;
  function frameOf(number, fieldSize) {
    if (!Number.isInteger(number) || number < 1 || number > fieldSize) {
      throw new Error(`出走していない馬番: ${number} / ${fieldSize} 頭`);
    }
    if (fieldSize <= FRAME_COUNT) return number;
    const perFrame = Math.floor(fieldSize / FRAME_COUNT);
    const smallFrames = FRAME_COUNT - fieldSize % FRAME_COUNT;
    const inSmallFrames = smallFrames * perFrame;
    if (number <= inSmallFrames) return Math.ceil(number / perFrame);
    return smallFrames + Math.ceil((number - inSmallFrames) / (perFrame + 1));
  }

  // src/umayomi/main.ts
  var umayomi = {
    // 馬券の決まり。描画層が金額の刻みと選ぶ頭数を自分で持たないように出す
    BET_UNIT,
    NUMBERS_PER_BET,
    startGame,
    placeBet,
    closeAndRun,
    nextRace,
    raceViewOf,
    frameOf,
    settlementOf,
    raceTraceOf,
    isBankrupt,
    recordOf,
    shareText,
    saveGame,
    loadGame,
    SAVE_KEY
  };
  window.umayomi = umayomi;
})();
