
/* =========================================
   VELVET INK — AUTHOR PLANNER
========================================= */

const PLANNER_STORAGE_KEY = "velvetInkPlanner";

let plannerDate = new Date();
let plannerSelectedDate = plannerDateKey(new Date());
let plannerEditingId = null;

function plannerDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function plannerGetTasks() {
    try {
        const tasks = JSON.parse(
            localStorage.getItem(PLANNER_STORAGE_KEY) || "[]"
        );

        return Array.isArray(tasks) ? tasks : [];
    } catch {
        return [];
    }
}

function plannerSaveTasks(tasks) {
    localStorage.setItem(
        PLANNER_STORAGE_KEY,
        JSON.stringify(tasks)
    );
}

function plannerEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* BUILD THE PLANNER */

function plannerBuildPage() {
    if (document.getElementById("author-planner")) return;

    const page = document.createElement("section");

    page.id = "author-planner";
    page.className = "author-planner";
    page.hidden = true;

    page.innerHTML = `
        <div class="planner-heading">
            <h1>✧ Author Planner</h1>
            <p>Plan your writing journey, one beautiful page at a time.</p>
        </div>

        <div class="planner-layout">

            <div class="planner-panel">
                <div class="planner-calendar-header">
                    <h2 id="planner-month-title"></h2>

                    <div class="planner-month-controls">
                        <button type="button" id="planner-prev">‹</button>
                        <button type="button" id="planner-next">›</button>
                    </div>
                </div>

                <div class="planner-calendar" id="planner-calendar"></div>
            </div>

            <div class="planner-panel">
                <h3 class="planner-selected-date" id="planner-selected-title"></h3>

                <div id="planner-day-tasks"></div>

                <button class="planner-add-button" id="planner-add" type="button">
                    + Add a Task
                </button>

                <div class="planner-upcoming">
                    <h3>Upcoming Deadlines</h3>
                    <div id="planner-upcoming-list"></div>
                </div>
            </div>

        </div>

        <div class="planner-modal" id="planner-modal">
            <div class="planner-modal-content">
                <h2 id="planner-modal-title">Add a Task</h2>

                <form id="planner-form">

                    <div class="planner-form-group">
                        <label for="planner-task-title">Task title</label>
                        <input id="planner-task-title"
                            required maxlength="120"
                            placeholder="e.g. Write Chapter Five">
                    </div>

                    <div class="planner-form-group">
                        <label for="planner-task-date">Date</label>
                        <input id="planner-task-date" type="date" required>
                    </div>

                    <div class="planner-form-group">
                        <label for="planner-task-time">Time (optional)</label>
                        <input id="planner-task-time" type="time">
                    </div>

                    <div class="planner-form-group">
                        <label for="planner-task-category">Task type</label>
                        <select id="planner-task-category">
                            <option value="Writing">Writing</option>
                            <option value="Editing">Editing</option>
                            <option value="Revision">Revision</option>
                            <option value="Research">Research</option>
                            <option value="Publishing">Publishing</option>
                            <option value="Personal">Personal</option>
                        </select>
                    </div>

                    <div class="planner-form-group">
                        <label for="planner-task-notes">Notes</label>
                        <textarea id="planner-task-notes"
                            placeholder="Add details or reminders..."></textarea>
                    </div>

                    <div class="planner-modal-actions">
                        <button type="button" class="planner-cancel"
                            id="planner-cancel">Cancel</button>

                        <button type="submit" class="planner-save">
                            Save Task
                        </button>
                    </div>

                </form>
            </div>
        </div>
    `;

    const main = document.querySelector("#velvet-app main");

    if (main) {
        main.appendChild(page);
    } else {
        document.getElementById("velvet-app")?.appendChild(page);
    }

    document.getElementById("planner-prev").addEventListener("click", () => {
        plannerDate = new Date(
            plannerDate.getFullYear(),
            plannerDate.getMonth() - 1,
            1
        );
        plannerRenderCalendar();
    });

    document.getElementById("planner-next").addEventListener("click", () => {
        plannerDate = new Date(
            plannerDate.getFullYear(),
            plannerDate.getMonth() + 1,
            1
        );
        plannerRenderCalendar();
    });

    document.getElementById("planner-add").addEventListener("click", () => {
        plannerOpenModal();
    });

    document.getElementById("planner-cancel").addEventListener(
        "click",
        plannerCloseModal
    );

    document.getElementById("planner-modal").addEventListener("click", event => {
        if (event.target.id === "planner-modal") {
            plannerCloseModal();
        }
    });

    document.getElementById("planner-form").addEventListener(
        "submit",
        plannerSubmitForm
    );

    plannerRender();
}

