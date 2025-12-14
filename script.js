const taskList = document.getElementById("task-list");
const addBtn = document.getElementById("add-btn");
const subjectInput = document.getElementById("subject");
const taskInput = document.getElementById("task");
const deadlineInput = document.getElementById("deadline");
const generateBtn = document.getElementById("generate-wallpaper");

// ローカル保存
function saveTasks() {
  const tasks = Array.from(taskList.children).map(div => {
    const subjEl = div.querySelector(".subject");
    const nameEl = div.querySelector(".taskName");
    const deadlineEl = div.querySelector(".deadline");
    const checkEl = div.querySelector(".task-check");
    return {
      subject: subjEl ? subjEl.textContent : "",
      task: nameEl ? nameEl.textContent : "",
      deadline: deadlineEl && deadlineEl.dataset ? (deadlineEl.dataset.date || "") : "",
      done: checkEl ? checkEl.checked : false
    };
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// script.js に追加する (例: saveTasks関数の後)
// 課題を画面に追加する
function createTask(subject, taskName, deadline, isDone = false) {
  const taskDiv = document.createElement("div");
  taskDiv.classList.add("task");

  const formattedDeadline = deadline.replace(/-/g, "/"); // 日付の表示形式を "YYYY/MM/DD" に

  // 残り日数の計算 (壁紙生成処理と同じロジック)
  const today = new Date();
  today.setHours(0, 0, 0, 0); // 今日の日付の0時0分に設定
  const deadlineDate = new Date(deadline);
  deadlineDate.setHours(0, 0, 0, 0); 
  
  // 日付の差をミリ秒で計算し、日数に変換
  const diffTime = deadlineDate.getTime() - today.getTime();
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // 残り日数を表示するテキスト
  const daysLeftText = daysLeft >= 0 ? `(あと${daysLeft}日)` : `(期限切れ)`;

  taskDiv.innerHTML = `
    <label>
      <input type="checkbox" class="task-check" ${isDone ? "checked" : ""}>
      <span class="subject">${subject}</span>：
      <span class="taskName">${taskName}</span>
      <span class="deadline" data-date="${deadline}">（${formattedDeadline} ${daysLeftText}）</span>
    </label>
    <button class="delete-btn">削除</button>
  `;

  if (isDone) {
    taskDiv.classList.add("done");
  }

  taskList.appendChild(taskDiv);
}

// 既存と追加された要素両方に対応するためイベント委譲を使う
taskList.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-btn")) {
    const taskEl = e.target.closest(".task");
    if (taskEl) {
      taskEl.remove();
      saveTasks();
    }
  }
});

taskList.addEventListener("change", (e) => {
  if (e.target.classList.contains("task-check")) {
    saveTasks();
  }
});

// 読み込み
function loadTasks() {
  const data = JSON.parse(localStorage.getItem("tasks") || "[]");
  if (data.length === 0) {
    console.warn("No tasks found in local storage.");
  }
  data.forEach(t => createTask(t.subject, t.task, t.deadline, t.done));
}

// 課題作成
function createTask(subject, task, deadline, done = false) {
  const div = document.createElement("div");
  div.classList.add("task");
  div.innerHTML = `
    <label>
      <input type="checkbox" class="task-check" ${done ? "checked" : ""}>
      <span class="subject">${subject}</span>：
      <span class="taskName">${task}</span>
      <span class="deadline" data-date="${deadline}">（${deadline}）</span>
    </label>
    <button class="delete-btn">×</button>
  `;
  div.querySelector(".delete-btn").addEventListener("click", () => {
    div.remove();
    saveTasks();
  });
  div.querySelector(".task-check").addEventListener("change", saveTasks);
  taskList.appendChild(div);
  saveTasks();

  div.querySelector(".delete-btn").addEventListener("click", () => {
    if (confirm("このタスクを削除しますか？")) { // ここを追加
        div.remove();
        saveTasks();
    }
});
}

