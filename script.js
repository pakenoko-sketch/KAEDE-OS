
// ======================================
// KAEDE OS
// JavaScript
// ======================================

const $ = id => document.getElementById(id);

const pad = n => String(n).padStart(2, "0");

const dateKey = d =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;


// ======================================
// 1. 時計
// ======================================

function clock() {
  const d = new Date();

  const time =
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

  $("lt").textContent = time;
  $("ht").textContent = time.slice(0, 5);

  $("ld").textContent = d.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long"
  });

  $("hd").textContent = d.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short"
  });

  renderToday();
}

clock();
setInterval(clock, 1000);


// ======================================
// 2. スワイプ操作
// ======================================

let swipeStartY = 0;

$("lock").addEventListener("touchstart", e => {
  swipeStartY = e.touches[0].clientY;
}, { passive: true });

$("lock").addEventListener("touchend", e => {
  const endY = e.changedTouches[0].clientY;

  if (swipeStartY - endY > 50) {
    start();
  }
}, { passive: true });


// ======================================
// 3. パスワード
// ======================================

let passSetup = !localStorage.getItem("KAEDE_OS_PASSCODE");

function start() {
  $("lock").style.display = "none";
  $("passScreen").style.display = "flex";

  $("passTitle").textContent =
    passSetup ? "パスワードを設定" : "パスワード";

  $("passDescription").textContent =
    passSetup
      ? "初回のみ、4〜8桁の数字を設定してください。"
      : "KAEDE OSを開くためのパスワードを入力してください。";

  $("passAction").textContent =
    passSetup ? "設定して開始" : "ロックを解除";

  $("passInput").value = "";
  $("passError").textContent = "";
}

function submitPasscode() {
  const value = $("passInput").value;

  if (!/^\d{4,8}$/.test(value)) {
    $("passError").textContent =
      "4〜8桁の数字を入力してください。";
    return;
  }

  if (passSetup) {
    localStorage.setItem("KAEDE_OS_PASSCODE", value);
    passSetup = false;
  } else {
    const saved =
      localStorage.getItem("KAEDE_OS_PASSCODE");

    if (value !== saved) {
      $("passError").textContent =
        "パスワードが違います。";

      $("passInput").value = "";
      return;
    }
  }

  $("passScreen").style.display = "none";
  $("home").style.display = "block";

  getWeather();
}

$("passInput").addEventListener("keydown", e => {
  if (e.key === "Enter") {
    submitPasscode();
  }
});


// ======================================
// 4. 画面切り替え
// ======================================

function openCal() {
  $("home").style.display = "none";
  $("cal").style.display = "block";

  render();
}

function closeCal() {
  $("cal").style.display = "none";
  $("home").style.display = "block";
}


// ======================================
// 5. カレンダーのデータ
// ======================================

let events = [];

try {
  events = JSON.parse(
    localStorage.getItem("KAEDE_OS_EVENTS") || "[]"
  );

  if (!Array.isArray(events)) {
    events = [];
  }
} catch (e) {
  events = [];
}

let view = new Date();
let selected = new Date();


// ======================================
// 6. 月の移動
// ======================================

function prevMonth() {
  view.setDate(1);
  view.setMonth(view.getMonth() - 1);

  render();
}

function nextMonth() {
  view.setDate(1);
  view.setMonth(view.getMonth() + 1);

  render();
}

function todayMonth() {
  view = new Date();
  selected = new Date();

  render();
}


// ======================================
// 7. カレンダー表示
// ======================================

function render() {
  const year = view.getFullYear();
  const month = view.getMonth();

  const firstDay =
    new Date(year, month, 1).getDay();

  const lastDate =
    new Date(year, month + 1, 0).getDate();

  const today = dateKey(new Date());

  $("mt").textContent =
    `${year}年${month + 1}月`;

  let html = "";

  for (let i = 0; i < firstDay; i++) {
    html += "<div></div>";
  }

  for (let day = 1; day <= lastDate; day++) {
    const key =
      `${year}-${pad(month + 1)}-${pad(day)}`;

    const hasEvent =
      events.some(e => e.date === key);

    let className = "day";

    if (key === today) {
      className += " today";
    }

    if (hasEvent) {
      className += " has";
    }

    html += `
      <button
        class="${className}"
        onclick="selectDate('${key}')"
      >
        ${day}
      </button>
    `;
  }

  $("days").innerHTML = html;

  selectDate(dateKey(selected));
}


// ======================================
// 8. 日付を選択
// ======================================

function selectDate(key) {
  selected = new Date(key + "T12:00:00");

  const list = events
    .filter(e => e.date === key)
    .sort((a, b) =>
      (a.time || "").localeCompare(b.time || "")
    );

  let html = `<b>${key} の予定</b>`;

  if (list.length === 0) {
    html += `
      <div class="empty">
        予定はありません
      </div>
    `;
  } else {
    list.forEach(e => {
      html += `
        <div class="event">
          <b>${escapeHTML(e.time || "終日")}</b>
          <span>${escapeHTML(e.title)}</span>
        </div>
      `;
    });
  }

  $("list").innerHTML = html;
}


// ======================================
// 9. 今日の予定
// ======================================

