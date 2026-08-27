// =====================================
// KAEDE OS
// JavaScript
// =====================================

let clockTimer = null;


// =====================================
// 現在時刻を取得
// =====================================

function getCurrentTime() {

  const now = new Date();

  const hours =
    String(now.getHours()).padStart(2, "0");

  const minutes =
    String(now.getMinutes()).padStart(2, "0");

  const seconds =
    String(now.getSeconds()).padStart(2, "0");

  return `${hours}:${minutes}:${seconds}`;
}


// =====================================
// 今日の日付
// =====================================

function getCurrentDate() {

  const now = new Date();

  const week = [
    "日",
    "月",
    "火",
    "水",
    "木",
    "金",
    "土"
  ];

  return (
    now.getFullYear() +
    "年" +
    (now.getMonth() + 1) +
    "月" +
    now.getDate() +
    "日（" +
    week[now.getDay()] +
    "）"
  );
}


// =====================================
// ロック画面の時計
// =====================================

function updateLockScreen() {

  const clock =
    document.getElementById("lockClock");

  const date =
    document.getElementById("lockDate");

  if (clock) {

    clock.textContent =
      getCurrentTime();

  }

  if (date) {

    date.textContent =
      getCurrentDate();

  }
}


// =====================================
// ホーム画面の時計
// =====================================

function updateHomeScreen() {

  const clock =
    document.getElementById("homeClock");

  const date =
    document.getElementById("homeDate");

  if (clock) {

    clock.textContent =
      getCurrentTime();

  }

  if (date) {

    date.textContent =
      getCurrentDate();

  }
}


// =====================================
// 時計を開始
// =====================================

function startClock() {

  updateLockScreen();

  if (clockTimer) {

    clearInterval(clockTimer);

  }

  clockTimer =
    setInterval(function () {

      updateLockScreen();
      updateHomeScreen();

    }, 1000);

}


// =====================================
// ホーム画面を表示
// =====================================

function showHomeScreen() {

  document.getElementById("app").innerHTML = `

    <section id="homeScreen">

      <div class="homeHeader">

        <div class="homeTitle">
          KAEDE OS
        </div>

        <div id="homeClock">
          00:00:00
        </div>

        <div id="homeDate"
             class="homeDate">
          0000年00月00日
        </div>

      </div>


      <!-- 天気 -->

      <div class="weatherCard">

        <div class="weatherIcon">
          ☀️
        </div>

        <div class="weatherTemperature">
          26℃
        </div>

        <div class="weatherText">
          晴れ
        </div>

      </div>


      <!-- 今日の予定 -->

      <div class="scheduleCard">

        <div class="scheduleTitle">
          📅 今日の予定
        </div>

        <div class="scheduleItem">

          <div class="scheduleTime">
            09:00
          </div>

          <div>
            合唱
          </div>

        </div>

        <div class="scheduleItem">

          <div class="scheduleTime">
            13:00
          </div>

          <div>
            宿題
          </div>

        </div>

        <div class="scheduleItem">

          <div class="scheduleTime">
            18:00
          </div>

          <div>
            かっぱまつり
          </div>

        </div>

      </div>


      <!-- アプリ -->

      <div class="apps">


        <!-- LINE -->

        <button
          class="appButton"
          onclick="openLINE()">

          <div class="appIcon lineIcon">
            LINE
          </div>

          <div>
            LINE
          </div>

        </button>


        <!-- 時計 -->

        <button
          class="appButton"
          onclick="openClock()">

          <div class="appIcon clockIcon">
            🕐
          </div>

          <div>
            時計
          </div>

        </button>


        <!-- 地図 -->

        <button
          class="appButton"
          onclick="openMaps()">

          <div class="appIcon mapIcon">
            📍
          </div>

          <div>
            地図
          </div>

        </button>


        <!-- 音楽 -->

        <button
          class="appButton"
          onclick="openMusic()">

          <div class="appIcon musicIcon">
            🎵
          </div>

          <div>
            音楽
          </div>

        </button>


        <!-- メモ -->

        <button
          class="appButton"
          onclick="openNotes()">

          <div class="appIcon notesIcon">
            📝
          </div>

          <div>
            メモ
          </div>

        </button>


        <!-- 設定 -->

        <button
          class="appButton"
          onclick="openSettings()">

          <div class="appIcon settingsIcon">
            ⚙️
          </div>

          <div>
            設定
          </div>

        </button>


      </div>

    </section>

  `;


  updateHomeScreen();

}


// =====================================
// LINE
// =====================================

function openLINE() {

  window.location.href =
    "https://line.me/R/";

}


// =====================================
// 時計
// =====================================

function openClock() {

  alert(
    "KAEDE OS 時計\n\n" +
    "現在時刻\n" +
    getCurrentTime()
  );

}


// =====================================
// 地図
// =====================================

function openMaps() {

  window.location.href =
    "http://maps.apple.com/";

}


// =====================================
// 音楽
// =====================================

function openMusic() {

  window.location.href =
    "music://";

}


// =====================================
// メモ
// =====================================

function openNotes() {

  alert(
    "KAEDE OS メモ\n\n" +
    "メモ機能は次の段階で追加します。"
  );

}


// =====================================
// 設定
// =====================================

function openSettings() {

  alert(
    "KAEDE OS 設定\n\n" +
    "設定画面は次の段階で追加します。"
  );

}


// =====================================
// スワイプ処理
// =====================================

let touchStartY = 0;

document.addEventListener(
  "touchstart",
  function(event) {

    if (
      document.getElementById(
        "lockScreen"
      )
    ) {

      touchStartY =
        event.touches[0].clientY;

    }

  },
  { passive: true }
);


document.addEventListener(
  "touchend",
  function(event) {

    if (
      !document.getElementById(
        "lockScreen"
      )
    ) {

      return;

    }

    const touchEndY =
      event.changedTouches[0].clientY;

    const distance =
      touchStartY - touchEndY;


    if (distance > 60) {

      showHomeScreen();

    }

  },
  { passive: true }
);


// =====================================
// 開始
// =====================================

startClock();
