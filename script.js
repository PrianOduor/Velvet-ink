
/* =====================================================
   VELVET INK — MAIN APPLICATION ENGINE
===================================================== */


/* 1. APPLICATION STORAGE */

const STORAGE_KEY = "velvetInkBooks";

let books = (() => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Velvet Ink could not read the saved book library:", error);
        return [];
    }
})();

let activeBookId = null;


/* 2. GENERAL HELPERS */

function saveBooks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function showToast(message, type = "success") {

    const existing = document.querySelector(".toast");

    if (existing) existing.remove();

    const toast = document.createElement("div");

    toast.className = `toast ${type}`;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function generateId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
}

function getBookWords(book) {

    return (book.chapters || []).reduce((total, chapter) => {

        const text = chapter.content || "";

        const words = text.trim()
            ? text.trim().split(/\s+/).length
            : 0;

        return total + words;

    }, 0);
}


/* 3. OPENING ANIMATION */

document.addEventListener("DOMContentLoaded", () => {

    const intro = document.getElementById("intro-screen");
    const app = document.getElementById("velvet-app");

    setTimeout(() => {

        if (intro) intro.classList.add("hide-intro");

        if (app) app.classList.add("app-visible");

    }, 5800);

    initializeNavigation();

    initializeTheme();

    initializeBookSystem();

    updateDashboard();

});


/* 4. CENTRAL NAVIGATION SYSTEM */

function initializeNavigation() {

    const sidebar = document.getElementById("sidebar");
    const toggle = document.getElementById("sidebar-toggle");

    /*
       One delegated navigation handler controls every page,
       including pages created dynamically by feature modules.
    */

    document.addEventListener("click", event => {

        const link = event.target.closest(
            ".nav-link, .sidebar-navigation a, [data-page]"
        );

        if (!link) return;

        const href = link.getAttribute("href");

        const targetId =
            link.dataset.page ||
            (href && href.startsWith("#") ? href.slice(1) : null);

        if (!targetId) return;

        const target = document.getElementById(targetId);

        if (!target) return;

        event.preventDefault();

        showVelvetPage(targetId, link);

    });


    if (toggle && sidebar) {

        toggle.addEventListener("click", () => {

            sidebar.classList.toggle("open");

        });

    }

}


/*
   This is the only function that should control page visibility.
*/

function showVelvetPage(targetId, clickedLink = null) {

    const target = document.getElementById(targetId);

    if (!target) return false;


    document.querySelectorAll("#velvet-app main section").forEach(section => {

        section.hidden = section !== target;

        section.classList.toggle("active", section === target);

    });


    document.querySelectorAll(".nav-link").forEach(link => {

        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + targetId
        );

    });


    const activeLink = clickedLink ||
        document.querySelector('.nav-link[href="#' + targetId + '"]');

    const breadcrumb = document.querySelector(".breadcrumb");


    if (breadcrumb) {

        const label = activeLink
            ? activeLink.textContent.trim()
            : (target.querySelector("h1")?.textContent.trim() || targetId);

        breadcrumb.innerHTML =
            `My Universe <span>/</span> ${escapeHTML(label)}`;

    }


    document.getElementById("sidebar")?.classList.remove("open");


    /*
       Refresh the selected page when it opens.
    */

    if (targetId === "dashboard") {
        updateDashboard();
    }

    if (targetId === "library") {
        renderLibrary();
    }

    if (
        targetId === "writing-analytics" &&
        typeof analyticsRender === "function"
    ) {
        analyticsRender();
    }

    if (
        targetId === "author-planner" &&
        typeof plannerRender === "function"
    ) {
        plannerRender();
    }

    if (
        targetId === "ideas-vault" &&
        typeof ideasRender === "function"
    ) {
        ideasRender();
    }

    if (
        targetId === "publishing-manager" &&
        typeof publishingRender === "function"
    ) {
        publishingRender();
    }

    if (
        targetId === "achievements" &&
        typeof achievementRender === "function"
    ) {
        achievementRender();
    }

    if (
        targetId === "story-bible" &&
        typeof bibleRender === "function"
    ) {
        bibleRender();
    }

    if (
        targetId === "settings" &&
        typeof settingsFillFields === "function"
    ) {
        settingsFillFields();
    }

    return true;

}


/* 5. LIGHT AND DARK THEMES */