/* RENDER EVERYTHING */

function plannerRender() {
    if (!document.getElementById("author-planner")) return;

    plannerRenderCalendar();
    plannerRenderDay();
    plannerRenderUpcoming();
}

/* CALENDAR */

function plannerRenderCalendar() {
    const year = plannerDate.getFullYear();
    const month = plannerDate.getMonth();

    document.getElementById("planner-month-title").textContent =
        plannerDate.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric"
        });

    const calendar = document.getElementById("planner-calendar");
    const tasks = plannerGetTasks();

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    let html = weekdays.map(day =>
        `<div class="planner-weekday">${day}</div>`
    ).join("");

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const previousMonthDays = new Date(year, month, 0).getDate();

    const today = plannerDateKey(new Date());

    for (let i = 0; i < 42; i++) {
        let date;
        let muted = false;

        if (i < firstDay) {
            date = new Date(
                year,
                month - 1,
                previousMonthDays - firstDay + i + 1
            );
            muted = true;
        } else if (i >= firstDay + daysInMonth) {
            date = new Date(
                year,
                month + 1,
                i - firstDay - daysInMonth + 1
            );
            muted = true;
        } else {
            date = new Date(year, month, i - firstDay + 1);
        }

        const key = plannerDateKey(date);
        const dayTasks = tasks.filter(task => task.date === key);

        const classes = [
            "planner-day",
            muted ? "muted" : "",
            key === today ? "today" : "",
            key === plannerSelectedDate ? "selected" : ""
        ].filter(Boolean).join(" ");

        html += `
            <button type="button"
                class="${classes}"
                data-date="${key}">

                <span class="planner-day-number">
                    ${date.getDate()}
                </span>

                <span class="planner-day-dots">
                    ${dayTasks.slice(0, 3).map(() =>
                        `<i class="planner-dot"></i>`
                    ).join("")}
                </span>
            </button>
        `;
    }

    calendar.innerHTML = html;

    calendar.querySelectorAll("[data-date]").forEach(button => {
        button.addEventListener("click", () => {
            plannerSelectedDate = button.dataset.date;

            plannerDate = new Date(
                Number(plannerSelectedDate.slice(0, 4)),
                Number(plannerSelectedDate.slice(5, 7)) - 1,
                1
            );

            plannerRender();
        });
    });
}

/* SELECTED DAY TASKS */

function plannerRenderDay() {
    const tasks = plannerGetTasks()
        .filter(task => task.date === plannerSelectedDate)
        .sort((a, b) =>
            (a.time || "").localeCompare(b.time || "")
        );

    const date = new Date(`${plannerSelectedDate}T12:00:00`);

    document.getElementById("planner-selected-title").textContent =
        date.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });

    const container = document.getElementById("planner-day-tasks");

    if (!tasks.length) {
        container.innerHTML = `
            <div class="planner-empty">
                <div style="font-size:1.7rem">✧</div>
                Nothing planned for this day yet.
            </div>
        `;
        return;
    }

    container.innerHTML = tasks.map(task => `
        <div class="planner-task ${task.completed ? "completed" : ""}">

            <input type="checkbox"
                data-toggle="${plannerEscape(task.id)}"
                ${task.completed ? "checked" : ""}
                aria-label="Mark task complete">

            <div class="planner-task-content">
                <strong>${plannerEscape(task.title)}</strong>

                <p>
                    ${task.time ? plannerEscape(task.time) + " · " : ""}
                    ${plannerEscape(task.notes || "")}
                </p>

                <span class="planner-task-category">
                    ${plannerEscape(task.category || "Writing")}
                </span>
            </div>

            <div class="planner-task-actions">
                <button type="button"
                    data-edit="${plannerEscape(task.id)}"
                    aria-label="Edit task">✎</button>

                <button type="button"
                    data-delete="${plannerEscape(task.id)}"
                    aria-label="Delete task">×</button>
            </div>

        </div>
    `).join("");

    container.querySelectorAll("[data-toggle]").forEach(input => {
        input.addEventListener("change", () => {
            plannerToggleTask(input.dataset.toggle);
        });
    });

    container.querySelectorAll("[data-edit]").forEach(button => {
        button.addEventListener("click", () => {
            plannerOpenModal(button.dataset.edit);
        });
    });

    container.querySelectorAll("[data-delete]").forEach(button => {
        button.addEventListener("click", () => {
            plannerDeleteTask(button.dataset.delete);
        });
    });
}

