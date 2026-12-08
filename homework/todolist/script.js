(function () {
  'use strict';
  // модель 
  var tasks = [
    { id: 1, text: 'Задача 1', high: true, done: false },
    { id: 2, text: 'Задача 2', high: true, done: true },
    { id: 4, text: 'Задача 4', high: false, done: false },
    { id: 8, text: 'Задача 8', high: false, done: true },
    { id: 9, text: 'Задача 9', high: false, done: true },
    { id: 10, text: 'Задача 10', high: true, done: false }
  ];
  var nextId = 11;
  var editingId = null; // null — создание новой задачи

  // ссылки на DOM 
  var listEl = document.getElementById('list');
  var cardEl = document.getElementById('card');
  var textEl = document.getElementById('taskText');
  var prioEl = document.getElementById('taskPrio');
  var errEl = document.getElementById('err');

  function findTask(id) {
    return tasks.filter(function (t) { return t.id === id; })[0];
  }

  // создание элемента с атрибутами и потомками
  function el(tag, props, children) {
    var node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'text') node.textContent = props[k];
      else if (k === 'class') node.className = props[k];
      else node.setAttribute(k, props[k]);
    });
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }

  // отрисовка списка
  function createRow(t) {
    var cb = el('input', { type: 'checkbox', class: 'cb', 'aria-label': 'Выполнена', 'data-action': 'toggle' });
    cb.checked = t.done;
    var prio = el('span', { class: 'prio' + (t.high ? ' on' : '') });
    var name = el('span', { class: 'name', text: t.text });
    var edit = el('button', { class: 'icon-btn edit', type: 'button', 'data-action': 'edit', title: 'Редактировать', 'aria-label': 'Редактировать' });
    var del = el('button', { class: 'icon-btn delete', type: 'button', 'data-action': 'delete', title: 'Удалить', 'aria-label': 'Удалить' });
    return el('li', {
      class: 'task' + (t.done ? ' done' : '') + (t.id === editingId ? ' editing' : ''),
      'data-id': t.id
    }, [cb, prio, name, edit, del]);
  }

  function render() {
    var frag = document.createDocumentFragment();
    tasks.forEach(function (t) { frag.appendChild(createRow(t)); });
    listEl.replaceChildren(frag);
    if (!tasks.length) listEl.appendChild(el('li', { class: 'empty', text: 'Задач пока нет. Нажмите «Добавить».' }));
  }

  // карточка 
  function openCard(id) {
    editingId = id;
    var t = id === null ? null : findTask(id);
    textEl.value = t ? t.text : '';
    prioEl.checked = t ? t.high : false;
    errEl.textContent = '';
    cardEl.hidden = false;
    render();
    textEl.focus();
  }
  function closeCard() {
    cardEl.hidden = true;
    editingId = null;
    render();
  }
  function save() {
    var value = textEl.value.trim();
    if (!value) { errEl.textContent = 'Введите описание задачи'; textEl.focus(); return; }
    if (editingId === null) {
      tasks.push({ id: nextId++, text: value, high: prioEl.checked, done: false });
    } else {
      var t = findTask(editingId);
      t.text = value;
      t.high = prioEl.checked;
    }
    closeCard();
  }

  // обработчики 
  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    var li = e.target.closest('li.task');
    if (!btn || !li) return;
    var id = Number(li.dataset.id);
    var action = btn.dataset.action;
    if (action === 'edit') openCard(id);
    if (action === 'delete') {
      tasks = tasks.filter(function (t) { return t.id !== id; });
      if (editingId === id) { cardEl.hidden = true; editingId = null; }
      render();
    }
  });
  listEl.addEventListener('change', function (e) {
    if (e.target.dataset.action !== 'toggle') return;
    var id = Number(e.target.closest('li.task').dataset.id);
    findTask(id).done = e.target.checked;
    render();
  });
  document.getElementById('addBtn').addEventListener('click', function () { openCard(null); });
  document.getElementById('saveBtn').addEventListener('click', save);
  document.getElementById('cancelBtn').addEventListener('click', closeCard);
  textEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') closeCard();
  });
  textEl.addEventListener('input', function () { errEl.textContent = ''; });

  render();
})();
