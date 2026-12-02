/* =====================================================
   TASKPAD - script.js
   Sections: 1 Setup | 2 State | 3 Helpers | 4 Render
             5 Actions | 6 Events | 7 Start
   ===================================================== */

/* ===== 1. SETUP: DOM elements and constants ===== */
const $ = id => document.getElementById(id);           // tiny shortcut helper

const CATEGORIES = ["Study", "Work", "Personal", "Health"];
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };  // used for sorting

/* ===== 2. STATE: everything the app remembers ===== */
let tasks = loadTasks();                  // array of task objects
let filters = { status: "all", category: "all", search: "", sort: "newest" };
let lastDeleted = null;                   // for the Undo button
let editingId = null;                     // which task is open in the popup
let toastTimer;

/* Task object shape:
   { id, text, category, priority, due, done, createdAt } */

/* ===== 3. HELPERS ===== */
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem("taskpad-tasks"));
    if (Array.isArray(saved)) return saved;
  } catch (e) { /* corrupted data: fall through to demo data */ }
  // First visit: show some demo tasks so the app doesn't look empty
  const today = todayString();
  return [
    makeTask("Finish DBMS assignment", "Study", "high", today),
    makeTask("Buy groceries", "Personal", "low", ""),
    makeTask("Go for a 30 minute walk", "Health", "medium", ""),
  ];
}

function makeTask(text, category, priority, due) {
  return { id: Date.now() + Math.random(), text, category, priority, due, done: false, createdAt: Date.now() };
}

function saveTasks() {
  localStorage.setItem("taskpad-tasks", JSON.stringify(tasks));
}

// Today as "YYYY-MM-DD" in LOCAL time (matches <input type="date"> format)
function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function isOverdue(task) {
  return !task.done && task.due !== "" && task.due < todayString();
}

function formatDue(dateStr) {
  // Add T00:00 so the date is read as local time, not UTC
  return new Date(dateStr + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

// Create an element with a class and text in one line
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;   // textContent = safe from HTML injection
  return node;
}

function fillCategorySelect(select, includeAll) {
  select.innerHTML = "";
  CATEGORIES.forEach(c => select.add(new Option(c, c)));
}

function showToast(message, undoFn) {
  const toast = $("toast");
  toast.innerHTML = "";
  toast.append(el("span", "", message));
  if (undoFn) {
    const undo = el("button", "", "Undo");
    undo.addEventListener("click", () => { undoFn(); toast.classList.remove("show"); });
    toast.append(undo);
  }
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4000);
}

/* ===== 4. RENDER: draw everything from the data ===== */
function getVisibleTasks() {
  let result = tasks.filter(t => {
    if (filters.status === "active" && t.done) return false;
    if (filters.status === "done" && !t.done) return false;
    if (filters.category !== "all" && t.category !== filters.category) return false;
    if (filters.search && !t.text.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  // Sorting: slice() copies first so we don't change the original order
  if (filters.sort === "priority") {
    result.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  } else if (filters.sort === "due") {
    result.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));  // no date = last
  } else {
    result.sort((a, b) => b.createdAt - a.createdAt);
  }
  return result;
}

function renderList() {
  const list = $("taskList");
  list.innerHTML = "";
  const visible = getVisibleTasks();

  if (visible.length === 0) {
    list.append(el("li", "empty", "No tasks match. Add one above or change the filters."));
  }

  visible.forEach(task => {
    const li = el("li", `task ${task.priority}${task.done ? " done" : ""}`);

    const check = el("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.setAttribute("aria-label", "Mark as done");
    check.addEventListener("change", () => toggleTask(task.id));

    const body = el("div", "task-body");
    body.append(el("div", "task-text", task.text));

    const meta = el("div", "meta");
    meta.append(el("span", "chip", task.category));
    if (task.due) {
      const overdue = isOverdue(task);
      meta.append(el("span", overdue ? "chip overdue" : "chip", (overdue ? "Overdue: " : "Due ") + formatDue(task.due)));
    }
    body.append(meta);

    const edit = el("button", "icon", "Edit");
    edit.addEventListener("click", () => openEdit(task.id));

    const del = el("button", "icon del", "Delete");
    del.addEventListener("click", () => deleteTask(task.id));

    li.append(check, body, edit, del);
    list.append(li);
  });
}

function renderSidebar() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const overdue = tasks.filter(isOverdue).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  $("statTotal").textContent = total;
  $("statDone").textContent = done;
  $("statOverdue").textContent = overdue;
  $("barFill").style.width = percent + "%";
  $("progressText").textContent = `${percent}% complete`;

  // Category buttons with counts
  const ul = $("categoryList");
  ul.innerHTML = "";
  ["all", ...CATEGORIES].forEach(cat => {
    const count = cat === "all" ? total : tasks.filter(t => t.category === cat).length;
    const li = document.createElement("li");
    const btn = el("button", filters.category === cat ? "active" : "");
    btn.append(el("span", "", cat === "all" ? "All categories" : cat), el("span", "", count));
    btn.addEventListener("click", () => { filters.category = cat; render(); });
    li.append(btn);
    ul.append(li);
  });

  const left = total - done;
  $("counter").textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
}

function render() {
  renderList();
  renderSidebar();
}

/* ===== 5. ACTIONS: change the data, save, redraw ===== */
function update() { saveTasks(); render(); }

function addTask(text, category, priority, due) {
  tasks.push(makeTask(text, category, priority, due));
  update();
}

function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  t.done = !t.done;
  update();
}

