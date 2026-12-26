const STORAGE_KEY = "top9-work-dashboard-v1";

const SAMPLE = {
  daily: [
    { id: "d1", title: "Kontrola strojů před směnou", done: true },
    { id: "d2", title: "Zápis do provozního deníku", done: false },
    { id: "d3", title: "Kontrola ochranných pomůcek", done: true },
    { id: "d4", title: "Úklid pracoviště", done: false },
    { id: "d5", title: "Předání směny", done: false }
  ],
  weekly: [
    { id: "w1", title: "Týdenní údržba CNC frézky", done: false },
    { id: "w2", title: "Inventura materiálu", done: true },
    { id: "w3", title: "Školení BOZP", done: false },
    { id: "w4", title: "Kontrola nářadí a přípravků", done: false }
  ],
  employees: [
    { id: "e1", name: "Jan Novák" },
    { id: "e2", name: "Marie Svobodová" },
    { id: "e3", name: "Petr Dvořák" },
    { id: "e4", name: "Eva Černá" },
    { id: "e5", name: "Tomáš Horák" }
  ],
  techs: [
    { id: "t1", name: "CNC frézka" },
    { id: "t2", name: "Soustruh" },
    { id: "t3", name: "Svářečka MIG" },
    { id: "t4", name: "3D tiskárna" },
    { id: "t5", name: "Laserové řezání" }
  ],
  levels: {
    e1: { t1: 5, t2: 4, t3: 2, t4: 3, t5: 1 },
    e2: { t1: 3, t2: 2, t3: 5, t4: 4, t5: 3 },
    e3: { t1: 2, t2: 5, t3: 3, t4: 1, t5: 2 },
    e4: { t1: 4, t2: 3, t3: 1, t4: 5, t5: 4 },
    e5: { t1: 1, t2: 1, t3: 2, t4: 2, t5: 5 }
  }
};

const LEVEL_LABELS = {
  1: "1",
  2: "2",
  3: "3",
  4: "4",
  5: "5"
};

let state = loadState();
let settingsOpen = { dashboard: false, matice: false };

function uid(prefix) {
  return prefix + Math.random().toString(36).slice(2, 9);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(SAMPLE);
    const parsed = JSON.parse(raw);
    if (!parsed.daily || !parsed.weekly || !parsed.employees || !parsed.techs || !parsed.levels) {
      return clone(SAMPLE);
    }
    return parsed;
  } catch (err) {
    return clone(SAMPLE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function currentPage() {
  return location.hash === "#matice" ? "matice" : "dashboard";
}

function showPage() {
  const page = currentPage();
  document.getElementById("page-dashboard").hidden = page !== "dashboard";
  document.getElementById("page-matice").hidden = page !== "matice";
  document.querySelectorAll(".topnav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === page);
  });
  document.getElementById("settings-dashboard").hidden = !settingsOpen.dashboard;
  document.getElementById("settings-matice").hidden = !settingsOpen.matice;
  if (page === "dashboard") renderDashboard();
  else renderMatrix();
}

function renderDashboard() {
  renderTaskList("daily", "daily-list", "daily-count");
  renderTaskList("weekly", "weekly-list", "weekly-count");
  renderTaskEditor("daily", "daily-edit");
  renderTaskEditor("weekly", "weekly-edit");
}

function renderTaskList(kind, listId, countId) {
  const list = document.getElementById(listId);
  const tasks = state[kind];
  const done = tasks.filter((task) => task.done).length;
  document.getElementById(countId).textContent = done + " / " + tasks.length + " hotovo";
  list.innerHTML = "";
  if (!tasks.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Zatím tu není žádný úkol.";
    list.appendChild(empty);
    return;
  }
  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = "task-item" + (task.done ? " done" : "");
    item.innerHTML =
      '<label class="toggle">' +
        '<input type="checkbox"' + (task.done ? " checked" : "") + ">" +
        "<span></span>" +
      "</label>" +
      '<span class="task-title"></span>';
    item.querySelector(".task-title").textContent = task.title;
    item.querySelector("input").addEventListener("change", (event) => {
      task.done = event.target.checked;
      saveState();
      renderDashboard();
    });
    list.appendChild(item);
  });
}

