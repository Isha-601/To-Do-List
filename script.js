const nameModal = document.getElementById("nameModal");
const nameForm = document.getElementById("nameForm");
const nameInput = document.getElementById("nameInput");
const greetingToast = document.getElementById("greetingToast");

const themeToggle = document.getElementById("themeToggle");
const congratsBanner = document.getElementById("congratsBanner");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const taskCount = document.getElementById("taskCount");
const clearCompletedBtn = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-btn");
const dateHeading = document.getElementById("dateHeading");

const TRASH_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
    <path d="M10 11v6"></path>
    <path d="M14 11v6"></path>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
  </svg>
`;

let tasks = loadTasks();
let currentFilter = "all";
let userName = "";
dateHeading.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long", month: "long", day: "numeric",
});

// ----- Name modal + greeting toast -----
nameInput.focus();

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = nameInput.value.trim();
  if (value === "") return;

  userName = value;
nameModal.classList.add("is-hidden");

  showGreeting(`Hey ${userName}, what's on your mind today!`);
  render();
});

function showGreeting(message) {
  greetingToast.textContent = message;
  greetingToast.classList.add("is-visible");
  setTimeout(() => {
    greetingToast.classList.remove("is-visible");
  }, 3200);
}

// ----- Theme toggle -----
const savedTheme = localStorage.getItem("todo-theme") || "light";
document.documentElement.setAttribute("data-theme", savedTheme);
themeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("todo-theme", next);
  themeToggle.textContent = next === "dark" ? "☀️" : "🌙";
});

// ----- Task list -----
function loadTasks() {
  const saved = localStorage.getItem("todo-tasks");
  return saved ? JSON.parse(saved) : [];
}

function saveTasks() {
  localStorage.setItem("todo-tasks", JSON.stringify(tasks));
}

function render() {
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "completed") return task.done;
    return true;
  });

  taskList.innerHTML = "";

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " is-done" : "");
    li.dataset.id = task.id;

    li.innerHTML = `
      <button class="checkbox" aria-label="Toggle task"></button>
      <span class="label"></span>
      <button class="delete-btn" aria-label="Delete task">${TRASH_ICON}</button>
    `;

    li.querySelector(".label").textContent = task.text;
    taskList.appendChild(li);
  });

  emptyState.classList.toggle("is-hidden", visibleTasks.length > 0);

  const remaining = tasks.filter((t) => !t.done).length;
  taskCount.textContent = `${remaining} task${remaining === 1 ? "" : "s"} left`;

  const allDone = tasks.length > 0 && remaining === 0;
  congratsBanner.classList.toggle("is-hidden", !allDone);
  if (allDone) {
    const namePart = userName ? `, ${userName}` : "";
    congratsBanner.textContent = `🎉 All done${namePart}! You've completed every task.`;
  }

  saveTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (text === "") return;

  tasks.push({ id: Date.now(), text: text, done: false });
  taskInput.value = "";
  render();
});

taskList.addEventListener("click", (event) => {
  const li = event.target.closest(".task-item");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (event.target.closest(".checkbox")) {
    const task = tasks.find((t) => t.id === id);
    task.done = !task.done;
    render();
  }

  if (event.target.closest(".delete-btn")) {
    tasks = tasks.filter((t) => t.id !== id);
    render();
  }
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  render();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    render();
  });
});

render();