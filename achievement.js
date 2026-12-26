
/* =========================================
   VELVET INK — ACHIEVEMENTS
========================================= */

const VELVET_ACHIEVEMENTS = [
    {
        id: "first-words",
        icon: "✒️",
        title: "The First Ink",
        description: "Write your first 100 words.",
        type: "words",
        target: 100
    },
    {
        id: "one-k",
        icon: "🌙",
        title: "Finding Your Voice",
        description: "Write 1,000 words.",
        type: "words",
        target: 1000
    },
    {
        id: "five-k",
        icon: "🦋",
        title: "The Story Awakens",
        description: "Write 5,000 words.",
        type: "words",
        target: 5000
    },
    {
        id: "ten-k",
        icon: "💎",
        title: "Ink Royalty",
        description: "Write 10,000 words.",
        type: "words",
        target: 10000
    },
    {
        id: "twenty-five-k",
        icon: "🌹",
        title: "The Rising Author",
        description: "Write 25,000 words.",
        type: "words",
        target: 25000
    },
    {
        id: "fifty-k",
        icon: "👑",
        title: "The Novelist",
        description: "Write 50,000 words.",
        type: "words",
        target: 50000
    },
    {
        id: "hundred-k",
        icon: "🏆",
        title: "A Universe in Ink",
        description: "Write 100,000 words.",
        type: "words",
        target: 100000
    },
    {
        id: "first-chapter",
        icon: "📖",
        title: "Chapter One",
        description: "Create your first chapter.",
        type: "chapters",
        target: 1
    },
    {
        id: "five-chapters",
        icon: "📚",
        title: "Turning Pages",
        description: "Create five chapters.",
        type: "chapters",
        target: 5
    },
    {
        id: "ten-chapters",
        icon: "🌟",
        title: "The Storyteller",
        description: "Create ten chapters.",
        type: "chapters",
        target: 10
    },
    {
        id: "first-book",
        icon: "🖋️",
        title: "A World of Your Own",
        description: "Create your first novel.",
        type: "books",
        target: 1
    },
    {
        id: "three-books",
        icon: "💜",
        title: "The Dream Collector",
        description: "Create three novels.",
        type: "books",
        target: 3
    }
];

function achievementGetStats() {
    const books = JSON.parse(
        localStorage.getItem("velvetInkBooks") || "[]"
    );

    let words = 0;
    let chapters = 0;

    books.forEach(book => {
        (book.chapters || []).forEach(chapter => {
            const content = chapter.content || "";
            const plainText = content.replace(/<[^>]*>/g, " ");
            const count = plainText.trim()
                ? plainText.trim().split(/\s+/).length
                : 0;

            words += count;
            chapters++;
        });
    });

    return {
        words,
        chapters,
        books: books.length
    };
}

function achievementRender() {
    const grid = document.getElementById("achievement-grid");
    if (!grid) return;

    const stats = achievementGetStats();

    const unlocked = VELVET_ACHIEVEMENTS.filter(item =>
        stats[item.type] >= item.target
    );

    const percentage = Math.round(
        unlocked.length / VELVET_ACHIEVEMENTS.length * 100
    );

    document.getElementById("achievement-unlocked").textContent =
        unlocked.length;

    document.getElementById("achievement-total").textContent =
        VELVET_ACHIEVEMENTS.length;

    document.getElementById("achievement-words").textContent =
        stats.words.toLocaleString();

    document.getElementById("achievement-progress").style.width =
        percentage + "%";

    document.getElementById("achievement-progress-label").textContent =
        percentage + "% of achievements unlocked";

    grid.innerHTML = VELVET_ACHIEVEMENTS.map(item => {
        const isUnlocked = stats[item.type] >= item.target;

        return `
            <article class="achievement-card ${isUnlocked ? "unlocked" : ""}">
                <div class="achievement-icon">${item.icon}</div>
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <span class="achievement-state">
                    ${isUnlocked ? "✦ Unlocked" : "Still to discover"}
                </span>
            </article>
        `;
    }).join("");
}

function achievementCreatePage() {
    if (document.getElementById("achievements")) return;

    const main = document.querySelector("main") ||
                 document.querySelector(".main-content");

    if (!main) return;

    const section = document.createElement("section");
    section.id = "achievements";
    section.className = "achievements-page";
    section.hidden = true;

    section.innerHTML = `
        <div class="achievements-heading">
            <h1>Your Author Achievements ✦</h1>
            <p>Every word you write brings you closer to the author you're becoming.</p>
        </div>

        <div class="achievement-hero">
            <h2>Your journey in ink</h2>
            <p id="achievement-progress-label">0% of achievements unlocked</p>
            <div class="achievement-hero-progress">
                <div id="achievement-progress" style="width:0%"></div>
            </div>
        </div>

        <div class="achievement-summary">
            <div class="achievement-summary-card">
                <span>Achievements unlocked</span>
                <strong id="achievement-unlocked">0</strong>
            </div>

            <div class="achievement-summary-card">
                <span>Total achievements</span>
                <strong id="achievement-total">12</strong>
            </div>

            <div class="achievement-summary-card">
                <span>Words written</span>
                <strong id="achievement-words">0</strong>
            </div>
        </div>

        <h2 class="achievement-section-title">Your milestones</h2>

        <div class="achievement-grid" id="achievement-grid"></div>

        <p class="achievement-empty-note">
            Keep writing. Your next milestone is waiting for you.
        </p>
    `;

    main.appendChild(section);
    achievementRender();
}

function achievementOpen() {
    document.querySelectorAll("main > section, .main-content > section").forEach(section => {
        section.hidden = true;
    });

    const page = document.getElementById("achievements");
    if (page) page.hidden = false;

    document.querySelectorAll(".sidebar a").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#achievements"
        );
    });

    achievementRender();
}

document.addEventListener("DOMContentLoaded", () => {
    achievementCreatePage();

    const link = document.querySelector('.sidebar a[href="#achievements"]');

    if (link) {
        link.addEventListener("click", event => {
            event.preventDefault();
            achievementOpen();
        });
    }
});

window.addEventListener("storage", achievementRender);