function renderTaskEditor(kind, listId) {
  const list = document.getElementById(listId);
  list.innerHTML = "";
  state[kind].forEach((task) => {
    const item = document.createElement("li");
    item.className = "edit-item";
    item.innerHTML =
      '<input type="text" maxlength="80">' +
      '<button type="button" class="btn btn-ghost">Přejmenovat</button>' +
      '<button type="button" class="btn btn-danger">Smazat</button>';
    const input = item.querySelector("input");
    input.value = task.title;
    item.querySelector(".btn-ghost").addEventListener("click", () => {
      const title = input.value.trim();
      if (!title) return;
      task.title = title;
      saveState();
      renderDashboard();
    });
    item.querySelector(".btn-danger").addEventListener("click", () => {
      state[kind] = state[kind].filter((entry) => entry.id !== task.id);
      saveState();
      renderDashboard();
    });
    list.appendChild(item);
  });
}

function matrixFilters() {
  return {
    name: document.getElementById("filter-name").value.trim().toLowerCase(),
    tech: document.getElementById("filter-tech").value.trim().toLowerCase(),
    level: document.getElementById("filter-level").value
  };
}

function visibleEmployees(filters) {
  return state.employees.filter((employee) => {
    if (filters.name && !employee.name.toLowerCase().includes(filters.name)) return false;
    if (!filters.level) return true;
    return visibleTechs(filters).some((tech) => String(levelOf(employee.id, tech.id)) === filters.level);
  });
}

function visibleTechs(filters) {
  return state.techs.filter((tech) => !filters.tech || tech.name.toLowerCase().includes(filters.tech));
}

function levelOf(employeeId, techId) {
  const row = state.levels[employeeId] || {};
  return row[techId] || 1;
}

function setLevel(employeeId, techId, value) {
  if (!state.levels[employeeId]) state.levels[employeeId] = {};
  state.levels[employeeId][techId] = Number(value);
  saveState();
}