// 追加
addBtn.addEventListener("click", () => {
  if (!subjectInput.value || !taskInput.value || !deadlineInput.value) return;
  createTask(subjectInput.value, taskInput.value, deadlineInput.value);
  subjectInput.value = "";
  taskInput.value = "";
  deadlineInput.value = "";
});

// 壁紙生成
generateBtn.addEventListener("click", () => {
  const tasks = JSON.parse(localStorage.getItem("tasks") || "[]");

  // 今日から近い順にソート
  const sorted = tasks
    .filter(t => !t.done)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 4);

  const overlay = document.getElementById("overlay");
  overlay.innerHTML = sorted.length
    ? sorted.map(t => {
        const daysLeft = Math.ceil(
          (new Date(t.deadline) - new Date()) / (1000 * 60 * 60 * 24)
        );
        return `${t.subject}：${t.task}（あと${daysLeft}日）`;
      }).join("<br><br>")
    : "現在の課題はありません";

  const preview = document.getElementById("wallpaper-preview");
  preview.style.display = "block";

  html2canvas(preview, { useCORS: true, backgroundColor: null }).then(canvas => {
    const link = document.createElement("a");
    link.download = "wallpaper.png";
    link.href = canvas.toDataURL();
    link.click();
    preview.style.display = "none";

    html2canvas(preview, { useCORS: true, backgroundColor: null })
  .then(canvas => {
    // ...既存のコード...
  })})

  // script.js (壁紙生成部分の修正)
// 壁紙生成
generateBtn.addEventListener("click", () => {
  const tasks = JSON.parse(localStorage.getItem("tasks") || "[]");

  // 今日から近い順にソート (未完了のみ)
  const sorted = tasks
    .filter(t => !t.done)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 4);

  const overlay = document.getElementById("overlay");
  overlay.innerHTML = sorted.length
    ? sorted.map(t => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); 
        const deadlineDate = new Date(t.deadline);
        deadlineDate.setHours(0, 0, 0, 0); 
        
        const daysLeft = Math.ceil(
          (deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        const daysLeftText = daysLeft >= 0 ? `あと${daysLeft}日` : `期限切れ`;

        return `${t.subject}：${t.task}（${daysLeftText}）`;
      }).join("<br><br>")
    : "現在の課題はありません";

  const preview = document.getElementById("wallpaper-preview");
  preview.style.display = "block";

  // useCORS: true は、異なるドメインの画像（今回の場合 `bg.jpg`）を読み込むために重要
  html2canvas(preview, { useCORS: true, backgroundColor: null }).then(canvas => {
    const link = document.createElement("a");
    link.download = "task_wallpaper.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    
    // ★ 画像生成後にプレビューを非表示に戻す
    preview.style.display = "none";
  });
})});


// script.js の一番最後に追記
// 起動時にローカルストレージから課題を読み込み、表示する
// ローカルストレージから課題を読み込む
function loadTasks() {
  // ★★★ 課題リストのDOM要素を空にする処理を追加 ★★★
  // これにより、ページ再読み込み時の二重追加を防ぎます
  taskList.innerHTML = ""; 
  
  const tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
  
  tasks.forEach(t => {
    // 保存されている課題ごとに createTask 関数を呼び出し、画面に追加します。
    // createTaskは、課題のDOM要素を作成し、taskListに追加する関数です。
    createTask(t.subject, t.task, t.deadline, t.done);
  });
}

// ページ読み込み時に実行
loadTasks();
// script.js の最後に追加

const bgSelector = document.getElementById("bg-selector");
const wallpaperPreview = document.getElementById("wallpaper-preview");
const previewImage = wallpaperPreview.querySelector('img'); 

// ファイルが選択されたときのイベントリスナー
bgSelector.addEventListener('change', (event) => {
    const file = event.target.files[0];
    
    if (file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            // 選択された画像をプレビューの img 要素の src に設定
            previewImage.src = e.target.result;
            
            // html2canvas の CORS 対策のため、data URL 形式の場合は useCORS: true は不要
            // また、元の bg.jpg が不要になるため、imgタグの src を更新します
        };
        
        // ファイルを Data URL (base64) として読み込む
        reader.readAsDataURL(file);
    }
});