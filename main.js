const nameInput = document.getElementById("nameInput");
const msgInput = document.getElementById("msgInput");
const sendBtn = document.getElementById("sendBtn");
const chat = document.getElementById("chat");

// 自分の名前と投稿を保存
let me = localStorage.getItem("me") || "";
let posts = JSON.parse(localStorage.getItem("posts")) || [];

// NGワード一覧（自由に追加OK）
const NG_WORDS = ["ばか", "死ね", "うざい", "きもい"];

// 時間フォーマット
function formatTime(date) {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

// NGワードを「＊」に変換
function maskNGWords(text) {
  let result = text;
  NG_WORDS.forEach(word => {
    const re = new RegExp(word, "g");
    const mask = "＊".repeat(word.length);
    result = result.replace(re, mask);
  });
  return result;
}

// 表示処理
function render() {
  chat.innerHTML = "";
  posts.forEach((p, i) => {
    const side = (p.name === me) ? "right" : "left";
    const div = document.createElement("div");
    div.className = `bubble ${side}`;

    // 引用行（>で始まる）を色分け
    const formattedMsg = p.msg
      .split("\n")
      .map(line => {
        if (line.startsWith(">")) {
          return `<span class="quote">${line}</span>`;
        }
        return line;
      })
      .join("<br>");

    div.innerHTML = `
      <div class="name">${p.name}</div>
      <div class="msg">${formattedMsg}</div>
      <div class="time">${p.time}</div>
      <button class="quote-btn" data-index="${i}">引用</button>
      <button class="delete-btn" data-index="${i}">削除</button>
    `;
    chat.appendChild(div);
  });
}

// 送信
sendBtn.addEventListener("click", () => {
  const name = nameInput.value.trim();
  let msg = msgInput.value.trim();
  if (!name || !msg) return;

  // NGワードを＊に変換
  msg = maskNGWords(msg);

  me = name;
  localStorage.setItem("me", me);

  const now = new Date();
  posts.push({
    name,
    msg,
    time: formatTime(now)
  });

  localStorage.setItem("posts", JSON.stringify(posts));
  msgInput.value = "";
  render();
});

// 引用・削除
chat.addEventListener("click", (e) => {
  const i = e.target.dataset.index;

  if (e.target.classList.contains("delete-btn")) {
    posts.splice(i, 1);
    localStorage.setItem("posts", JSON.stringify(posts));
    render();
  }

  if (e.target.classList.contains("quote-btn")) {
    const p = posts[i];
    msgInput.value = `> ${p.name}：${p.msg}\n`;
    msgInput.focus();
  }
});

// 初期表示
render();
