const STORAGE_KEY = "mini-task-list.tasks";

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const clearCompletedButton = document.querySelector("#clear-completed");
const totalCount = document.querySelector("#total-count");
const completedCount = document.querySelector("#completed-count");
const remainingCount = document.querySelector("#remaining-count");

let tasks = loadTasks();
let editingTaskId = null;

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTaskId() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function renderTasks() {
  taskList.replaceChildren();

  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task${task.completed ? " completed" : ""}`;
    item.dataset.id = task.id;

    const toggle = document.createElement("input");
    toggle.className = "task-toggle";
    toggle.type = "checkbox";
    toggle.checked = task.completed;
    toggle.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "active" : "complete"}`);

    if (editingTaskId === task.id) {
      const editInput = document.createElement("input");
      editInput.className = "task-edit-input";
      editInput.type = "text";
      editInput.value = task.text;
      editInput.maxLength = 200;
      editInput.setAttribute("aria-label", `Edit ${task.text}`);

      const saveButton = document.createElement("button");
      saveButton.className = "save-task";
      saveButton.type = "button";
      saveButton.textContent = "Save";
      saveButton.setAttribute("aria-label", `Save ${task.text}`);

      const cancelButton = document.createElement("button");
      cancelButton.className = "cancel-task";
      cancelButton.type = "button";
      cancelButton.textContent = "Cancel";

      item.append(toggle, editInput, saveButton, cancelButton);
      queueMicrotask(() => {
        editInput.focus();
        editInput.setSelectionRange(editInput.value.length, editInput.value.length);
      });
    } else {
      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      const editButton = document.createElement("button");
      editButton.className = "edit-task";
      editButton.type = "button";
      editButton.textContent = "Edit";
      editButton.setAttribute("aria-label", `Edit ${task.text}`);

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-task";
      deleteButton.type = "button";
      deleteButton.textContent = "\u00d7";
      deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

      item.append(toggle, text, editButton, deleteButton);
    }

    taskList.append(item);
  });

  emptyState.hidden = tasks.length > 0;
  clearCompletedButton.disabled = !tasks.some((task) => task.completed);

  const completedTasks = tasks.filter((task) => task.completed).length;
  totalCount.textContent = tasks.length;
  completedCount.textContent = completedTasks;
  remainingCount.textContent = tasks.length - completedTasks;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: createTaskId(),
    text,
    completed: false
  });

  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});

taskList.addEventListener("change", (event) => {
  if (!event.target.classList.contains("task-toggle")) return;

  const item = event.target.closest(".task");
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;

  task.completed = event.target.checked;
  saveTasks();
  renderTasks();
});

taskList.addEventListener("click", (event) => {
  const editButton = event.target.closest(".edit-task");
  if (editButton) {
    const item = editButton.closest(".task");
    editingTaskId = item.dataset.id;
    renderTasks();
    return;
  }

  const cancelButton = event.target.closest(".cancel-task");
  if (cancelButton) {
    editingTaskId = null;
    renderTasks();
    return;
  }

  const saveButton = event.target.closest(".save-task");
  if (saveButton) {
    const item = saveButton.closest(".task");
    const editInput = item.querySelector(".task-edit-input");
    const text = editInput.value.trim();
    if (!text) {
      editInput.focus();
      return;
    }

    const task = tasks.find((entry) => entry.id === item.dataset.id);
    if (task) {
      task.text = text;
      saveTasks();
    }
    editingTaskId = null;
    renderTasks();
    return;
  }

  const deleteButton = event.target.closest(".delete-task");
  if (!deleteButton) return;

  const item = deleteButton.closest(".task");
  tasks = tasks.filter((task) => task.id !== item.dataset.id);
  saveTasks();
  renderTasks();
});

taskList.addEventListener("keydown", (event) => {
  const editInput = event.target.closest(".task-edit-input");
  if (!editInput) return;

  if (event.key === "Enter") {
    event.preventDefault();
    editInput.closest(".task").querySelector(".save-task").click();
  } else if (event.key === "Escape") {
    event.preventDefault();
    editingTaskId = null;
    renderTasks();
  }
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