function initializeTheme() {

    const button = document.getElementById("theme-toggle");

    if (!button) return;

    const savedTheme = localStorage.getItem("velvetInkTheme");


    if (savedTheme === "light") {

        document.body.classList.add("light-theme");

        button.innerHTML = "☀ &nbsp; Switch Appearance";

    }


    button.addEventListener("click", () => {

        document.body.classList.toggle("light-theme");

        const isLight =
            document.body.classList.contains("light-theme");


        localStorage.setItem(
            "velvetInkTheme",
            isLight ? "light" : "dark"
        );


        button.innerHTML = isLight
            ? "☀ &nbsp; Switch Appearance"
            : "☾ &nbsp; Switch Appearance";

    });

}


/* 6. BOOK MANAGEMENT */

function initializeBookSystem() {

    createBookModal();

    const createButton =
        document.getElementById("create-book-button");

    const emptyButton =
        document.getElementById("empty-create-button");


    if (createButton) {
        createButton.addEventListener("click", openBookModal);
    }

    if (emptyButton) {
        emptyButton.addEventListener("click", openBookModal);
    }

}


/* 7. CREATE BOOK MODAL */

function createBookModal() {

    if (document.getElementById("book-modal")) return;


    const modal = document.createElement("div");

    modal.id = "book-modal";

    modal.className = "modal-overlay";


    modal.innerHTML = `

        <div class="modal-content">

            <h2>Create Your Story</h2>

            <p>Every masterpiece begins with a single idea.</p>

            <form id="book-form">

                <label>Book Title *</label>

                <input
                    type="text"
                    id="book-title"
                    placeholder="Give your story a name..."
                    required
                >


                <label>Subtitle</label>

                <input
                    type="text"
                    id="book-subtitle"
                    placeholder="An optional subtitle"
                >


                <label>Genre</label>

                <select id="book-genre">

                    <option value="Romance">Romance</option>
                    <option value="Fantasy">Fantasy</option>
                    <option value="Werewolf">Werewolf</option>
                    <option value="Mystery">Mystery</option>
                    <option value="Thriller">Thriller</option>
                    <option value="Science Fiction">Science Fiction</option>
                    <option value="Drama">Drama</option>
                    <option value="Dark Romance">Dark Romance</option>
                    <option value="Other">Other</option>

                </select>


                <label>Book Description</label>

                <textarea
                    id="book-description"
                    placeholder="Tell us what your story is about..."
                ></textarea>


                <label>Book Status</label>

                <select id="book-status">

                    <option>Planning</option>
                    <option selected>Writing</option>
                    <option>Editing</option>
                    <option>Completed</option>
                    <option>Published</option>
                    <option>On Hold</option>
                    <option>Archived</option>

                </select>


                <label>Word Count Goal</label>

                <input
                    type="number"
                    id="book-goal"
                    placeholder="e.g. 100000"
                    min="0"
                    value="100000"
                >


                <div class="modal-actions">

                    <button
                        type="button"
                        class="modal-close"
                        id="cancel-book"
                    >
                        Cancel
                    </button>

                    <button type="submit" class="primary-button">
                        Create Book
                    </button>

                </div>

            </form>

        </div>

    `;


    document.body.appendChild(modal);


    document.getElementById("cancel-book")
        .addEventListener("click", closeBookModal);


    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeBookModal();
        }

    });


    document.getElementById("book-form")
        .addEventListener("submit", event => {

            event.preventDefault();

            createBook();

        });

}


function openBookModal() {

    const modal = document.getElementById("book-modal");

    if (!modal) return;

    modal.classList.add("show");

    document.getElementById("book-title")?.focus();

}


function closeBookModal() {

    document.getElementById("book-modal")
        ?.classList.remove("show");

}


/* 8. SAVE A NEW BOOK */

function createBook() {

    const title =
        document.getElementById("book-title").value.trim();


    if (!title) {

        showToast("Please enter a book title.", "error");

        return;

    }


    const book = {

        id: generateId(),

        title,

        subtitle:
            document.getElementById("book-subtitle").value.trim(),

        genre:
            document.getElementById("book-genre").value,

        description:
            document.getElementById("book-description").value.trim(),

        status:
            document.getElementById("book-status").value,

        goal:
            Number(document.getElementById("book-goal").value) || 100000,

        chapters: [],

        createdAt: new Date().toISOString(),

        updatedAt: new Date().toISOString()

    };


    books.unshift(book);

    saveBooks();

    document.getElementById("book-form").reset();

    closeBookModal();

    updateDashboard();

    renderLibrary();

    showToast("Your new story has been created! ✧");

}


