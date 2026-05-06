const authScreen = document.getElementById("authScreen");
const appScreen = document.getElementById("appScreen");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const authMessage = document.getElementById("authMessage");

const welcomeText = document.getElementById("welcomeText");
const logoutBtn = document.getElementById("logoutBtn");

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterPriority = document.getElementById("filterPriority");
const filterStatus = document.getElementById("filterStatus");
const saveBtn = document.getElementById("saveBtn");

const calendarBtn = document.getElementById("calendarBtn");
const calendarModal = document.getElementById("calendarModal");
const closeCalendar = document.getElementById("closeCalendar");
const calendarYear = document.getElementById("calendarYear");

let currentUser = JSON.parse(localStorage.getItem("currentUser"));
let users = JSON.parse(localStorage.getItem("users")) || [];

function showMessage(message, color = "#ef4444") {
  authMessage.textContent = message;
  authMessage.style.color = color;
}

loginTab.addEventListener("click", () => {
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
  showMessage("");
});

registerTab.addEventListener("click", () => {
  registerTab.classList.add("active");
  loginTab.classList.remove("active");
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
  showMessage("");
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value.trim();

  const userExists = users.some((user) => user.email === email);

  if (userExists) {
    showMessage("Este correo ya está registrado.");
    return;
  }

  users.push({
    id: Date.now().toString(),
    name,
    email,
    password,
  });

  localStorage.setItem("users", JSON.stringify(users));

  showMessage("Cuenta creada correctamente. Ahora inicia sesión.", "#10b981");
  registerForm.reset();
  loginTab.click();
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  const user = users.find(
    (user) => user.email === email && user.password === password
  );

  if (!user) {
    showMessage("Correo o contraseña incorrectos.");
    return;
  }

  currentUser = user;
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  showApp();
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("currentUser");
  currentUser = null;
  authScreen.classList.remove("hidden");
  appScreen.classList.add("hidden");
});

function showApp() {
  authScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  welcomeText.textContent = `Bienvenido/a, ${currentUser.name}`;
  renderTasks();
}

function getTaskKey() {
  return `academicTasks_${currentUser.id}`;
}

function getTasks() {
  return JSON.parse(localStorage.getItem(getTaskKey())) || [];
}

function saveTasks(tasks) {
  localStorage.setItem(getTaskKey(), JSON.stringify(tasks));
}

function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");

  return date.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getDaysLeft(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(dateString + "T00:00:00");
  const difference = deadline - today;

  return Math.ceil(difference / (1000 * 60 * 60 * 24));
}

function updateSummary(tasks) {
  document.getElementById("totalTasks").textContent = tasks.length;
  document.getElementById("pendingTasks").textContent =
    tasks.filter((task) => !task.done).length;
  document.getElementById("doneTasks").textContent =
    tasks.filter((task) => task.done).length;
}

function renderTasks() {
  if (!currentUser) return;

  const tasks = getTasks();
  const search = searchInput.value.toLowerCase();
  const priority = filterPriority.value;
  const status = filterStatus.value;

  let filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search) ||
      task.course.toLowerCase().includes(search) ||
      task.description.toLowerCase().includes(search);

    const matchesPriority = priority === "Todas" || task.priority === priority;

    const matchesStatus =
      status === "Todas" ||
      (status === "Pendiente" && !task.done) ||
      (status === "Completada" && task.done);

    return matchesSearch && matchesPriority && matchesStatus;
  });

  filteredTasks.sort((a, b) => new Date(a.date) - new Date(b.date));

  taskList.innerHTML = "";

  if (filteredTasks.length === 0) {
    taskList.innerHTML =
      '<div class="empty">No hay actividades registradas.</div>';
    updateSummary(tasks);
    return;
  }

  filteredTasks.forEach((task) => {
    const daysLeft = getDaysLeft(task.date);

    let alertText = "";

    if (task.done) {
      alertText = "Actividad completada";
    } else if (daysLeft < 0) {
      alertText = `Vencida hace ${Math.abs(daysLeft)} día(s)`;
    } else if (daysLeft === 0) {
      alertText = "Vence hoy";
    } else {
      alertText = `Faltan ${daysLeft} día(s)`;
    }

    const priorityClass = task.priority.toLowerCase();

    const taskElement = document.createElement("div");
    taskElement.className = `task ${task.done ? "done" : ""}`;

    taskElement.innerHTML = `
      <div class="task-header">
        <div class="task-title">${task.title}</div>
        <span class="badge ${priorityClass}">${task.priority}</span>
      </div>

      <div class="task-info">
        <strong>Curso:</strong> ${task.course}<br>
        <strong>Fecha límite:</strong> ${formatDate(task.date)}<br>
        <strong>Estado:</strong> ${alertText}<br>
        <strong>Descripción:</strong> ${task.description || "Sin descripción"}
      </div>

      <div class="task-actions">
        <button class="btn-done" onclick="toggleDone('${task.id}')">
          ${task.done ? "Marcar pendiente" : "Completar"}
        </button>
        <button class="btn-edit" onclick="editTask('${task.id}')">
          Editar
        </button>
        <button class="btn-delete" onclick="deleteTask('${task.id}')">
          Eliminar
        </button>
      </div>
    `;

    taskList.appendChild(taskElement);
  });

  updateSummary(tasks);
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  let tasks = getTasks();

  const taskId = document.getElementById("taskId").value;
  const title = document.getElementById("title").value.trim();
  const course = document.getElementById("course").value.trim();
  const date = document.getElementById("date").value;
  const priority = document.getElementById("priority").value;
  const description = document.getElementById("description").value.trim();

  if (taskId) {
    tasks = tasks.map((task) => {
      if (task.id === taskId) {
        return { ...task, title, course, date, priority, description };
      }
      return task;
    });

    saveBtn.textContent = "Guardar actividad";
  } else {
    tasks.push({
      id: Date.now().toString(),
      title,
      course,
      date,
      priority,
      description,
      done: false,
    });
  }

  saveTasks(tasks);
  taskForm.reset();
  document.getElementById("taskId").value = "";
  saveBtn.textContent = "Guardar actividad";
  renderTasks();
});

