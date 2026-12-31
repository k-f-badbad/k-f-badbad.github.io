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

  // src/umayomi/domain/bet.ts
  var BET_KINDS = {
    /** 単勝 */
    win: "win",
    /** 複勝 */
    place: "place",
    /** 枠連。番号は馬番ではなく枠番 */
    bracketQuinella: "bracketQuinella",
    /** 馬連 */
    quinella: "quinella",
    /** ワイド */
    wide: "wide",
    /** 馬単 */
    exacta: "exacta",
    /** 3連複 */
    trio: "trio",
    /** 3連単 */
    trifecta: "trifecta"
  };
  var NUMBERS_PER_BET = {
    win: 1,
    place: 1,
    bracketQuinella: 2,
    quinella: 2,
    wide: 2,
    exacta: 2,
    trio: 3,
    trifecta: 3
  };
  var ORDERED_KINDS = [BET_KINDS.exacta, BET_KINDS.trifecta];
  var PLACE_SMALL_FIELD_MAX = 7;
  var BET_UNIT = 100;
  var INITIAL_FUNDS = 1e4;
  var BANKRUPT_BELOW = 100;
  function numberCountOf(kind, fieldSize) {
    return kind === BET_KINDS.bracketQuinella ? Math.min(FRAME_COUNT, fieldSize) : fieldSize;
  }
  function isSharedFrame(frame, fieldSize) {
    let horses = 0;
    for (let n = 1; n <= fieldSize; n++) if (frameOf(n, fieldSize) === frame) horses++;
    return horses >= 2;
  }
  function validateBet(bet, fieldSize) {
    const { kind, numbers, amount } = bet;
    const needed = NUMBERS_PER_BET[kind];
    if (numbers.length !== needed) return err("wrong-count");
    const isRepeated = new Set(numbers).size !== needed;
    const canRepeat = kind === BET_KINDS.bracketQuinella && isRepeated && isSharedFrame(numbers[0], fieldSize);
    if (isRepeated && !canRepeat) return err("wrong-count");
    const last = numberCountOf(kind, fieldSize);
    if (!numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= last)) {
      return err("unknown-number");
    }
    if (!(amount > 0 && amount % BET_UNIT === 0)) return err("not-a-unit");
    return ok(bet);
  }
  var ascending = (numbers) => [...numbers].sort((a, b) => a - b);
  function winningNumbers(kind, finishOrder, fieldSize) {
    const [first, second, third] = finishOrder;
    switch (kind) {
      case BET_KINDS.win:
        return [[first]];
      case BET_KINDS.place:
        return finishOrder.slice(0, fieldSize <= PLACE_SMALL_FIELD_MAX ? 2 : 3).map((n) => [n]);
      case BET_KINDS.bracketQuinella:
        return [ascending([frameOf(first, fieldSize), frameOf(second, fieldSize)])];
      case BET_KINDS.quinella:
        return [ascending([first, second])];
      case BET_KINDS.wide:
        return [[first, second], [first, third], [second, third]].map(ascending);
      case BET_KINDS.exacta:
        return [[first, second]];
      case BET_KINDS.trio:
        return [ascending([first, second, third])];
      case BET_KINDS.trifecta:
        return [[first, second, third]];
    }
  }
  function comboKey(kind, numbers) {
    return (ORDERED_KINDS.includes(kind) ? numbers : ascending(numbers)).join("-");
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

  // src/umayomi/domain/ticket.ts
  var BET_METHODS = {
    /** 通常（1 点） */
    normal: "normal",
    /** ボックス */
    box: "box",
    /** ながし */
    wheel: "wheel",
    /** フォーメーション */
    formation: "formation"
  };
  var isOrdered = (kind) => ORDERED_KINDS.includes(kind);
  function methodsFor(kind) {
    return NUMBERS_PER_BET[kind] === 1 ? [BET_METHODS.normal] : Object.values(BET_METHODS);
  }
  function placeAxis(ticket, positions) {
    return Array.from({ length: NUMBERS_PER_BET[ticket.kind] }, (_, i) => {
      const at = positions.indexOf(i + 1);
      return at < 0 ? ticket.partners : [ticket.axis[at]];
    });
  }
  function allPositions(axisCount, places) {
    const singles = Array.from({ length: places }, (_, i) => i + 1);
    if (axisCount === 1) return singles.map((place) => [place]);
    return singles.flatMap((a) => singles.filter((b) => b !== a).map((b) => [a, b]));
  }
  function wheelColumns(ticket) {
    const { kind, axis, partners, positions, multi } = ticket;
    const needed = NUMBERS_PER_BET[kind];
    const ordered = isOrdered(kind);
    if (axis.length >= needed) return err("wrong-method");
    if (!ordered && (multi || positions.length > 0)) return err("wrong-method");
    if (axis.length === 0 || partners.length < needed - axis.length) return err("not-enough");
    if (!ordered) return ok([[...axis.map((number) => [number]), ...unorderedPartners(ticket)]]);
    if (multi) return ok(allPositions(axis.length, needed).map((p) => placeAxis(ticket, p)));
    const isAscending = positions.every((p, i) => i === 0 || p > positions[i - 1]);
    const isInRange = positions.every((p) => Number.isInteger(p) && p >= 1 && p <= needed);
    if (!isAscending || !isInRange || positions.length !== axis.length) return err("wrong-method");
    return ok([placeAxis(ticket, positions)]);
  }
  function unorderedPartners({ kind, axis, partners }) {
    return Array.from({ length: NUMBERS_PER_BET[kind] - axis.length }, () => partners);
  }
  function columnsOf(ticket) {
    const needed = NUMBERS_PER_BET[ticket.kind];
    switch (ticket.method) {
      case "normal":
        if (ticket.numbers.length < needed) return err("not-enough");
        if (ticket.numbers.length > needed) return err("wrong-count");
        return ok([ticket.numbers.map((number) => [number])]);
      case "box":
        if (ticket.numbers.length < needed) return err("not-enough");
        return ok([Array.from({ length: needed }, () => ticket.numbers)]);
      case "formation":
        if (ticket.columns.length > needed) return err("wrong-method");
        if (ticket.columns.length < needed || ticket.columns.some((column) => column.length === 0)) {
          return err("not-enough");
        }
        return ok([ticket.columns]);
      case "wheel":
        return wheelColumns(ticket);
    }
  }
  function groupsOf(ticket) {
    switch (ticket.method) {
      case "normal":
        return ticket.numbers.map((number) => [number]);
      case "box":
        return [ticket.numbers];
      case "formation":
        return ticket.columns;
      case "wheel":
        return [ticket.axis, ticket.partners];
    }
  }
  function product(columns) {
    return columns.reduce(
      (combos, column) => combos.flatMap((combo) => column.map((number) => [...combo, number])),
      [[]]
    );
  }
  function compareNumbers(a, b) {
    const at = a.findIndex((number, i) => number !== b[i]);
    return at < 0 ? 0 : a[at] - b[at];
  }
  function expandTicket(ticket, fieldSize) {
    const { kind, method, amount } = ticket;
    if (!(amount > 0 && amount % BET_UNIT === 0)) return err("not-a-unit");
    if (!methodsFor(kind).includes(method)) return err("wrong-method");
    const columns = columnsOf(ticket);
    if (!columns.ok) return columns;
    const groups = groupsOf(ticket);
    if (groups.some((group) => new Set(group).size !== group.length)) return err("wrong-count");
    const last = numberCountOf(kind, fieldSize);
    if (groups.flat().some((n) => !Number.isInteger(n) || n < 1 || n > last)) {
      return err("unknown-number");
    }
    const combos = /* @__PURE__ */ new Map();
    for (const picked of columns.value.flatMap(product)) {
      const numbers = isOrdered(kind) ? picked : [...picked].sort((a, b) => a - b);
      const key = comboKey(kind, numbers);
      if (combos.has(key) || !validateBet({ kind, numbers, amount }, fieldSize).ok) continue;
      if (method === BET_METHODS.box && new Set(numbers).size !== numbers.length) continue;
      combos.set(key, numbers);
    }
    if (combos.size > 0) return ok([...combos.values()].sort(compareNumbers));
    return err(method === BET_METHODS.normal ? "wrong-count" : "no-combination");
  }
  function ticketCost(ticket, fieldSize) {
    const combos = expandTicket(ticket, fieldSize);
    if (!combos.ok) return combos;
    const points = combos.value.length;
    return ok({ points, total: points * ticket.amount });
  }

  // src/umayomi/application/cart.ts
  function addToCart(cart, ticket) {
    const cost = ticketCost(ticket, FIELD_SIZE);
    return cost.ok ? ok([...cart, ticket]) : cost;
  }
  function removeFromCart(cart, index) {
    return cart.filter((_, i) => i !== index);
  }
  function cartTotal(cart) {
    return cart.reduce((sum, ticket) => {
      const cost = ticketCost(ticket, FIELD_SIZE);
      return sum + (cost.ok ? cost.value.total : 0);
    }, 0);
  }
  function maxAmount(funds, cart, points) {
    if (points <= 0) return 0;
    const perPoint = (funds - cartTotal(cart)) / points;
    return Math.max(Math.floor(perPoint / BET_UNIT) * BET_UNIT, 0);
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
  function addResult(ledger, result) {
    return { results: [...ledger.results, result] };
  }
  function pruneLedger(ledger) {
    const newestFirst = [...ledger.results].reverse();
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
  function appendResult(ledger, result) {
    return pruneLedger(addResult(ledger, result));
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

  // src/umayomi/domain/payout.ts
  function amountPaid(amount, odds) {
    const tenths = Math.floor(odds * 10 + 1e-6);
    return amount / BET_UNIT * tenths * (BET_UNIT / 10);
  }
  function settleTicket(ticket, finishOrder, book) {
    const { kind, amount } = ticket;
    const combos = expandTicket(ticket, book.fieldSize);
    if (!combos.ok) throw new Error(`買えない馬券: ${combos.error} ${kind} ${ticket.method}`);
    const winning = new Set(
      winningNumbers(kind, finishOrder, book.fieldSize).map((numbers) => comboKey(kind, numbers))
    );
    const hits = combos.value.filter((numbers) => winning.has(comboKey(kind, numbers))).map((numbers) => {
      const odds = book.oddsOf(kind, numbers);
      return { numbers, odds, payout: amountPaid(amount, odds) };
    });
    return {
      points: combos.value.length,
      total: combos.value.length * amount,
      hits,
      payout: hits.reduce((sum, hit) => sum + hit.payout, 0)
    };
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

  // src/umayomi/domain/odds.ts
  var TAKEOUT_RATE = 0.25;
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
  function publicRunners(entries, card, year, random, settings = {}) {
    const { publicNoiseScale = PUBLIC_NOISE_SCALE, noiseScale = NOISE_SCALE } = settings;
    return runnersOf(entries, card, year, noiseScale, () => publicNoiseScale * swing(random));
  }
  function winOddsOf(runners, settings = {}) {
    const { takeoutRate = TAKEOUT_RATE, longshotBias = LONGSHOT_BIAS } = settings;
    const shares = firstPlaceProbabilities(runners).map(
      (p) => Math.max((1 - longshotBias) * p + longshotBias / runners.length, MIN_WIN_SHARE)
    );
    const total = shares.reduce((a, b) => a + b, 0);
    return shares.map((share) => toOdds((1 - takeoutRate) * total / share));
  }
  function toOdds(multiplier) {
    return Math.max(Math.floor(multiplier * 10 + 1e-9) / 10, MIN_ODDS);
  }

  // src/umayomi/domain/orderProbabilities.ts
  var STEPS2 = 48;
  function orderProbabilities(runners) {
    const n = runners.length;
    const lows = runners.map(({ merit, spread }) => merit - 1.5 * spread).sort((a, b) => b - a);
    const low = lows[2];
    const high = Math.max(...runners.map(({ merit, spread }) => merit + 1.5 * spread));
    const width = (high - low) / STEPS2;
    const chances = new Float64Array(n * n * n);
    const pairs = new Float64Array(n * n);
    const gain = new Float64Array(n);
    const middle = new Float64Array(n);
    const above = new Float64Array(n).fill(1);
    for (let step = STEPS2 - 1; step >= 0; step--) {
      const run = low + width * step;
      let product2 = 1;
      let zeros = 0;
      for (let h = 0; h < n; h++) {
        const { merit, spread } = runners[h];
        const below = sumBelow((run - merit) / spread + 1.5);
        gain[h] = above[h] - below;
        middle[h] = (above[h] + below) / 2;
        above[h] = below;
        if (middle[h] === 0) zeros++;
        else product2 *= middle[h];
      }
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (i === j) continue;
          const pair = i * n + j;
          const added = gain[j] * (1 - middle[i]);
          const faster = pairs[pair] + added / 2;
          pairs[pair] += added;
          if (faster === 0) continue;
          const zerosInPair = (middle[i] === 0 ? 1 : 0) + (middle[j] === 0 ? 1 : 0);
          if (zeros > zerosInPair) continue;
          const rest = product2 / (middle[i] || 1) / (middle[j] || 1);
          for (let k = 0; k < n; k++) {
            if (k === i || k === j) continue;
            chances[pair * n + k] += gain[k] * faster * rest / middle[k];
          }
        }
      }
    }
    const total = chances.reduce((a, b) => a + b, 0);
    return {
      fieldSize: n,
      at: (first, second, third) => chances[(first * n + second) * n + third] / total
    };
  }

  // src/umayomi/domain/comboOdds.ts
  var TAKEOUT_RATES = {
    win: TAKEOUT_RATE,
    place: TAKEOUT_RATE,
    bracketQuinella: 0.225,
    quinella: 0.265,
    wide: 0.26,
    exacta: 0.27,
    trio: 0.32,
    trifecta: 0.335
  };
  function buildComboIndex(kind, fieldSize) {
    const orders = [];
    const hits = [];
    const ids = /* @__PURE__ */ new Map();
    let hitsPerOrder = 0;
    for (let i = 0; i < fieldSize; i++) {
      for (let j = 0; j < fieldSize; j++) {
        for (let k = 0; k < fieldSize; k++) {
          if (i === j || i === k || j === k) continue;
          orders.push(i, j, k);
          const winning = winningNumbers(kind, [i + 1, j + 1, k + 1], fieldSize);
          hitsPerOrder = winning.length;
          for (const numbers of winning) {
            const key = comboKey(kind, numbers);
            if (!ids.has(key)) ids.set(key, ids.size);
            hits.push(ids.get(key));
          }
        }
      }
    }
    return { orders, hits, hitsPerOrder, keys: [...ids.keys()] };
  }
  var comboIndexes = /* @__PURE__ */ new Map();
  function comboIndexOf(kind, fieldSize) {
    const key = `${kind}:${fieldSize}`;
    let index = comboIndexes.get(key);
    if (!index) comboIndexes.set(key, index = buildComboIndex(kind, fieldSize));
    return index;
  }
  function comboProbabilities(table, kind) {
    const { orders, hits, hitsPerOrder, keys } = comboIndexOf(kind, table.fieldSize);
    const chances = new Float64Array(keys.length);
    for (let order = 0; order * 3 < orders.length; order++) {
      const at = order * 3;
      const probability = table.at(orders[at], orders[at + 1], orders[at + 2]);
      for (let hit = 0; hit < hitsPerOrder; hit++) {
        chances[hits[order * hitsPerOrder + hit]] += probability;
      }
    }
    return new Map(keys.map((key, id) => [key, chances[id]]));
  }
  var evenChances = /* @__PURE__ */ new Map();
  function evenProbabilities(kind, fieldSize) {
    const key = `${kind}:${fieldSize}`;
    let chances = evenChances.get(key);
    if (!chances) {
      const orders = fieldSize * (fieldSize - 1) * (fieldSize - 2);
      chances = comboProbabilities({ fieldSize, at: () => 1 / orders }, kind);
      evenChances.set(key, chances);
    }
    return chances;
  }
  function createOddsBook(runners, settings = {}) {
    const { longshotBias = LONGSHOT_BIAS } = settings;
    const fieldSize = runners.length;
    const winOdds = winOddsOf(runners, settings);
    const chancesByKind = /* @__PURE__ */ new Map();
    let table = null;
    const chancesOf = (kind) => {
      let chances = chancesByKind.get(kind);
      if (!chances) {
        table ?? (table = orderProbabilities(runners));
        chances = comboProbabilities(table, kind);
        chancesByKind.set(kind, chances);
      }
      return chances;
    };
    const oddsOf = (kind, numbers) => {
      const key = comboKey(kind, numbers);
      const odds = kind === BET_KINDS.win ? winOdds[numbers[0] - 1] : comboOddsOf(kind, key);
      if (odds === void 0) throw new Error(`オッズのない組: ${kind} ${key}`);
      return odds;
    };
    const comboOddsOf = (kind, key) => {
      const chance = chancesOf(kind).get(key);
      if (chance === void 0) return void 0;
      const even = evenProbabilities(kind, fieldSize).get(key);
      const share = (1 - longshotBias) * chance + longshotBias * even;
      const takeoutRate = settings.takeoutRate ?? TAKEOUT_RATES[kind];
      return toOdds((1 - takeoutRate) / share);
    };
    return { fieldSize, winOdds, oddsOf };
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
    const book = createOddsBook(
      publicRunners(entries, card, year, createRaceRng(world, RACE_STREAMS.odds))
    );
    const odds = book.winOdds;
    const rows = buildRaceRows(ledgerBefore(world.ledger, raceIdOf(card, year)), entries, odds);
    return { card, year, entries, rows, odds, book };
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
      betRaces: 0,
      hitRaces: 0,
      phase: PHASES.betting,
      pending: [],
      finishOrder: null
    };
  }
  function buyTickets(game, tickets) {
    if (game.phase !== PHASES.betting) return err("closed");
    if (tickets.length === 0) return err("empty");
    let total = 0;
    for (const ticket of tickets) {
      const cost = ticketCost(ticket, FIELD_SIZE);
      if (!cost.ok) return cost;
      total += cost.value.total;
    }
    if (total > game.funds) return err("insufficient-funds");
    return ok({ ...game, funds: game.funds - total, pending: [...game.pending, ...tickets] });
  }
  function closeAndRun(game) {
    if (game.phase !== PHASES.betting) return game;
    if (isBankrupt(game)) return game;
    const { world } = game;
    const { card, year, entries, rows, book } = raceSetupOf(world);
    const run = createRaceRng(world, RACE_STREAMS.run);
    const outcome = runRace(entries, { card, year }, run);
    const result = createRaceResult(card, year, entries, outcome, run);
    const finishOrder = toNumbers(outcome.finishOrder, rows);
    const returned = game.pending.reduce(
      (sum, ticket) => sum + settleTicket(ticket, finishOrder, book).payout,
      0
    );
    const funds = game.funds + returned;
    const races = game.races + 1;
    const beatsPeak = funds > game.peak;
    return {
      ...game,
      world: { ...world, ledger: addResult(world.ledger, result) },
      funds,
      peak: beatsPeak ? funds : game.peak,
      peakRace: beatsPeak ? races : game.peakRace,
      races,
      betRaces: game.betRaces + (game.pending.length > 0 ? 1 : 0),
      hitRaces: game.hitRaces + (returned > 0 ? 1 : 0),
      phase: PHASES.settled,
      finishOrder
    };
  }
  function nextRace(game) {
    if (game.phase !== PHASES.settled) return game;
    const current = { ...game.world, ledger: pruneLedger(game.world.ledger) };
    const day = current.day + 1;
    const world = day <= RACE_CALENDAR.length ? { ...current, day } : advanceYear(current, createYearRng(current));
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
      hitRate: game.betRaces === 0 ? 0 : game.hitRaces / game.betRaces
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
      "架空の競馬の無料ゲームです（金額はゲーム内の数値）。",
      "\nhttps://fu-koro.com/umayomi/?utm_source=share"
    ].join("");
  }

  // src/umayomi/application/oddsBook.ts
  function oddsQuoteOf(world) {
    const { book } = raceSetupOf(world);
    return {
      rangeOf: (ticket) => {
        const combos = expandTicket(ticket, FIELD_SIZE);
        if (!combos.ok) return null;
        let min = Infinity;
        let max = 0;
        for (const numbers of combos.value) {
          const odds = book.oddsOf(ticket.kind, numbers);
          min = Math.min(min, odds);
          max = Math.max(max, odds);
        }
        return { min, max };
      }
    };
  }

  // src/umayomi/domain/pastForm.ts
  function runValueOf(run, style) {
    const base = LAST_FURLONG_BASE[run.surface] - LAST_FURLONG_KICK[style] + LAST_FURLONG_SPREAD / 2;
    return RUN_BASELINE + (base - run.lastFurlong) * 2 / SECONDS_PER_RUN;
  }

  // src/umayomi/application/raceReview.ts
  var PACE_NOTABLE = 0.03;
  var READABLE_RANK = 5;
  var SAME_FORM = 1e-9;
  function paceEffectOf(adjustment) {
    if (adjustment > PACE_NOTABLE) return "favored";
    return adjustment < -PACE_NOTABLE ? "hindered" : "neutral";
  }
  function recentFormOf({ pastRuns, style }) {
    if (pastRuns.length === 0) return null;
    return pastRuns.reduce((sum, run) => sum + runValueOf(run, style), 0) / pastRuns.length;
  }
  function paceOf(rows, effects) {
    const i = effects.findIndex((effect) => effect !== "neutral");
    if (i < 0) return "even";
    const { style } = rows[i];
    const ahead = style === "front" || style === "stalk";
    return ahead === (effects[i] === "favored") ? "slow" : "fast";
  }
  function raceReviewOf(rows, finishOrder) {
    const effects = paceAdjustments(rows).map(paceEffectOf);
    const forms = rows.map(recentFormOf);
    const known = forms.filter((form) => form !== null);
    const horses = finishOrder.map((number) => {
      const i = rows.findIndex((row) => row.number === number);
      if (i < 0) throw new Error(`出走していない馬番: ${number}`);
      const form = forms[i];
      return {
        number,
        formRank: form === null ? null : 1 + known.filter((other) => other > form + SAME_FORM).length,
        pace: effects[i]
      };
    });
    const winner = horses[0];
    const readable = winner.formRank !== null && winner.formRank <= READABLE_RANK;
    return {
      pace: paceOf(rows, effects),
      rankedCount: known.length,
      horses,
      hardToRead: !readable && winner.pace !== "favored"
    };
  }

  // src/umayomi/application/save.ts
  var SAVE_KEY = "umayomi";
  var SAVE_SCHEMA = 2;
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
  var isNumbers = (value) => isArrayOf(value, isNumber);
  function hasTicketShape(value) {
    if (!isObject(value) || !isOneOf(value.kind, KINDS) || !isNumber(value.amount)) return false;
    switch (value.method) {
      case "normal":
      case "box":
        return isNumbers(value.numbers);
      case "formation":
        return isArrayOf(value.columns, isNumbers);
      case "wheel":
        return isNumbers(value.axis) && isNumbers(value.partners) && isNumbers(value.positions) && typeof value.multi === "boolean";
      default:
        return false;
    }
  }
  function isTicket(value) {
    return hasTicketShape(value) && expandTicket(value, FIELD_SIZE).ok;
  }
  function isFinishOrder(value) {
    return isArrayOf(value, isCount) && value.length === FIELD_SIZE && value.every((number) => number >= 1 && number <= FIELD_SIZE) && new Set(value).size === FIELD_SIZE;
  }
  function gameOf(saved) {
    const { world, funds, peak, peakRace, races, betRaces, hitRaces, phase, pending, finishOrder } = saved;
    if (!isWorld(world)) return null;
    if (!isCount(funds) || !isCount(peak) || !isCount(peakRace)) return null;
    if (!isCount(races) || !isCount(betRaces) || !isCount(hitRaces)) return null;
    if (hitRaces > betRaces || betRaces > races) return null;
    if (!isOneOf(phase, PHASE_NAMES)) return null;
    if (!isArrayOf(pending, isTicket)) return null;
    const settled = phase === PHASES.settled;
    if (settled !== (finishOrder !== null)) return null;
    if (finishOrder !== null && !isFinishOrder(finishOrder)) return null;
    return {
      world,
      funds,
      peak,
      peakRace,
      races,
      betRaces,
      hitRaces,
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
      betRaces: game.betRaces,
      hitRaces: game.hitRaces,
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
    const { rows, book } = raceSetupOf(game.world);
    const payouts = game.pending.map((ticket) => ({
      ticket,
      result: settleTicket(ticket, finishOrder, book)
    }));
    return {
      rows,
      finishOrder,
      payouts,
      staked: payouts.reduce((sum, { result }) => sum + result.total, 0),
      returned: payouts.reduce((sum, { result }) => sum + result.payout, 0)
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

  // src/umayomi/main.ts
  var umayomi = {
    // 馬券の決まり。描画層が金額の刻み・選ぶ頭数・買い方の組み合わせを自分で持たないように出す
    BET_UNIT,
    FIELD_SIZE,
    NUMBERS_PER_BET,
    ORDERED_KINDS,
    numberCountOf,
    methodsFor,
    ticketCost,
    addToCart,
    removeFromCart,
    cartTotal,
    maxAmount,
    oddsQuoteOf,
    startGame,
    buyTickets,
    closeAndRun,
    nextRace,
    raceViewOf,
    frameOf,
    settlementOf,
    raceReviewOf,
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
