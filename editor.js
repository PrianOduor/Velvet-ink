
/* ============================================
   VELVET INK — WRITING ENGINE
============================================ */

let editorBook = null;
let editorChapterId = null;
let editorSaveTimer = null;
let editorHistoryTimer = null;
let editorLastSnapshot = "";
let editorSearch = "";


/* 1. INITIALIZE THE WRITING STUDIO */

function renderWritingStudio(book) {

    editorBook = book;

    if (!Array.isArray(book.chapters)) {
        book.chapters = [];
    }

    if (book.chapters.length === 0) {

        const firstChapter = {
            id: editorCreateId(),
            title: "Chapter One",
            content: "",
            notes: "",
            goal: 2000,
            completed: false,
            history: [],
            createdAt: new Date().toISOString()
        };

        book.chapters.push(firstChapter);
    }

    if (!editorChapterId ||
        !book.chapters.some(c => c.id === editorChapterId)) {

        editorChapterId = book.chapters[0].id;
    }

    editorSaveBook();
    editorBuildInterface();
}


/* 2. HELPERS */

function editorCreateId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}

function editorGetChapter() {

    return editorBook.chapters.find(
        chapter => chapter.id === editorChapterId
    );
}

function editorSaveBook() {

    const index = books.findIndex(
        item => item.id === editorBook.id
    );

    if (index === -1) return;

    books[index] = editorBook;

    editorBook.updatedAt = new Date().toISOString();

    saveBooks();
    updateDashboard();
}

function editorEscape(value) {
    return escapeHTML(value || "");
}

function editorWordCount(text) {

    return text.trim()
        ? text.trim().split(/\s+/).length
        : 0;
}


/* 3. BUILD INTERFACE */

function editorBuildInterface() {

    const container = document.getElementById(
        "writing-studio-content"
    );

    if (!container || !editorBook) return;

    container.innerHTML = `

        <div class="editor-workspace">

            <aside class="editor-sidebar">

                <div class="editor-sidebar-header">

                    <h3>Chapters</h3>

                    <button class="editor-add-chapter"
                        id="editor-add-chapter">+</button>

                </div>

                <input
                    type="search"
                    class="chapter-search"
                    id="chapter-search"
                    placeholder="Search chapters..."
                >

                <div class="chapter-list" id="chapter-list"></div>

                <div class="editor-sidebar-footer">
                    ${editorBook.chapters.length} chapters in this book
                </div>

            </aside>


            <div>

                <main class="editor-main">

                    <div class="editor-top">

                        <div class="editor-book-info">

                            <h2>${editorEscape(editorBook.title)}</h2>

                            <p>${editorEscape(editorBook.genre)} · Velvet Ink Writing Studio</p>

                        </div>

                        <div class="editor-actions">

                            <span class="editor-status" id="editor-status">
                                Saved
                            </span>

                            <button class="editor-action"
                                id="editor-undo">↶ Undo</button>

                            <button class="editor-action"
                                id="editor-redo">↷ Redo</button>

                            <button class="editor-action"
                                id="editor-focus">⛶ Focus</button>

                            <button class="editor-action save-button"
                                id="editor-save">Save</button>

                        </div>

                    </div>


                    <div class="editor-chapter-heading">

                        <input
                            type="text"
                            id="chapter-title"
                            placeholder="Chapter title..."
                        >

                        <p class="editor-chapter-subtitle">
                            Your words deserve a beautiful space.
                        </p>

                    </div>


                    <div class="editor-toolbar">

                        <button data-command="bold"><b>B</b></button>
                        <button data-command="italic"><i>I</i></button>
                        <button data-command="underline"><u>U</u></button>

                        <span class="toolbar-divider"></span>

                        <button data-command="formatBlock"
                            data-value="h2">Heading</button>

                        <button data-command="formatBlock"
                            data-value="p">Paragraph</button>

                        <button data-command="formatBlock"
                            data-value="blockquote">Quote</button>

                        <span class="toolbar-divider"></span>

                        <button data-command="insertUnorderedList">• List</button>

                        <button data-command="justifyLeft">Left</button>

                        <button data-command="justifyCenter">Center</button>

                        <span class="toolbar-divider"></span>

                        <select id="editor-font">

                            <option value="'Cormorant Garamond', serif">
                                Cormorant
                            </option>

                            <option value="Georgia, serif">
                                Georgia
                            </option>

                            <option value="'Times New Roman', serif">
                                Times New Roman
                            </option>

                            <option value="'DM Sans', sans-serif">
                                DM Sans
                            </option>

                        </select>

                        <select id="editor-size">

                            <option value="16">16px</option>
                            <option value="17">17px</option>
                            <option value="18">18px</option>
                            <option value="19" selected>19px</option>
                            <option value="20">20px</option>
                            <option value="21">21px</option>
                            <option value="22">22px</option>
                            <option value="24">24px</option>

                        </select>

                        <select id="editor-spacing">

                            <option value="1.5">1.5 spacing</option>
                            <option value="1.7">1.7 spacing</option>
                            <option value="1.9" selected>1.9 spacing</option>
                            <option value="2.1">2.1 spacing</option>

                        </select>

                    </div>


                    <div class="editor-writing-area">

                        <div
                            class="writing-canvas"
                            id="writing-canvas"
                            contenteditable="true"
                            spellcheck="true"
                        ></div>

                    </div>


                    <div class="editor-footer">

                        <div class="editor-counters">

                            <span>
                                Words:
                                <strong id="chapter-words">0</strong>
                            </span>

                            <span>
                                Characters:
                                <strong id="chapter-characters">0</strong>
                            </span>

                            <span>
                                Paragraphs:
                                <strong id="chapter-paragraphs">0</strong>
                            </span>

                        </div>

                        <span id="chapter-goal-progress">
                            Goal: 0 / 2000
                        </span>

                    </div>

                </main>


                <section class="editor-details">

                    <div class="editor-details-header">

                        <h3>Chapter Details</h3>

                    </div>

                    <label for="chapter-notes">
                        Private Chapter Notes
                    </label>

                    <textarea
                        id="chapter-notes"
                        placeholder="Record important scenes, reminders and ideas..."
                    ></textarea>


                    <label for="chapter-goal">
                        Chapter Word Goal
                    </label>

                    <input
                        type="number"
                        id="chapter-goal"
                        min="0"
                        value="2000"
                    >


                    <div class="editor-tools-row">

                        <button id="chapter-complete">
                            ✓ Mark Complete
                        </button>

                        <button id="chapter-duplicate">
                            Duplicate
                        </button>

                        <button id="chapter-move-up">
                            ↑ Move Up
                        </button>

                        <button id="chapter-move-down">
                            ↓ Move Down
                        </button>

                        <button id="chapter-delete">
                            Delete Chapter
                        </button>

                    </div>

                </section>

            </div>

        </div>

    `;

    editorRenderChapterList();
    editorLoadChapter();
    editorAttachEvents();
}