/* 9. DISPLAY BOOK LIBRARY */

function renderLibrary() {

    const container =
        document.getElementById("library-content");

    if (!container) return;


    container.innerHTML = `

        <div class="library-toolbar">

            <input
                type="search"
                id="book-search"
                placeholder="Search your stories..."
            >

            <select id="book-filter">

                <option value="All">All Books</option>
                <option>Planning</option>
                <option>Writing</option>
                <option>Editing</option>
                <option>Completed</option>
                <option>Published</option>
                <option>On Hold</option>
                <option>Archived</option>

            </select>

            <button class="primary-button" id="library-create">
                + New Book
            </button>

        </div>

        <div class="library-grid" id="library-grid"></div>

    `;


    document.getElementById("library-create")
        .addEventListener("click", openBookModal);


    document.getElementById("book-search")
        .addEventListener("input", filterBooks);


    document.getElementById("book-filter")
        .addEventListener("change", filterBooks);


    filterBooks();

}


function filterBooks() {

    const search =
        document.getElementById("book-search")?.value.toLowerCase() || "";

    const status =
        document.getElementById("book-filter")?.value || "All";


    const filtered = books.filter(book => {

        const title = String(book.title || "").toLowerCase();

        const genre = String(book.genre || "").toLowerCase();

        const matchesSearch =
            title.includes(search) || genre.includes(search);

        const matchesStatus =
            status === "All" || book.status === status;

        return matchesSearch && matchesStatus;

    });


    displayBooks(filtered);

}


/* 10. BOOK CARDS */

