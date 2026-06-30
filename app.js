const STORAGE_KEY = 'weekly-task-tracker-data';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.warn('Unable to load tasks:', error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTask(day, text) {
  return {
    id: crypto.randomUUID(),
    day,
    text,
    completed: false,
  };
}

function render() {
  const weekGrid = document.getElementById('week-grid');
  const template = document.getElementById('day-card-template');

  weekGrid.innerHTML = '';

  DAYS.forEach((day) => {
    const fragment = template.content.firstElementChild.cloneNode(true);
    fragment.querySelector('.day-name').textContent = day;

    const taskList = fragment.querySelector('.task-list');
    const dayTasks = tasks.filter((task) => task.day === day);
    fragment.querySelector('.day-count').textContent = `${dayTasks.length} task${dayTasks.length === 1 ? '' : 's'}`;

    const form = fragment.querySelector('.task-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = form.querySelector('.task-input');
      const value = input.value.trim();
      if (!value) return;

      tasks.push(createTask(day, value));
      saveTasks();
      render();
    });

    dayTasks.forEach((task) => {
      const item = document.createElement('li');
      item.className = `task-item${task.completed ? ' completed' : ''}`;
      item.innerHTML = `
        <input class="task-checkbox" type="checkbox" ${task.completed ? 'checked' : ''} />
        <span class="task-text">${escapeHtml(task.text)}</span>
      `;

      const checkbox = item.querySelector('.task-checkbox');
      checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        saveTasks();
        render();
      });

      taskList.appendChild(item);
    });

    weekGrid.appendChild(fragment);
  });
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function clearWeek() {
  if (!tasks.length) return;
  const confirmed = window.confirm('Clear all tasks for the week?');
  if (!confirmed) return;

  tasks = [];
  saveTasks();
  render();
}

document.getElementById('clear-week').addEventListener('click', clearWeek);
render();