function renderToday() {
  const key = dateKey(new Date());

  const list = events
    .filter(e => e.date === key)
    .sort((a, b) =>
      (a.time || "").localeCompare(b.time || "")
    );

  if (list.length === 0) {
    $("today").innerHTML = `
      <div class="empty">
        今日の予定はありません
      </div>
    `;

    return;
  }

  $("today").innerHTML = list
    .slice(0, 4)
    .map(e => `
      <div class="event">
        <b>${escapeHTML(e.time || "終日")}</b>
        <span>${escapeHTML(e.title)}</span>
      </div>
    `)
    .join("");
}


// ======================================
// 10. 予定の追加
// ======================================

function addOpen() {
  $("date").value = dateKey(selected);
  $("time").value = "09:00";
  $("title").value = "";

  $("modal").style.display = "flex";
}

function addClose() {
  $("modal").style.display = "none";
}

function addEvent() {
  const title = $("title").value.trim();
  const date = $("date").value;
  const time = $("time").value;

  if (!title || !date) {
    alert("予定名と日付を入力してください。");
    return;
  }

  events.push({
    title: title,
    date: date,
    time: time
  });

  saveEvents();

  addClose();

  selected = new Date(date + "T12:00:00");
  view = new Date(selected);

  render();
  renderToday();
}

function saveEvents() {
  localStorage.setItem(
    "KAEDE_OS_EVENTS",
    JSON.stringify(events)
  );
}


// ======================================
// 11. HTML表示用の文字変換
// ======================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}


// ======================================
// 12. カレンダーファイルの読み込み
// ======================================

function importICS(event) {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    let text = String(reader.result);

    // 改行で分割されたICSデータを結合
    text = text.replace(/\r?\n[ \t]/g, "");

    const blocks = text.match(
      /BEGIN:VEVENT[\s\S]*?END:VEVENT/g
    ) || [];

    let imported = 0;

    blocks.forEach(block => {
      const titleMatch =
        block.match(/^SUMMARY(?:;[^:]*)?:(.*)$/m);

      const dateMatch =
        block.match(/^DTSTART(?:;[^:]*)?:(.*)$/m);

      if (!titleMatch || !dateMatch) return;

      const title = titleMatch[1]
        .replace(/\\n/g, " ")
        .replace(/\\,/g, ",")
        .replace(/\\;/g, ";")
        .replace(/\\\\/g, "\\");

      const rawDate = dateMatch[1].trim();

      const match = rawDate.match(
        /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/
      );

      if (!match) return;

      const date =
        `${match[1]}-${match[2]}-${match[3]}`;

      const time = match[4]
        ? `${match[4]}:${match[5]}`
        : "";

      events.push({
        title: title,
        date: date,
        time: time
      });

      imported++;
    });

    saveEvents();
    render();
    renderToday();

    alert(`${imported}件の予定を読み込みました。`);

    $("ics").value = "";
  };

  reader.readAsText(file);
}


// ======================================
// 13. 天気・位置情報
// ======================================

function getWeather() {
  if (!navigator.geolocation) {
    $("locationText").textContent =
      "位置情報に対応していません";

    $("weatherText").textContent =
      "天気を取得できません";

    return;
  }

  $("locationText").textContent =
    "位置情報を取得中…";

  navigator.geolocation.getCurrentPosition(
    async position => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      try {
        const url =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${latitude}` +
          `&longitude=${longitude}` +
          `&current=temperature_2m,weather_code` +
          `&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("天気の取得に失敗しました");
        }

        const data = await response.json();

        const temperature =
          data.current.temperature_2m;

        const code =
          data.current.weather_code;

        const weather = getWeatherInfo(code);

        $("locationText").textContent =
          "現在地";

        $("weatherText").textContent =
          `${weather.icon} ${weather.text} ${temperature}℃`;

      } catch (error) {
        $("weatherText").textContent =
          "天気を取得できません";
      }
    },

    error => {
      $("locationText").textContent =
        "位置情報の許可が必要です";

      $("weatherText").textContent =
        "天気を表示できません";
    },

    {
      enableHighAccuracy: false,
      maximumAge: 300000,
      timeout: 15000
    }
  );
}


// ======================================
// 14. 天気コードの変換
// ======================================

function getWeatherInfo(code) {
  if (code === 0) {
    return { icon: "☀️", text: "快晴" };
  }

  if ([1, 2].includes(code)) {
    return { icon: "🌤️", text: "晴れ" };
  }

  if (code === 3) {
    return { icon: "☁️", text: "くもり" };
  }

  if ([45, 48].includes(code)) {
    return { icon: "🌫️", text: "霧" };
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return { icon: "🌦️", text: "霧雨" };
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { icon: "🌧️", text: "雨" };
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { icon: "❄️", text: "雪" };
  }

  if ([95, 96, 99].includes(code)) {
    return { icon: "⛈️", text: "雷雨" };
  }

  return { icon: "🌤️", text: "天気" };
}


// ======================================
// 15. 最初の表示
// ======================================

$("home").style.display = "none";
$("cal").style.display = "none";
$("passScreen").style.display = "none";
$("lock").style.display = "flex";

renderToday();