function displayBooks(list) {

    const grid = document.getElementById("library-grid");

    if (!grid) return;


    if (list.length === 0) {

        grid.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">✧</div>

                <h3>No stories found.</h3>

                <p>Create a new story or adjust your search.</p>

            </div>

        `;

        return;

    }


    grid.innerHTML = list.map(book => `

        <article class="project-card">

            <div class="project-cover">
                ${escapeHTML(book.title)}
            </div>

            <div class="project-info">

                <h3>${escapeHTML(book.title)}</h3>

                <p>
                    ${escapeHTML(book.genre || "Uncategorised")}
                    ·
                    ${escapeHTML(book.status || "Writing")}
                </p>

                <p>
                    ${getBookWords(book).toLocaleString()} words
                </p>

                <button data-action="open" data-id="${escapeHTML(book.id)}">
                    Open Workspace →
                </button>

                <button data-action="delete" data-id="${escapeHTML(book.id)}">
                    Delete
                </button>

            </div>

        </article>

    `).join("");


    grid.querySelectorAll("button").forEach(button => {

        button.addEventListener("click", () => {

            const id = button.dataset.id;

            if (button.dataset.action === "open") {
                openBookWorkspace(id);
            }

            if (button.dataset.action === "delete") {
                deleteBook(id);
            }

        });

    });

}


/* 11. DELETE BOOK */

function deleteBook(id) {

    const book = books.find(item => item.id === id);

    if (!book) return;


    const confirmed = confirm(
        `Are you sure you want to delete "${book.title}"?`
    );

    if (!confirmed) return;


    books = books.filter(item => item.id !== id);

    saveBooks();

    updateDashboard();

    renderLibrary();

    showToast("Book deleted.");

}


/* 12. OPEN BOOK WORKSPACE */

function openBookWorkspace(id) {

    const book = books.find(item => item.id === id);

    if (!book) return;


    activeBookId = id;

    showVelvetPage("writing-studio");


    const breadcrumb = document.querySelector(".breadcrumb");

    if (breadcrumb) {

        breadcrumb.innerHTML =
            `My Universe <span>/</span> ${escapeHTML(book.title)}`;

    }


    renderWritingStudio(book);

}


/* 13. INITIAL WRITING STUDIO SCREEN */

function renderWritingStudio(book) {

    const container =
        document.getElementById("writing-studio-content");

    if (!container || !book) return;


    container.innerHTML = `

        <div class="dashboard-card">

            <p class="eyebrow">
                ${escapeHTML(book.genre)}
            </p>

            <h2>${escapeHTML(book.title)}</h2>

            <p>
                ${escapeHTML(book.description || "Your story workspace is ready.")}
            </p>


            <div style="margin-top:25px">

                <h3 style="font-family:var(--serif);font-size:23px">
                    Your Chapters
                </h3>

                <p style="margin-top:8px;color:var(--muted)">
                    ${book.chapters.length} chapters created.
                </p>

            </div>


            <button
                class="primary-button"
                id="create-chapter"
                style="margin-top:20px"
            >
                + Create First Chapter
            </button>

        </div>


        <div id="chapter-list" style="margin-top:20px"></div>

    `;


    document.getElementById("create-chapter")
        .addEventListener("click", () => {

            const title = prompt("Enter your chapter title:");

            if (!title || !title.trim()) return;


            book.chapters.push({

                id: generateId(),

                title: title.trim(),

                content: "",

                createdAt: new Date().toISOString()

            });


            book.updatedAt = new Date().toISOString();

            saveBooks();

            renderWritingStudio(book);

            updateDashboard();

            showToast("Chapter created successfully!");

        });


    const list = document.getElementById("chapter-list");

    if (book.chapters.length === 0) return;


    list.innerHTML = book.chapters.map((chapter, index) => `

        <div class="dashboard-card" style="margin-bottom:12px">

            <p class="eyebrow">
                CHAPTER ${index + 1}
            </p>

            <h2>${escapeHTML(chapter.title)}</h2>

            <p>
                ${(chapter.content || "").trim().length} characters
            </p>

        </div>

    `).join("");

}


/* 14. UPDATE DASHBOARD STATISTICS */

function updateDashboard() {

    const totalBooks = books.length;


    const totalChapters = books.reduce(
        (total, book) => total + (book.chapters || []).length,
        0
    );


    const totalWords = books.reduce(
        (total, book) => total + getBookWords(book),
        0
    );


    const booksElement = document.getElementById("total-books");

    const wordsElement = document.getElementById("total-words");

    const chaptersElement = document.getElementById("total-chapters");

    const streakElement = document.getElementById("writing-streak");


    if (booksElement) {
        booksElement.textContent = totalBooks.toLocaleString();
    }

    if (wordsElement) {
        wordsElement.textContent = totalWords.toLocaleString();
    }

    if (chaptersElement) {
        chaptersElement.textContent = totalChapters.toLocaleString();
    }

    if (streakElement) {
        streakElement.textContent = "0";
    }


    renderRecentProjects();

}


/* 15. RECENT PROJECTS */

function renderRecentProjects() {

    const container =
        document.getElementById("recent-projects");

    if (!container) return;


    const recent = books.slice(0, 3);


    if (recent.length === 0) {

        container.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">✧</div>

                <h3>Your literary universe awaits.</h3>

                <p>
                    Create your first book and begin building
                    a world of your own.
                </p>

                <button
                    class="secondary-button"
                    id="empty-create-button"
                >
                    Create Your First Story
                </button>

            </div>

        `;


        document.getElementById("empty-create-button")
            .addEventListener("click", openBookModal);

        return;

    }


    container.innerHTML = recent.map(book => `

        <div class="project-card">

            <div class="project-cover">
                ${escapeHTML(book.title)}
            </div>

            <div class="project-info">

                <h3>${escapeHTML(book.title)}</h3>

                <p>
                    ${escapeHTML(book.genre || "Uncategorised")}
                    ·
                    ${escapeHTML(book.status || "Writing")}
                </p>

                <p>
                    ${getBookWords(book).toLocaleString()} words
                </p>

                <button data-open-book="${escapeHTML(book.id)}">
                    Continue Writing →
                </button>

            </div>

        </div>

    `).join("");


    container.querySelectorAll("[data-open-book]")
        .forEach(button => {

            button.addEventListener("click", () => {

                openBookWorkspace(button.dataset.openBook);

            });

        });

}


/* 16. SAFE TEXT DISPLAY */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[character]);

}


/* 17. NOTIFICATION BUTTON */

document.addEventListener("DOMContentLoaded", () => {

    const notificationButton =
        document.getElementById("notification-button");

    if (!notificationButton) return;


    notificationButton.addEventListener("click", () => {

        showToast("You're all caught up, beautiful author. ✧");

    });

});


/* =====================================================
   END OF VELVET INK FOUNDATION
===================================================== */