function toggleDone(id) {
  let tasks = getTasks();

  tasks = tasks.map((task) => {
    if (task.id === id) {
      return { ...task, done: !task.done };
    }
    return task;
  });

  saveTasks(tasks);
  renderTasks();
}

function deleteTask(id) {
  const confirmDelete = confirm("¿Deseas eliminar esta actividad?");
  if (!confirmDelete) return;

  let tasks = getTasks();
  tasks = tasks.filter((task) => task.id !== id);

  saveTasks(tasks);
  renderTasks();
}

function editTask(id) {
  const tasks = getTasks();
  const task = tasks.find((task) => task.id === id);

  if (!task) return;

  document.getElementById("taskId").value = task.id;
  document.getElementById("title").value = task.title;
  document.getElementById("course").value = task.course;
  document.getElementById("date").value = task.date;
  document.getElementById("priority").value = task.priority;
  document.getElementById("description").value = task.description;

  saveBtn.textContent = "Actualizar actividad";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderCalendar2026() {
  const tasks = getTasks();

  const months = [
    "Enero", "Febrero", "Marzo", "Abril",
    "Mayo", "Junio", "Julio", "Agosto",
    "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

  calendarYear.innerHTML = "";

  months.forEach((monthName, monthIndex) => {
    const monthCard = document.createElement("div");
    monthCard.className = "month-card";

    const title = document.createElement("h4");
    title.className = "month-title";
    title.textContent = monthName;

    const grid = document.createElement("div");
    grid.className = "month-grid";

    days.forEach((day) => {
      const dayName = document.createElement("div");
      dayName.className = "day-name";
      dayName.textContent = day;
      grid.appendChild(dayName);
    });

    const firstDay = new Date(2026, monthIndex, 1);
    let startDay = firstDay.getDay();
    startDay = startDay === 0 ? 6 : startDay - 1;

    const totalDays = new Date(2026, monthIndex + 1, 0).getDate();

    for (let i = 0; i < startDay; i++) {
      const emptyDay = document.createElement("div");
      emptyDay.className = "calendar-day empty-day";
      grid.appendChild(emptyDay);
    }

    for (let day = 1; day <= totalDays; day++) {
      const currentDate = `2026-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

      const tasksForDay = tasks.filter((task) => task.date === currentDate);

      const dayBox = document.createElement("div");
      dayBox.className = "calendar-day";
      dayBox.textContent = day;

      if (tasksForDay.length > 0) {
        dayBox.classList.add("activity-day");

        const taskTitles = tasksForDay
          .map((task) => `Cierra: ${task.title}`)
          .join(" | ");

        dayBox.setAttribute("data-title", taskTitles);
      }

      grid.appendChild(dayBox);
    }

    monthCard.appendChild(title);
    monthCard.appendChild(grid);
    calendarYear.appendChild(monthCard);
  });
}

calendarBtn.addEventListener("click", () => {
  renderCalendar2026();
  calendarModal.classList.remove("hidden");
});

closeCalendar.addEventListener("click", () => {
  calendarModal.classList.add("hidden");
});

calendarModal.addEventListener("click", (e) => {
  if (e.target === calendarModal) {
    calendarModal.classList.add("hidden");
  }
});

searchInput.addEventListener("input", renderTasks);
filterPriority.addEventListener("change", renderTasks);
filterStatus.addEventListener("change", renderTasks);

if (currentUser) {
  showApp();
}