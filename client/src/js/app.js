import '../css/style.css';
import { timer, of } from 'rxjs';
import { exhaustMap, catchError, map } from 'rxjs/operators';
import { ajax } from 'rxjs/ajax';

const API_URL = 'https://hw-netology-javascript-rxjs.onrender.com/messages/unread';

const tbody = document.getElementById('messages-body');

// Храним сообщения по id — чтобы клик по строке мог восстановить полное сообщение
const messagesById = new Map();
// Уже отрисованные id, чтобы не дублировать строки при повторных опросах
const renderedIds = new Set();

// ---------- Форматирование ----------

function formatSubject(subject) {
  return subject.length > 15 ? `${subject.slice(0, 15)}…` : subject;
}

function formatDate(timestamp) {
  const d = new Date(timestamp * 1000);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${hours}:${minutes} ${day}.${month}.${year}`;
}

// ---------- Модалка «Функционал не реализован» ----------

function createNotImplementedModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="modal modal--small" role="alertdialog" aria-modal="true">
      <button type="button" class="modal__close" aria-label="Закрыть">×</button>
      <h3 class="modal__title">Функционал не реализован</h3>
      <p class="modal__text">
        Отправка ответов на данном этапе недоступна. Приносим извинения за неудобства.
      </p>
    </div>
  `;
  document.body.appendChild(overlay);

  const closeBtn = overlay.querySelector('.modal__close');

  const close = () => {
    overlay.hidden = true;
  };

  const open = () => {
    overlay.hidden = false;
    closeBtn.focus();
  };

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) close();
  });

  return { open, close };
}

// ---------- Модалка сообщения ----------

function createMessageModal({ onSend }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <button type="button" class="modal__close" aria-label="Закрыть">×</button>

      <div class="modal__header">
        <div class="modal__from" data-from></div>
        <div class="modal__date" data-date></div>
      </div>

      <div class="modal__body" data-body></div>

      <div class="modal__reply" data-reply hidden>
        <textarea
          class="modal__reply-input"
          data-reply-input
          rows="3"
          placeholder="Введите ответ..."
        ></textarea>
        <button type="button" class="btn btn--primary" data-send>Отправить</button>
      </div>

      <div class="modal__actions">
        <button type="button" class="btn btn--secondary" data-reply-btn>Ответить</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const closeBtn = overlay.querySelector('.modal__close');
  const fromEl = overlay.querySelector('[data-from]');
  const dateEl = overlay.querySelector('[data-date]');
  const bodyEl = overlay.querySelector('[data-body]');
  const replyBlock = overlay.querySelector('[data-reply]');
  const replyBtn = overlay.querySelector('[data-reply-btn]');
  const replyInput = overlay.querySelector('[data-reply-input]');
  const sendBtn = overlay.querySelector('[data-send]');

  let currentMessageId = null;

  function resetReplyState() {
    replyBlock.hidden = true;
    replyInput.value = '';
    replyBtn.hidden = false;
  }

  const close = () => {
    overlay.hidden = true;
    resetReplyState();
    currentMessageId = null;
  };

  const open = (message) => {
    currentMessageId = message.id;
    fromEl.textContent = message.from;
    dateEl.textContent = formatDate(message.received);
    bodyEl.textContent = message.body;
    resetReplyState();
    overlay.hidden = false;
    closeBtn.focus();
  };

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) close();
  });

  replyBtn.addEventListener('click', () => {
    replyBlock.hidden = false;
    replyBtn.hidden = true;
    replyInput.focus();
  });

  sendBtn.addEventListener('click', () => {
    if (!currentMessageId) return;
    onSend(currentMessageId);
    close();
  });

  return { open, close };
}

// ---------- Инициализация модалок ----------

const notImplementedModal = createNotImplementedModal();
const messageModal = createMessageModal({
  onSend: () => notImplementedModal.open(),
});

// ---------- Рендер строк ----------

function addMessages(messages) {
  messages.forEach((msg) => {
    if (renderedIds.has(msg.id)) return;
    renderedIds.add(msg.id);
    messagesById.set(msg.id, msg);

    const tr = document.createElement('tr');
    tr.className = 'message-row';
    tr.innerHTML = `
      <td>${msg.from}</td>
      <td>${formatSubject(msg.subject)}</td>
      <td>${formatDate(msg.received)}</td>
    `;
    tr.addEventListener('click', () => {
      const full = messagesById.get(msg.id);
      if (full) messageModal.open(full);
    });

    tbody.prepend(tr);
  });
}

// ---------- Основной поток опроса ----------

// timer(0, 5000) — первый запрос сразу (0 мс), далее каждые 5000 мс
timer(0, 5000)
  .pipe(
    // exhaustMap игнорирует новые тики таймера, пока не завершится текущий запрос.
    // Это защищает от обрыва долгих запросов (например, при "холодном старте" Render).
    exhaustMap(() =>
      ajax.getJSON(API_URL).pipe(
        map((response) => response.messages || []),
        catchError(() => of([])) // ошибка сервера = нет новых сообщений
      )
    )
  )
  .subscribe((messages) => {
    if (messages.length > 0) addMessages(messages);
  });