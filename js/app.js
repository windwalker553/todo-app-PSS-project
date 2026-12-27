// Общие элементы
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const menuToggle = document.getElementById('menu-toggle');
const sidebar = document.querySelector('.sidebar');

// Профиль пользователя
let profile = JSON.parse(localStorage.getItem('profile')) || {
  name: 'User-0',
  email: 'example@gmail.com',
  avatar: 'assets/avatar.png'
};

function applyProfile() {
  const nameEl = document.getElementById('user-name');
  const emailEl = document.getElementById('user-email');
  const avatarEl = document.getElementById('user-avatar');

  if (nameEl) nameEl.textContent = profile.name;
  if (emailEl) emailEl.textContent = profile.email;
  if (avatarEl && profile.avatar) {
    avatarEl.src = profile.avatar;
    avatarEl.style.visibility = 'visible';
  }
}
applyProfile();

// Сайдбар и тема
if (menuToggle && sidebar) {
  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });
}

if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark-theme');
  if (themeIcon) themeIcon.src = 'assets/icons/sun.svg';
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    if (themeIcon) themeIcon.src = isDark ? 'assets/icons/sun.svg' : 'assets/icons/moon.svg';
  });
}

// Хранилище задач
let tasks = JSON.parse(localStorage.getItem('tasks')) || [
  { id: 1, text: 'Learn React', completed: false },
  { id: 2, text: 'Prototyping To-Do List', completed: true },
  { id: 3, text: 'Push to Github', completed: false }
];

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Главная страница (index.html)
const taskList = document.getElementById('task-list');
if (taskList) {
  const addForm = document.getElementById('add-form');
  const taskInput = document.getElementById('task-input');
  const tasksCounter = document.getElementById('tasks-counter');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const editModal = document.getElementById('edit-modal');
  const editForm = document.getElementById('edit-form');
  const editInput = document.getElementById('edit-input');
  const cancelEditBtn = document.getElementById('cancel-edit');

  let currentFilter = 'all';
  let editingTaskId = null;

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderTasks() {
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
      if (currentFilter === 'active') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });

    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      li.dataset.id = task.id;

      li.innerHTML = `
        <div class="task-left">
          <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
          <span class="task-text">${escapeHTML(task.text)}</span>
        </div>
        <div class="task-actions">
          <button class="action-btn edit-btn" aria-label="Редактировать">
            <img src="assets/icons/edit.svg" alt="Редактировать" class="icon">
          </button>
          <button class="action-btn delete-btn" aria-label="Удалить">
            <img src="assets/icons/trash.svg" alt="Удалить" class="icon">
          </button>
        </div>
      `;
      taskList.appendChild(li);
    });

    const activeCount = tasks.filter(task => !task.completed).length;
    tasksCounter.textContent = `${activeCount} ${activeCount === 1 ? 'task' : 'tasks'} left`;
  }

  // Добавление задачи
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    tasks.push({ id: Date.now(), text, completed: false });
    taskInput.value = '';
    saveTasks();
    renderTasks();
  });

  // Действия с задачей
  taskList.addEventListener('click', (e) => {
    const item = e.target.closest('.task-item');
    if (!item) return;
    const id = Number(item.dataset.id);

    if (e.target.classList.contains('task-checkbox')) {
      tasks = tasks.map(task => task.id === id ? { ...task, completed: e.target.checked } : task);
      saveTasks();
      renderTasks();
    }

    if (e.target.closest('.delete-btn')) {
      tasks = tasks.filter(task => task.id !== id);
      saveTasks();
      renderTasks();
    }

    if (e.target.closest('.edit-btn')) {
      const currentTask = tasks.find(task => task.id === id);
      editingTaskId = id;
      editInput.value = currentTask.text;
      editModal.classList.add('open');
      editInput.focus();
    }
  });

  // Модальное окно редактирования
  function closeEditModal() {
    editModal.classList.remove('open');
    editingTaskId = null;
  }

  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newText = editInput.value.trim();
    if (newText && editingTaskId !== null) {
      tasks = tasks.map(task => task.id === editingTaskId ? { ...task, text: newText } : task);
      saveTasks();
      renderTasks();
    }
    closeEditModal();
  });

  cancelEditBtn.addEventListener('click', closeEditModal);
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
  });

  // Фильтры задач
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  renderTasks();
}

// Страница настроек (settings.html)
const profileForm = document.getElementById('profile-form');
if (profileForm) {
  const inputName = document.getElementById('input-name');
  const inputEmail = document.getElementById('input-email');
  const inputAvatar = document.getElementById('input-avatar');
  const exportBtn = document.getElementById('export-btn');
  const importInput = document.getElementById('import-input');
  const clearBtn = document.getElementById('clear-btn');

  inputName.value = profile.name;
  inputEmail.value = profile.email;

  // Изменение профиля
  inputAvatar.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      profile.avatar = reader.result;
      applyProfile();
    };
    reader.readAsDataURL(file);
  });

  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    profile.name = inputName.value.trim() || 'User-0';
    profile.email = inputEmail.value.trim() || 'example@gmail.com';
    localStorage.setItem('profile', JSON.stringify(profile));
    applyProfile();
  });

  // JSON и очистка
  exportBtn.addEventListener('click', () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  importInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (Array.isArray(imported)) {
          tasks = imported;
          saveTasks();
          window.location.href = 'index.html';
        }
      } catch {
        alert('Неверный формат JSON-файла');
      }
    };
    reader.readAsText(file);
  });

  clearBtn.addEventListener('click', () => {
    tasks = [];
    saveTasks();
    window.location.href = 'index.html';
  });
}
