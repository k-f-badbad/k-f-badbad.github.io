/*
 * ゲームの遊ばれ方を数える（全ゲームで共用。ADR 0061・0065）。ビルドせずにそのまま配信する。
 * 送るのはイベント名だけ。回数はページを開いている間だけ覚え、端末には残さない。
 * fu-koro.com 以外で開いたときは、計測タグの data-domains が送信を止める。
 */
(function () {
  var MILESTONES = [1, 2, 10, 50];
  var plays = 0;

  function send(name) {
    try {
      if (window.umami) window.umami.track(name);
    } catch (e) {
      // 計測が失敗してもゲームは止めない
    }
  }

  window.gameStats = {
    /** 1 回遊んだ（スロットは 1 年、ウマ読みは 1 レース、猫が膝にいるので動けませんは結果が出るまで） */
    played: function () {
      plays += 1;
      if (MILESTONES.indexOf(plays) >= 0) send('game-play-' + plays);
    },
    /** 結果を共有できた、またはコピーできた */
    shared: function () {
      send('game-share');
    }
  };
})();