function renderMatrix() {
  const filters = matrixFilters();
  const employees = visibleEmployees(filters);
  const techs = visibleTechs(filters);
  const table = document.getElementById("matrix-table");
  const thead = table.querySelector("thead");
  const tbody = table.querySelector("tbody");
  const empty = document.getElementById("matrix-empty");

  thead.innerHTML = "";
  tbody.innerHTML = "";

  const headRow = document.createElement("tr");
  const corner = document.createElement("th");
  corner.textContent = "Zaměstnanec";
  headRow.appendChild(corner);
  techs.forEach((tech) => {
    const th = document.createElement("th");
    th.textContent = tech.name;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);

  employees.forEach((employee) => {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = employee.name;
    tr.appendChild(name);
    techs.forEach((tech) => {
      const td = document.createElement("td");
      const value = levelOf(employee.id, tech.id);
      td.className = "cell-" + value;
      if (filters.level && String(value) !== filters.level) td.style.opacity = "0.28";
      const select = document.createElement("select");
      select.setAttribute("aria-label", employee.name + " — " + tech.name);
      [1, 2, 3, 4, 5].forEach((level) => {
        const option = document.createElement("option");
        option.value = String(level);
        option.textContent = LEVEL_LABELS[level];
        if (level === value) option.selected = true;
        select.appendChild(option);
      });
      select.addEventListener("change", () => {
        setLevel(employee.id, tech.id, select.value);
        renderMatrix();
      });
      td.appendChild(select);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  const noRows = !employees.length || !techs.length;
  empty.hidden = !noRows;
  table.hidden = noRows;
  renderNameEditor("employees", "employee-edit", "zaměstnance");
  renderNameEditor("techs", "tech-edit", "technologii");
}

function renderNameEditor(kind, listId) {
  const list = document.getElementById(listId);
  list.innerHTML = "";
  state[kind].forEach((entry) => {
    const item = document.createElement("li");
    item.className = "edit-item";
    item.innerHTML =
      '<input type="text" maxlength="60">' +
      '<button type="button" class="btn btn-ghost">Přejmenovat</button>' +
      '<button type="button" class="btn btn-danger">Smazat</button>';
    const input = item.querySelector("input");
    input.value = entry.name;
    item.querySelector(".btn-ghost").addEventListener("click", () => {
      const name = input.value.trim();
      if (!name) return;
      entry.name = name;
      saveState();
      renderMatrix();
    });
    item.querySelector(".btn-danger").addEventListener("click", () => {
      state[kind] = state[kind].filter((row) => row.id !== entry.id);
      if (kind === "employees") delete state.levels[entry.id];
      if (kind === "techs") {
        Object.keys(state.levels).forEach((employeeId) => {
          delete state.levels[employeeId][entry.id];
        });
      }
      saveState();
      renderMatrix();
    });
    list.appendChild(item);
  });
}

function addNamed(kind, name, prefix) {
  const trimmed = name.trim();
  if (!trimmed) return false;
  const exists = state[kind].some((entry) => entry.name.toLowerCase() === trimmed.toLowerCase());
  if (exists) return false;
  const entry = { id: uid(prefix), name: trimmed };
  state[kind].push(entry);
  if (kind === "employees") {
    state.levels[entry.id] = {};
    state.techs.forEach((tech) => {
      state.levels[entry.id][tech.id] = 1;
    });
  }
  if (kind === "techs") {
    state.employees.forEach((employee) => {
      if (!state.levels[employee.id]) state.levels[employee.id] = {};
      state.levels[employee.id][entry.id] = 1;
    });
  }
  return true;
}

function importLines(kind, prefix, text) {
  let added = 0;
  text.split(/\r?\n/).forEach((line) => {
    if (addNamed(kind, line, prefix)) added += 1;
  });
  saveState();
  renderMatrix();
  return added;
}

function bindEvents() {
  window.addEventListener("hashchange", showPage);

  document.querySelectorAll("[data-toggle-settings]").forEach((button) => {
    button.addEventListener("click", () => {
      const page = button.dataset.toggleSettings;
      settingsOpen[page] = !settingsOpen[page];
      showPage();
    });
  });

  document.querySelectorAll("[data-add-task]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const kind = form.dataset.addTask;
      const title = form.title.value.trim();
      if (!title) return;
      state[kind].push({ id: uid(kind[0]), title: title, done: false });
      form.reset();
      saveState();
      renderDashboard();
    });
  });

  document.getElementById("add-employee").addEventListener("submit", (event) => {
    event.preventDefault();
    addNamed("employees", event.target.name.value, "e");
    event.target.reset();
    saveState();
    renderMatrix();
  });

  document.getElementById("add-tech").addEventListener("submit", (event) => {
    event.preventDefault();
    addNamed("techs", event.target.name.value, "t");
    event.target.reset();
    saveState();
    renderMatrix();
  });

  document.getElementById("import-employees").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    file.text().then((text) => importLines("employees", "e", text));
    event.target.value = "";
  });

  document.getElementById("import-techs").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    file.text().then((text) => importLines("techs", "t", text));
    event.target.value = "";
  });

  ["filter-name", "filter-tech", "filter-level"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderMatrix);
    document.getElementById(id).addEventListener("change", renderMatrix);
  });

  document.getElementById("clear-filters").addEventListener("click", () => {
    document.getElementById("filter-name").value = "";
    document.getElementById("filter-tech").value = "";
    document.getElementById("filter-level").value = "";
    renderMatrix();
  });
}

bindEvents();
if (!location.hash) location.hash = "#dashboard";
showPage();
saveState();