/* 4. CHAPTER LIST */

function editorRenderChapterList() {

    const list = document.getElementById("chapter-list");

    if (!list) return;

    const filtered = editorBook.chapters.filter(chapter =>
        chapter.title.toLowerCase().includes(editorSearch.toLowerCase())
    );

    if (!filtered.length) {

        list.innerHTML = `
            <p style="color:var(--muted);font-size:11px;padding:12px">
                No chapters found.
            </p>
        `;

        return;
    }

    list.innerHTML = filtered.map((chapter, index) => {

        const actualIndex = editorBook.chapters.findIndex(
            item => item.id === chapter.id
        );

        const words = editorWordCount(
            document.createElement("div").innerHTML = chapter.content || ""
        );

        return `

            <div class="chapter-item ${
                chapter.id === editorChapterId ? "active" : ""
            }" data-id="${editorEscape(chapter.id)}">

                <strong>
                    ${actualIndex + 1}. ${editorEscape(chapter.title)}
                </strong>

                <span>
                    ${chapter.completed ? "✓ Completed" : "In progress"}
                </span>

            </div>

        `;

    }).join("");

    list.querySelectorAll(".chapter-item").forEach(item => {

        item.addEventListener("click", () => {

            editorSaveCurrentChapter();

            editorChapterId = item.dataset.id;

            editorLoadChapter();
            editorRenderChapterList();

        });

    });
}


/* 5. LOAD CHAPTER */

function editorLoadChapter() {

    const chapter = editorGetChapter();

    if (!chapter) return;

    document.getElementById("chapter-title").value =
        chapter.title || "";

    document.getElementById("writing-canvas").innerHTML =
        chapter.content || "";

    document.getElementById("chapter-notes").value =
        chapter.notes || "";

    document.getElementById("chapter-goal").value =
        chapter.goal || 2000;

    editorLastSnapshot = chapter.content || "";

    editorUpdateCounters();

    const completeButton =
        document.getElementById("chapter-complete");

    completeButton.textContent = chapter.completed
        ? "✓ Completed — Mark Incomplete"
        : "✓ Mark Complete";

    document.getElementById("editor-status").textContent = "Saved";
}