/* UPCOMING DEADLINES */

function plannerRenderUpcoming() {
    const today = plannerDateKey(new Date());

    const upcoming = plannerGetTasks()
        .filter(task => !task.completed && task.date >= today)
        .sort((a, b) => {
            const first = `${a.date} ${a.time || "23:59"}`;
            const second = `${b.date} ${b.time || "23:59"}`;

            return first.localeCompare(second);
        })
        .slice(0, 5);

    const container = document.getElementById("planner-upcoming-list");

    if (!upcoming.length) {
        container.innerHTML = `
            <div class="planner-empty">
                No upcoming deadlines. Enjoy your breathing space. ✧
            </div>
        `;
        return;
    }

    container.innerHTML = upcoming.map(task => `
        <div class="planner-book-row">
            <div class="planner-task-content">
                <strong>${plannerEscape(task.title)}</strong>

                <p>
                    ${plannerEscape(task.date)}
                    ${task.time ? " · " + plannerEscape(task.time) : ""}
                </p>
            </div>
        </div>
    `).join("");
}

/* OPEN AND CLOSE TASK FORM */

function plannerOpenModal(id = null) {
    plannerEditingId = id;

    const task = id
        ? plannerGetTasks().find(item => item.id === id)
        : null;

    document.getElementById("planner-modal-title").textContent =
        task ? "Edit Task" : "Add a Task";

    document.getElementById("planner-task-title").value =
        task?.title || "";

    document.getElementById("planner-task-date").value =
        task?.date || plannerSelectedDate;

    document.getElementById("planner-task-time").value =
        task?.time || "";

    document.getElementById("planner-task-category").value =
        task?.category || "Writing";

    document.getElementById("planner-task-notes").value =
        task?.notes || "";

    document.getElementById("planner-modal").classList.add("open");
}

function plannerCloseModal() {
    document.getElementById("planner-modal").classList.remove("open");
    document.getElementById("planner-form").reset();

    plannerEditingId = null;
}

/* SAVE TASK */

function plannerSubmitForm(event) {
    event.preventDefault();

    const tasks = plannerGetTasks();

    const task = {
        id: plannerEditingId || `task-${Date.now()}`,
        title: document.getElementById("planner-task-title").value.trim(),
        date: document.getElementById("planner-task-date").value,
        time: document.getElementById("planner-task-time").value,
        category: document.getElementById("planner-task-category").value,
        notes: document.getElementById("planner-task-notes").value.trim(),
        completed: false
    };

    if (!task.title || !task.date) return;

    const existingIndex = tasks.findIndex(
        item => item.id === plannerEditingId
    );

    if (existingIndex !== -1) {
        task.completed = tasks[existingIndex].completed;
        tasks[existingIndex] = task;
    } else {
        tasks.push(task);
    }

    plannerSaveTasks(tasks);

    plannerSelectedDate = task.date;

    const selectedDate = new Date(`${task.date}T12:00:00`);

    plannerDate = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        1
    );

    plannerCloseModal();
    plannerRender();
}

/* COMPLETE TASK */

function plannerToggleTask(id) {
    const tasks = plannerGetTasks();
    const task = tasks.find(item => item.id === id);

    if (task) {
        task.completed = !task.completed;
        plannerSaveTasks(tasks);
        plannerRender();
    }
}

/* DELETE TASK */

function plannerDeleteTask(id) {
    if (!confirm("Delete this planner task?")) return;

    plannerSaveTasks(
        plannerGetTasks().filter(task => task.id !== id)
    );

    plannerRender();
}

/* NAVIGATION */

function plannerOpen() {
    plannerBuildPage();

    if (typeof showVelvetPage === "function") {
        showVelvetPage("author-planner");
    } else {
        const page = document.getElementById("author-planner");

        document.querySelectorAll(
            "#velvet-app main > section, #velvet-app .main-content > section"
        ).forEach(section => {
            section.hidden = section !== page;
        });

        page.hidden = false;
    }

    plannerRender();
}

/* INITIALIZE */

document.addEventListener("DOMContentLoaded", () => {
    plannerBuildPage();
});
