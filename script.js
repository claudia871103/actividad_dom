// ---------- Estado ----------
// Se usa try/catch porque en algunos navegadores o vistas previas
// el acceso a localStorage puede estar bloqueado (por seguridad).
// Si falla, la app sigue funcionando igual, solo que no recuerda
// las tareas al recargar la página.
let tasks = [];
try {
  tasks = JSON.parse(localStorage.getItem('tasks')) || [];
} catch (err) {
  console.warn('No se pudo acceder a localStorage, se usará memoria temporal.', err);
  tasks = [];
}
let currentFilter = 'all';

// ---------- Elementos del DOM ----------
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const filterBtns = document.querySelectorAll('.filter-btn');

// ---------- Utilidades ----------
function saveTasks(){
  try {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  } catch (err) {
    console.warn('No se pudo guardar en localStorage.', err);
  }
}

function generateId(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------- Renderizado ----------
function render(){
  list.innerHTML = '';

  let filtered = tasks;
  if(currentFilter === 'pending') filtered = tasks.filter(t => !t.done);
  if(currentFilter === 'done') filtered = tasks.filter(t => t.done);

  if(filtered.length === 0){
    const emptyMsg = tasks.length === 0
      ? 'No tienes tareas todavía. ¡Agrega la primera!'
      : 'No hay tareas en este filtro.';
    list.innerHTML = `<li class="empty-state">${emptyMsg}</li>`;
  } else {
    filtered.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task' + (task.done ? ' done' : '');
      li.dataset.id = task.id;

      li.innerHTML = `
        <button class="checkbox" title="Marcar como completada">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fffefb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 12l5 5L20 6"/>
          </svg>
        </button>
        <span class="task-text">${escapeHtml(task.text)}</span>
        <button class="icon-btn edit" title="Editar">✏️</button>
        <button class="icon-btn delete" title="Eliminar">🗑️</button>
      `;
      list.appendChild(li);
    });
  }

  const pendientes = tasks.filter(t => !t.done).length;
  taskCount.textContent = `${pendientes} pendiente${pendientes !== 1 ? 's' : ''} · ${tasks.length} en total`;
}

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---------- Crear tarea ----------
form.addEventListener('submit', function(e){
  e.preventDefault();
  const text = input.value.trim();
  if(text === '') return;

  tasks.push({ id: generateId(), text: text, done: false });
  input.value = '';
  saveTasks();
  render();
});

// ---------- Delegación de eventos: tachar / editar / eliminar ----------
list.addEventListener('click', function(e){
  const li = e.target.closest('.task');
  if(!li) return;
  const id = li.dataset.id;
  const task = tasks.find(t => t.id === id);
  if(!task) return;

  // Tachar tarea (marcar como completada)
  if(e.target.closest('.checkbox')){
    task.done = !task.done;
    saveTasks();
    render();
    return;
  }

  // Eliminar tarea
  if(e.target.closest('.delete')){
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
    return;
  }

  // Editar tarea
  if(e.target.closest('.edit')){
    startEdit(li, task);
    return;
  }
});

function startEdit(li, task){
  const span = li.querySelector('.task-text');
  const currentText = task.text;

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.value = currentText;
  editInput.className = 'task-edit-input';

  span.replaceWith(editInput);
  editInput.focus();
  editInput.setSelectionRange(currentText.length, currentText.length);

  function finishEdit(save){
    const newValue = editInput.value.trim();
    if(save && newValue !== ''){
      task.text = newValue;
      saveTasks();
    }
    render();
  }

  editInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter') finishEdit(true);
    if(e.key === 'Escape') finishEdit(false);
  });

  editInput.addEventListener('blur', function(){
    finishEdit(true);
  });
}

// ---------- Filtros ----------
filterBtns.forEach(btn => {
  btn.addEventListener('click', function(){
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

// ---------- Inicio ----------
render();
