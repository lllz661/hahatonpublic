// Добавление сообщения в чат
function addMessage(text, sender) {
  const chat = document.getElementById("chat");
  const msg = document.createElement("div");
  msg.classList.add("chat-message", sender);

  // 📝 Конвертируем Markdown → HTML
  // marked.parse автоматически превращает Markdown в HTML
  msg.innerHTML = marked.parse(text);

  chat.appendChild(msg);
  chat.scrollTop = chat.scrollHeight;

  // 🔹 Обновляем формулы MathJax только для нового сообщения
  if (window.MathJax && MathJax.typesetPromise) {
    MathJax.typesetPromise([msg]).catch(err => console.log("MathJax error:", err));
  }
}

// Отправка сообщений
function sendMessage() {
  const input = document.getElementById("userInput");
  const text = input.value.trim();
  if (!text) return;

  // Добавляем сообщение пользователя
  addMessage(text, "user");
  input.value = "";

  // Отправляем запрос на сервер
  fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: text })
  })
  .then(res => res.json())
  .then(data => {
    // Форматируем ответ ИИ в Markdown с правильными формулами MathJax
    const formattedText = formatAIResponse(data.text);
    addMessage(formattedText, "ai");
  })
  .catch(err => {
    addMessage("⚠️ Ошибка: " + err, "ai");
  });
}

// 🔹 Поддержка Enter для отправки
document.getElementById("userInput").addEventListener("keydown", function(e) {
  if (e.key === "Enter") sendMessage();
});

// Функция для автоматической конвертации формул ИИ в правильный Markdown
function formatAIResponse(text) {
  // Преобразуем квадратные скобки [ ... ] в display-формулы MathJax
  text = text.replace(/\[([^\]]+)\]/g, "\\[$1\\]");

  // Преобразуем круглые скобки ( ... ) в inline-формулы MathJax
  text = text.replace(/\(([^\)]+)\)/g, "\\($1\\)");

  return text;
}
