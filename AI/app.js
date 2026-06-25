// src/app.js

const chatHistoryDiv = document.getElementById('chat-history');
const inputEl = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');

let messages = [
  { role: 'system', content: 'You are a helpful study assistant.' }
];

// Load saved history from localStorage (if exists)
function loadHistory() {
  const saved = localStorage.getItem('chat_history');
  if (saved) {
    try {
      const arr = JSON.parse(saved);
      // Restore messages and render
      messages = arr;
      arr.forEach(msg => renderMessage(msg));
    } catch (e) {
      console.error('Failed to parse history', e);
    }
  }
}

function saveHistory() {
  localStorage.setItem('chat_history', JSON.stringify(messages));
}

function renderMessage(msg) {
  const div = document.createElement('div');
  div.classList.add('message');
  div.classList.add(msg.role);
  div.textContent = msg.content;
  chatHistoryDiv.appendChild(div);
  chatHistoryDiv.scrollTop = chatHistoryDiv.scrollHeight;
}

async function sendMessage() {
  const userText = inputEl.value.trim();
  if (!userText) return;

  const userMsg = { role: 'user', content: userText };
  messages.push(userMsg);
  renderMessage(userMsg);
  inputEl.value = '';

  // Call backend
  try {
    const resp = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });
    const data = await resp.json();
    if (data.message) {
      const assistantMsg = { role: 'assistant', content: data.message.content };
      messages.push(assistantMsg);
      renderMessage(assistantMsg);

      // Save history
      saveHistory();
    }
  } catch (err) {
    console.error('Error sending message:', err);
    const errMsg = { role: 'assistant', content: 'Error: Could not get response.' };
    messages.push(errMsg);
    renderMessage(errMsg);
  }
}

sendBtn.addEventListener('click', sendMessage);
inputEl.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});

// load on start
loadHistory();
