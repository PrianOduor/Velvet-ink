
/* =========================================
   VELVET INK — WRITING ANALYTICS
========================================= */

let analyticsPeriod = 7;
let analyticsSessionWords = {};
let analyticsSessionBaseline = {};

function analyticsGetBooks() {
    try {
        const saved = JSON.parse(localStorage.getItem("velvetInkBooks") || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function analyticsCountWords(content = "") {
    const element = document.createElement("div");
    element.innerHTML = content;

    const text = element.innerText || element.textContent || "";
    return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function analyticsGetTotals(books) {
    let words = 0;
    let chapters = 0;
    let completed = 0;

    books.forEach(book => {
        (book.chapters || []).forEach(chapter => {
            chapters++;
            words += analyticsCountWords(chapter.content || "");
            if (chapter.completed) completed++;
        });
    });

    return { words, chapters, completed };
}

function analyticsGetHistory() {
    try {
        return JSON.parse(
            localStorage.getItem("velvetInkWritingHistory") || "{}"
        );
    } catch {
        return {};
    }
}

function analyticsSaveHistory(history) {
    localStorage.setItem(
        "velvetInkWritingHistory",
        JSON.stringify(history)
    );
}

function analyticsDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function analyticsEscape(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* RECORD WRITING ACTIVITY */

function analyticsRecordWriting() {
    const canvas = document.getElementById("writing-canvas");

    if (!canvas) return;

    const book = window.editorBook;
    const chapterId = window.editorChapterId;

    // The editor's variables are lexical globals rather than window properties.
    // Resolve the active book through the saved library instead.
    const books = analyticsGetBooks();

    const titleInput = document.getElementById("chapter-title");
    const title = titleInput?.value || "Untitled Chapter";

    const activeBook = books.find(item =>
        item.id === (typeof activeBookId !== "undefined" ? activeBookId : null)
    );

    if (!activeBook) return;

    const chapter = (activeBook.chapters || []).find(item =>
        item.id === (typeof editorChapterId !== "undefined" ? editorChapterId : null)
    );

    if (!chapter) return;

    const key = `${activeBook.id}_${chapter.id}`;
    const currentWords = analyticsCountWords(canvas.innerHTML);

    if (!(key in analyticsSessionBaseline)) {
        analyticsSessionBaseline[key] = currentWords;
        analyticsSessionWords[key] = currentWords;
        return;
    }

    const previousWords = analyticsSessionWords[key] ?? currentWords;
    const increase = Math.max(0, currentWords - previousWords);

    analyticsSessionWords[key] = currentWords;

    if (increase > 0) {
        const history = analyticsGetHistory();
        const today = analyticsDateKey(new Date());

        history[today] = Number(history[today] || 0) + increase;

        analyticsSaveHistory(history);
    }

    analyticsRender();
}

/* PAGE CREATION */

function analyticsBuildPage() {
    if (document.getElementById("writing-analytics")) return;

    const page = document.createElement("section");

    page.id = "writing-analytics";
    page.className = "analytics-page";
    page.hidden = true;

    page.innerHTML = `
        <div class="analytics-heading">
            <h1>✧ Writing Analytics</h1>
            <p>Every word brings your story closer to life. Watch your progress grow.</p>
        </div>

        <div class="analytics-period">
            <button data-days="7" class="active">7 Days</button>
            <button data-days="30">30 Days</button>
            <button data-days="90">90 Days</button>
        </div>

        <div class="analytics-stat-grid">
            <div class="analytics-stat">
                <span>Total Words Written</span>
                <h2 id="analytics-total-words">0</h2>
                <small>Across your library</small>
            </div>

            <div class="analytics-stat">
                <span>Total Chapters</span>
                <h2 id="analytics-total-chapters">0</h2>
                <small>Across all your novels</small>
            </div>

            <div class="analytics-stat">
                <span>Completed Chapters</span>
                <h2 id="analytics-completed">0</h2>
                <small>Marked as complete</small>
            </div>

            <div class="analytics-stat">
                <span>Average Words / Day</span>
                <h2 id="analytics-average">0</h2>
                <small>Recorded writing days</small>
            </div>
        </div>

        <div class="analytics-panel-grid">

            <div class="analytics-panel">
                <h3>Writing Activity</h3>
                <p>Words recorded per day</p>
                <div class="analytics-chart" id="analytics-chart"></div>
            </div>

            <div class="analytics-panel">
                <h3>Daily Writing Goal</h3>
                <p>Progress toward your daily word target</p>

                <div class="analytics-goal-message" id="analytics-goal-summary">
                    Your writing journey starts here.
                </div>

                <div class="analytics-goal-track">
                    <div class="analytics-goal-fill" id="analytics-goal-fill"></div>
                </div>

                <div id="analytics-goal-detail"></div>
            </div>

            <div class="analytics-panel">
                <h3>Your Books</h3>
                <p>Word counts by project</p>
                <div id="analytics-books"></div>
            </div>

            <div class="analytics-panel">
                <h3>Author Milestones</h3>
                <p>Celebrate every achievement along the way.</p>
                <div id="analytics-milestones"></div>
            </div>

        </div>
    `;

    const main = document.querySelector("#velvet-app main");

    if (main) {
        main.appendChild(page);
    }

    page.querySelectorAll("[data-days]").forEach(button => {
        button.addEventListener("click", () => {
            analyticsPeriod = Number(button.dataset.days);

            page.querySelectorAll("[data-days]").forEach(item => {
                item.classList.toggle("active", item === button);
            });

            analyticsRender();
        });
    });

    analyticsRender();
}

/* MAIN RENDER */

function analyticsRender() {
    const page = document.getElementById("writing-analytics");

    if (!page) return;

    const books = analyticsGetBooks();
    const totals = analyticsGetTotals(books);
    const history = analyticsGetHistory();

    const dates = [];

    for (let i = analyticsPeriod - 1; i >= 0; i--) {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - i);
        dates.push(date);
    }

    const dailyWords = dates.map(date => ({
        date,
        words: Number(history[analyticsDateKey(date)] || 0)
    }));

    const recordedDays = dailyWords.filter(day => day.words > 0).length;
    const recordedWords = dailyWords.reduce(
        (sum, day) => sum + day.words,
        0
    );

    const average = recordedDays
        ? Math.round(recordedWords / recordedDays)
        : 0;

    document.getElementById("analytics-total-words").textContent =
        totals.words.toLocaleString();

    document.getElementById("analytics-total-chapters").textContent =
        totals.chapters.toLocaleString();

    document.getElementById("analytics-completed").textContent =
        totals.completed.toLocaleString();

    document.getElementById("analytics-average").textContent =
        average.toLocaleString();

    analyticsRenderChart(dailyWords);
    analyticsRenderGoal(history);
    analyticsRenderBooks(books);
    analyticsRenderMilestones(totals, books);
}

/* ACTIVITY CHART */

function analyticsRenderChart(days) {
    const chart = document.getElementById("analytics-chart");

    if (!chart) return;

    const max = Math.max(...days.map(day => day.words), 1);

    chart.innerHTML = days.map(day => {
        const height = day.words
            ? Math.max(4, (day.words / max) * 100)
            : 2;

        return `
            <div class="analytics-bar-column"
                 title="${day.words.toLocaleString()} words">
                <div class="analytics-bar" style="height:${height}%"></div>
                <small>${day.date.toLocaleDateString(undefined, {
                    weekday: "short"
                }).slice(0, 2)}</small>
            </div>
        `;
    }).join("");
}

/* DAILY GOAL */

function analyticsRenderGoal(history) {
    const goal = Math.max(
        1,
        Number(localStorage.getItem("velvetInkDailyGoal") || 500)
    );

    const today = analyticsDateKey(new Date());
    const written = Number(history[today] || 0);

    const percentage = Math.min(
        100,
        Math.round((written / goal) * 100)
    );

    document.getElementById("analytics-goal-summary").textContent =
        `${written.toLocaleString()} of ${goal.toLocaleString()} words today`;

    document.getElementById("analytics-goal-fill").style.width =
        `${percentage}%`;

    document.getElementById("analytics-goal-detail").textContent =
        percentage >= 100
            ? "✧ Daily writing goal achieved. Beautiful work!"
            : `${percentage}% completed. Keep going!`;
}

/* BOOK PROGRESS */

function analyticsRenderBooks(books) {
    const container = document.getElementById("analytics-books");

    if (!books.length) {
        container.innerHTML = `
            <div class="analytics-empty">
                Your first novel is waiting to be written.
            </div>
        `;
        return;
    }

    container.innerHTML = books.map(book => {
        const words = (book.chapters || []).reduce(
            (sum, chapter) =>
                sum + analyticsCountWords(chapter.content || ""),
            0
        );

        return `
            <div class="analytics-book-row">
                <strong>${analyticsEscape(book.title || "Untitled")}</strong>
                <span>${words.toLocaleString()} words</span>
            </div>
        `;
    }).join("");
}

/* AUTHOR MILESTONES */

function analyticsRenderMilestones(totals, books) {
    const milestones = [
        { label: "First novel created", achieved: books.length >= 1 },
        { label: "First chapter written", achieved: totals.words > 0 },
        { label: "1,000 words written", achieved: totals.words >= 1000 },
        { label: "10,000 words written", achieved: totals.words >= 10000 },
        { label: "50,000 words written", achieved: totals.words >= 50000 },
        { label: "First chapter completed", achieved: totals.completed >= 1 }
    ];

    document.getElementById("analytics-milestones").innerHTML =
        milestones.map(item => `
            <div class="analytics-milestone ${item.achieved ? "achieved" : ""}">
                <span>${item.achieved ? "✧" : "○"} ${item.label}</span>
                <strong>${item.achieved ? "Achieved" : "In progress"}</strong>
            </div>
        `).join("");
}

/* NAVIGATION */

function analyticsOpen() {
    analyticsBuildPage();

    if (typeof showVelvetPage === "function") {
        showVelvetPage("writing-analytics");
    } else {
        const page = document.getElementById("writing-analytics");
        if (page) page.hidden = false;
    }

    analyticsRender();
}

/* INITIALIZATION */

document.addEventListener("DOMContentLoaded", () => {
    analyticsBuildPage();

    document.addEventListener("input", event => {
        if (event.target.id === "writing-canvas") {
            analyticsRecordWriting();
        }
    });
});