/* 6. CREATE CHAPTER */

function editorAddChapter() {

    editorSaveCurrentChapter();

    const number = editorBook.chapters.length + 1;

    const chapter = {

        id: editorCreateId(),

        title: `Chapter ${number}`,

        content: "",

        notes: "",

        goal: 2000,

        completed: false,

        history: [],

        createdAt: new Date().toISOString()

    };

    editorBook.chapters.push(chapter);

    editorChapterId = chapter.id;

    editorSaveBook();

    editorRenderChapterList();

    editorLoadChapter();

    showToast("New chapter created. ✧");
}


/* 7. SAVE CURRENT CHAPTER */

function editorSaveCurrentChapter() {

    if (!editorBook || !editorChapterId) return;

    const chapter = editorGetChapter();

    if (!chapter) return;

    const title = document.getElementById("chapter-title");

    const canvas = document.getElementById("writing-canvas");

    const notes = document.getElementById("chapter-notes");

    const goal = document.getElementById("chapter-goal");

    if (!canvas) return;

    chapter.title = title.value.trim() || "Untitled Chapter";

    chapter.content = canvas.innerHTML;

    chapter.notes = notes.value;

    chapter.goal = Number(goal.value) || 2000;

    chapter.updatedAt = new Date().toISOString();

    editorSaveBook();

    editorLastSnapshot = chapter.content;

    editorRenderChapterList();

    document.getElementById("editor-status").textContent = "Saved";

    editorUpdateCounters();
}


/* 8. AUTO SAVE */

function editorScheduleSave() {

    document.getElementById("editor-status").textContent =
        "Saving...";

    clearTimeout(editorSaveTimer);

    editorSaveTimer = setTimeout(() => {

        editorSaveCurrentChapter();

    }, 900);
}


/* 9. WORD COUNTERS */

function editorUpdateCounters() {

    const canvas = document.getElementById("writing-canvas");

    if (!canvas) return;

    const text = canvas.innerText || "";

    const words = editorWordCount(text);

    const characters = text.length;

    const paragraphs = text.trim()
        ? text.split(/\n+/).filter(p => p.trim()).length
        : 0;

    document.getElementById("chapter-words").textContent =
        words.toLocaleString();

    document.getElementById("chapter-characters").textContent =
        characters.toLocaleString();

    document.getElementById("chapter-paragraphs").textContent =
        paragraphs.toLocaleString();

    const chapter = editorGetChapter();

    const goal = Number(chapter.goal) || 2000;

    document.getElementById("chapter-goal-progress").textContent =
        `Goal: ${words.toLocaleString()} / ${goal.toLocaleString()}`;
}


/* 10. TOOLBAR */

function editorRunCommand(command, value = null) {

    document.getElementById("writing-canvas").focus();

    if (command === "formatBlock") {

        document.execCommand(
            "formatBlock",
            false,
            value
        );

    } else {

        document.execCommand(
            command,
            false,
            value
        );

    }

    editorScheduleSave();
}


/* 11. DUPLICATE CHAPTER */

function editorDuplicateChapter() {

    editorSaveCurrentChapter();

    const chapter = editorGetChapter();

    const copy = JSON.parse(JSON.stringify(chapter));

    copy.id = editorCreateId();

    copy.title += " (Copy)";

    copy.completed = false;

    copy.createdAt = new Date().toISOString();

    copy.history = [];

    editorBook.chapters.splice(
        editorBook.chapters.indexOf(chapter) + 1,
        0,
        copy
    );

    editorChapterId = copy.id;

    editorSaveBook();

    editorBuildInterface();

    showToast("Chapter duplicated.");
}


/* 12. DELETE CHAPTER */

function editorDeleteChapter() {

    if (editorBook.chapters.length <= 1) {

        showToast("Keep at least one chapter in your book.", "error");

        return;
    }

    const chapter = editorGetChapter();

    if (!confirm(`Delete "${chapter.title}" permanently?`)) return;

    editorBook.chapters = editorBook.chapters.filter(
        item => item.id !== editorChapterId
    );

    editorChapterId = editorBook.chapters[0].id;

    editorSaveBook();

    editorBuildInterface();

    showToast("Chapter deleted.");
}


/* 13. REORDER CHAPTERS */

