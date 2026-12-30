/* 芸人人生スロットの図鑑と自己最高。端末の中（localStorage）にだけ保存し、どこへも送らない。
   ビルドしない素の JS。保存できない端末では、ページを開いているあいだだけ覚えておく。 */
(function () {
  var KEY = 'geinin-life-record';

  // 系統の分け方と名前は、結果データのページ（scripts/geinin-probability.mjs の ENDING_GROUPS）と同じ
  var GROUPS = [
    {
      label: '頂点を獲った人の結末',
      titles: ['ゴールデンの司会者', '全国ツアーの漫才師', '優勝特需の嵐', '伝説の連覇コンビ', '二度頂点に立った王者', '審査員席の人'],
    },
    {
      label: '決勝・準優勝や、テレビで売れた人の結末',
      titles: ['無冠の帝王', 'ひな壇の名手', '劇場の看板', 'ロケの名手', '準優勝ネタがCMに', '最終決戦の3位', 'バラエティの常連', 'ローカル番組の顔'],
    },
    {
      label: '準決勝より下で、続けた人・辞めた人の結末',
      titles: [
        'YouTubeの人気者',
        'ラジオの帝王',
        '人気先行のアイドル芸人',
        '深夜のカリスマ',
        '全国を飛び回る営業芸人',
        '劇場の実力派',
        '放送作家に転身',
        '売れっ子が慕う先輩',
        '地元のスター',
        '漫才の先生',
        '売れないけど辞めない',
        '舞台とバイトの二刀流',
        '芸人YouTuberの裏方',
        '会社員、飲み会の伝説',
        '保育士になった',
        '家業を継ぐ',
        'トップ営業マン',
      ],
    },
    {
      label: '解散したあとの結末',
      titles: ['ピン芸人として再出発', '新コンビ結成', '元相方がテレビに', '居酒屋での再会', '芸人ラジオの名物作家'],
    },
  ];
  var ALL = GROUPS.reduce(function (all, g) {
    return all.concat(g.titles);
  }, []);

  var memory = null; // 保存できなかったときの控え

  function isBest(b) {
    return !!b && typeof b === 'object' && typeof b.name === 'string' && typeof b.label === 'string' && typeof b.level === 'number' && typeof b.titles === 'number';
  }

  // 壊れた記録や、ゲームからなくなった結末を取り除く
  function normalize(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var found = Array.isArray(r.found) ? r.found : [];
    return {
      runs: Number.isInteger(r.runs) && r.runs > 0 ? r.runs : 0,
      found: found.filter(function (t, i) {
        return ALL.indexOf(t) >= 0 && found.indexOf(t) === i;
      }),
      best: isBest(r.best) ? r.best : null,
    };
  }

  function read() {
    if (memory) return normalize(memory);
    try {
      return normalize(JSON.parse(window.localStorage.getItem(KEY)));
    } catch (_) {
      return normalize(null);
    }
  }

  function write(record) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(record));
      memory = null;
    } catch (_) {
      memory = record;
    }
  }

  // 優勝の回数 → 勝ち進んだ回戦 → 決勝の順位 の順に比べる
  function beats(a, b) {
    if (a.titles !== b.titles) return a.titles > b.titles;
    if (a.level !== b.level) return a.level > b.level;
    return a.place != null && b.place != null && a.place < b.place;
  }

  /** 1 周の結果を足す */
  function add(run) {
    var before = read();
    var mine = { name: run.name, level: run.level, titles: run.titles, place: run.place, label: run.label };
    var isNew = before.found.indexOf(run.ending) < 0;
    var improved = !before.best || beats(mine, before.best);
    var record = {
      runs: before.runs + 1,
      found: isNew ? before.found.concat(run.ending) : before.found,
      best: improved ? mine : before.best,
    };
    write(record);
    return { record: record, isNew: isNew, isBest: improved && !!before.best };
  }

  window.geininRecord = { GROUPS: GROUPS, TOTAL: ALL.length, read: read, add: add };
})();