function deleteTask(id) {
  const index = tasks.findIndex(t => t.id === id);
  lastDeleted = { task: tasks[index], index };         // remember it for Undo
  tasks.splice(index, 1);
  update();
  showToast("Task deleted", () => {
    tasks.splice(lastDeleted.index, 0, lastDeleted.task);   // put it back
    update();
  });
}

function openEdit(id) {
  const t = tasks.find(t => t.id === id);
  editingId = id;
  $("editText").value = t.text;
  $("editCategory").value = t.category;
  $("editPriority").value = t.priority;
  $("editDue").value = t.due;
  $("editDialog").showModal();
}

function exportTasks() {
  // Turn the array into a file and trigger a download
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "taskpad-backup.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

function importTasks(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data)) throw new Error("Not a task list");
      tasks = data;
      update();
      showToast("Tasks imported");
    } catch (e) {
      showToast("That file is not a valid Taskpad backup");
    }
  };
  reader.readAsText(file);
}

/* ===== 6. EVENTS: react to the user ===== */
$("taskForm").addEventListener("submit", e => {
  e.preventDefault();                                   // stop page reload
  const text = $("taskInput").value.trim();
  if (!text) return;
  addTask(text, $("categorySelect").value, $("prioritySelect").value, $("dueInput").value);
  $("taskInput").value = "";
  $("dueInput").value = "";
  $("taskInput").focus();
});

$("editForm").addEventListener("submit", () => {
  const t = tasks.find(t => t.id === editingId);
  t.text = $("editText").value.trim() || t.text;
  t.category = $("editCategory").value;
  t.priority = $("editPriority").value;
  t.due = $("editDue").value;
  update();
  showToast("Task updated");
});
$("editCancel").addEventListener("click", () => $("editDialog").close());

$("searchInput").addEventListener("input", e => { filters.search = e.target.value; renderList(); });
$("sortSelect").addEventListener("change", e => { filters.sort = e.target.value; renderList(); });

document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    filters.status = btn.dataset.status;
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
    renderList();
  });
});

$("clearBtn").addEventListener("click", () => {
  const before = tasks.length;
  const removed = tasks.filter(t => t.done);
  if (removed.length === 0) return showToast("No completed tasks to clear");
  tasks = tasks.filter(t => !t.done);
  update();
  showToast(`${before - tasks.length} completed removed`, () => { tasks = tasks.concat(removed); update(); });
});

$("exportBtn").addEventListener("click", exportTasks);
$("importBtn").addEventListener("click", () => $("importFile").click());
$("importFile").addEventListener("change", e => {
  if (e.target.files[0]) importTasks(e.target.files[0]);
  e.target.value = "";
});

function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);
  $("themeBtn").textContent = dark ? "Light mode" : "Dark mode";
  localStorage.setItem("taskpad-dark", dark);
}
$("themeBtn").addEventListener("click", () => applyTheme(!document.body.classList.contains("dark")));

/* ===== 7. START ===== */
fillCategorySelect($("categorySelect"));
fillCategorySelect($("editCategory"));
$("dateText").textContent = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
applyTheme(localStorage.getItem("taskpad-dark") === "true");
render();