function editorMoveChapter(direction) {

    editorSaveCurrentChapter();

    const index = editorBook.chapters.findIndex(
        chapter => chapter.id === editorChapterId
    );

    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= editorBook.chapters.length) return;

    const chapters = editorBook.chapters;

    [chapters[index], chapters[newIndex]] =
        [chapters[newIndex], chapters[index]];

    editorSaveBook();

    editorRenderChapterList();

    showToast("Chapter order updated.");
}


/* 14. COMPLETION STATUS */

function editorToggleComplete() {

    const chapter = editorGetChapter();

    chapter.completed = !chapter.completed;

    editorSaveBook();

    editorLoadChapter();

    editorRenderChapterList();

    showToast(
        chapter.completed
            ? "Chapter completed! Congratulations. ✧"
            : "Chapter marked as incomplete."
    );
}


/* 15. REVISION HISTORY */

function editorSaveRevision() {

    const chapter = editorGetChapter();

    const canvas = document.getElementById("writing-canvas");

    if (!chapter || !canvas) return;

    const current = canvas.innerHTML;

    if (current === editorLastSnapshot) return;

    if (!Array.isArray(chapter.history)) {
        chapter.history = [];
    }

    chapter.history.push({
        content: current,
        savedAt: new Date().toISOString()
    });

    if (chapter.history.length > 30) {
        chapter.history.shift();
    }

    chapter.content = current;

    editorLastSnapshot = current;

    editorSaveBook();
}


/* 16. UNDO AND REDO */

function editorUndo() {

    document.getElementById("writing-canvas").focus();

    document.execCommand("undo");

    editorScheduleSave();
}

function editorRedo() {

    document.getElementById("writing-canvas").focus();

    document.execCommand("redo");

    editorScheduleSave();
}


/* 17. EVENT LISTENERS */

function editorAttachEvents() {

    document.getElementById("editor-add-chapter")
        .addEventListener("click", editorAddChapter);

    document.getElementById("chapter-search")
        .addEventListener("input", event => {

            editorSearch = event.target.value;

            editorRenderChapterList();

        });

    const canvas = document.getElementById("writing-canvas");

    canvas.addEventListener("input", () => {

        editorUpdateCounters();

        editorScheduleSave();

    });

    document.getElementById("chapter-title")
        .addEventListener("input", () => {

            editorScheduleSave();

        });

    document.getElementById("chapter-notes")
        .addEventListener("input", editorScheduleSave);

    document.getElementById("chapter-goal")
        .addEventListener("input", () => {

            editorUpdateCounters();

            editorScheduleSave();

        });

    document.getElementById("editor-save")
        .addEventListener("click", () => {

            clearTimeout(editorSaveTimer);

            editorSaveCurrentChapter();

            showToast("Your writing has been saved. ✧");

        });

    document.getElementById("editor-undo")
        .addEventListener("click", editorUndo);

    document.getElementById("editor-redo")
        .addEventListener("click", editorRedo);

    document.getElementById("editor-focus")
        .addEventListener("click", () => {

            document.body.classList.toggle("focus-mode");

        });

    document.getElementById("chapter-duplicate")
        .addEventListener("click", editorDuplicateChapter);

    document.getElementById("chapter-delete")
        .addEventListener("click", editorDeleteChapter);

    document.getElementById("chapter-move-up")
        .addEventListener("click", () => editorMoveChapter(-1));

    document.getElementById("chapter-move-down")
        .addEventListener("click", () => editorMoveChapter(1));

    document.getElementById("chapter-complete")
        .addEventListener("click", editorToggleComplete);

    document.querySelectorAll(".editor-toolbar button")
        .forEach(button => {

            button.addEventListener("mousedown", event => {
                event.preventDefault();
            });

            button.addEventListener("click", () => {

                editorRunCommand(
                    button.dataset.command,
                    button.dataset.value || null
                );

            });

        });

    document.getElementById("editor-font")
        .addEventListener("change", event => {

            canvas.style.fontFamily = event.target.value;

        });

    document.getElementById("editor-size")
        .addEventListener("change", event => {

            canvas.style.fontSize = event.target.value + "px";

        });

    document.getElementById("editor-spacing")
        .addEventListener("change", event => {

            canvas.style.lineHeight = event.target.value;

        });

    clearInterval(editorHistoryTimer);

    editorHistoryTimer = setInterval(() => {

        if (document.getElementById("writing-canvas")) {
            editorSaveRevision();
        }

    }, 30000);
}


/* ============================================
   END OF VELVET INK WRITING ENGINE
============================================ */
