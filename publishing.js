
/* =========================================
   VELVET INK — PUBLISHING MANAGER
========================================= */

const PUBLISHING_KEY = "velvetInkPublishing";

let publishingRecords = JSON.parse(
    localStorage.getItem(PUBLISHING_KEY) || "[]"
);

function publishingSave() {
    localStorage.setItem(
        PUBLISHING_KEY,
        JSON.stringify(publishingRecords)
    );
}

function publishingEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function publishingCreatePage() {
    if (document.getElementById("publishing-manager")) return;

    const main = document.querySelector("main") ||
                 document.querySelector(".main-content");

    if (!main) return;

    const section = document.createElement("section");
    section.id = "publishing-manager";
    section.className = "publishing-page";
    section.hidden = true;

    section.innerHTML = `
        <div class="publishing-heading">
            <h1>Publishing Manager ✦</h1>
            <p>From your manuscript to the world. Keep every publishing detail organized.</p>
        </div>

        <div class="publishing-overview">
            <div class="publishing-stat">
                <span>Publishing Projects</span>
                <strong id="publishing-total">0</strong>
            </div>
            <div class="publishing-stat">
                <span>Ready to Publish</span>
                <strong id="publishing-ready">0</strong>
            </div>
            <div class="publishing-stat">
                <span>Published</span>
                <strong id="publishing-published">0</strong>
            </div>
            <div class="publishing-stat">
                <span>Platforms Used</span>
                <strong id="publishing-platforms">0</strong>
            </div>
        </div>

        <div class="publishing-toolbar">
            <input
                type="search"
                id="publishing-search"
                placeholder="Search your publishing projects..."
            >

            <select id="publishing-filter">
                <option value="all">All statuses</option>
                <option value="Planning">Planning</option>
                <option value="Preparing">Preparing</option>
                <option value="Ready to Publish">Ready to Publish</option>
                <option value="Published">Published</option>
                <option value="On Hold">On Hold</option>
            </select>

            <button class="publishing-button" id="publishing-add">
                + Add Publishing Project
            </button>
        </div>

        <div id="publishing-grid" class="publishing-grid"></div>

        <div class="publishing-modal" id="publishing-modal">
            <div class="publishing-modal-content">
                <h2 id="publishing-modal-title">New Publishing Project</h2>

                <form id="publishing-form">
                    <input type="hidden" id="publishing-id">

                    <div class="publishing-form-grid">

                        <div class="publishing-form-group full">
                            <label>Novel title *</label>
                            <input id="publishing-title" required maxlength="120"
                                placeholder="Enter your novel title">
                        </div>

                        <div class="publishing-form-group">
                            <label>Publishing platform</label>
                            <select id="publishing-platform">
                                <option>GoodNovel</option>
                                <option>Dreame</option>
                                <option>Wattpad</option>
                                <option>Inkitt</option>
                                <option>Amazon KDP</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div class="publishing-form-group">
                            <label>Project status</label>
                            <select id="publishing-status">
                                <option>Planning</option>
                                <option>Preparing</option>
                                <option>Ready to Publish</option>
                                <option>Published</option>
                                <option>On Hold</option>
                            </select>
                        </div>

                        <div class="publishing-form-group">
                            <label>Current word count</label>
                            <input type="number" id="publishing-words"
                                min="0" value="0">
                        </div>

                        <div class="publishing-form-group">
                            <label>Target word count</label>
                            <input type="number" id="publishing-target"
                                min="0" value="50000">
                        </div>

                        <div class="publishing-form-group">
                            <label>Uploaded chapters</label>
                            <input type="number" id="publishing-uploaded"
                                min="0" value="0">
                        </div>

                        <div class="publishing-form-group">
                            <label>Planned chapters</label>
                            <input type="number" id="publishing-chapters"
                                min="0" value="50">
                        </div>

                        <div class="publishing-form-group">
                            <label>Contract status</label>
                            <select id="publishing-contract">
                                <option>Not approached</option>
                                <option>Under consideration</option>
                                <option>Offered</option>
                                <option>Under review</option>
                                <option>Signed</option>
                                <option>Declined</option>
                                <option>Not applicable</option>
                            </select>
                        </div>

                        <div class="publishing-form-group">
                            <label>Target launch date</label>
                            <input type="date" id="publishing-date">
                        </div>

                        <div class="publishing-form-group full">
                            <label>Publishing page / book link (optional)</label>
                            <input type="url" id="publishing-link"
                                placeholder="https://...">
                        </div>

                        <div class="publishing-form-group full">
                            <label>Notes</label>
                            <textarea id="publishing-notes"
                                placeholder="Add contract notes, submission details, launch plans..."></textarea>
                        </div>

                    </div>

                    <div class="publishing-form-actions">
                        <button type="button" class="publishing-cancel"
                            id="publishing-cancel">Cancel</button>
                        <button type="submit" class="publishing-button">
                            Save Project
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    main.appendChild(section);

    document.getElementById("publishing-add").addEventListener("click", () => {
        publishingOpenModal();
    });

    document.getElementById("publishing-cancel").addEventListener("click", () => {
        publishingCloseModal();
    });

    document.getElementById("publishing-modal").addEventListener("click", event => {
        if (event.target.id === "publishing-modal") {
            publishingCloseModal();
        }
    });

    document.getElementById("publishing-form").addEventListener("submit", event => {
        event.preventDefault();
        publishingSubmit();
    });

    document.getElementById("publishing-search").addEventListener("input", publishingRender);
    document.getElementById("publishing-filter").addEventListener("change", publishingRender);

    publishingRender();
}

function publishingOpenModal(id = null) {
    const form = document.getElementById("publishing-form");
    form.reset();

    document.getElementById("publishing-id").value = "";
    document.getElementById("publishing-modal-title").textContent =
        id ? "Edit Publishing Project" : "New Publishing Project";

    if (id) {
        const record = publishingRecords.find(item => item.id === id);
        if (!record) return;

        document.getElementById("publishing-id").value = record.id;

        const fields = {
            "publishing-title": record.title,
            "publishing-platform": record.platform,
            "publishing-status": record.status,
            "publishing-words": record.words,
            "publishing-target": record.target,
            "publishing-uploaded": record.uploaded,
            "publishing-chapters": record.chapters,
            "publishing-contract": record.contract,
            "publishing-date": record.date,
            "publishing-link": record.link,
            "publishing-notes": record.notes
        };

        Object.entries(fields).forEach(([field, value]) => {
            document.getElementById(field).value = value ?? "";
        });
    }

    document.getElementById("publishing-modal").classList.add("active");
}

function publishingCloseModal() {
    document.getElementById("publishing-modal").classList.remove("active");
}

function publishingSubmit() {
    const id = document.getElementById("publishing-id").value;

    const record = {
        id: id || Date.now().toString(),
        title: document.getElementById("publishing-title").value.trim(),
        platform: document.getElementById("publishing-platform").value,
        status: document.getElementById("publishing-status").value,
        words: Math.max(0, Number(document.getElementById("publishing-words").value) || 0),
        target: Math.max(0, Number(document.getElementById("publishing-target").value) || 0),
        uploaded: Math.max(0, Number(document.getElementById("publishing-uploaded").value) || 0),
        chapters: Math.max(0, Number(document.getElementById("publishing-chapters").value) || 0),
        contract: document.getElementById("publishing-contract").value,
        date: document.getElementById("publishing-date").value,
        link: document.getElementById("publishing-link").value.trim(),
        notes: document.getElementById("publishing-notes").value.trim()
    };

    if (id) {
        publishingRecords = publishingRecords.map(item =>
            item.id === id ? record : item
        );
    } else {
        publishingRecords.push(record);
    }

    publishingSave();
    publishingCloseModal();
    publishingRender();
}

function publishingRender() {
    const grid = document.getElementById("publishing-grid");
    if (!grid) return;

    const search = document.getElementById("publishing-search").value.toLowerCase();
    const filter = document.getElementById("publishing-filter").value;

    const filtered = publishingRecords.filter(record => {
        const matchesSearch =
            record.title.toLowerCase().includes(search) ||
            record.platform.toLowerCase().includes(search);

        const matchesStatus = filter === "all" || record.status === filter;

        return matchesSearch && matchesStatus;
    });

    document.getElementById("publishing-total").textContent = publishingRecords.length;

    document.getElementById("publishing-ready").textContent =
        publishingRecords.filter(item => item.status === "Ready to Publish").length;

    document.getElementById("publishing-published").textContent =
        publishingRecords.filter(item => item.status === "Published").length;

    document.getElementById("publishing-platforms").textContent =
        new Set(publishingRecords.map(item => item.platform)).size;

    if (!filtered.length) {
        grid.innerHTML = `
            <div class="publishing-empty" style="grid-column:1/-1">
                <h3>Your publishing journey starts here ✦</h3>
                <p>Add a novel to track its platform, contract progress and publishing plans.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(record => {
        const progress = record.target > 0
            ? Math.min(100, Math.round(record.words / record.target * 100))
            : 0;

        const safeTitle = publishingEscape(record.title);
        const safePlatform = publishingEscape(record.platform);
        const safeStatus = publishingEscape(record.status);
        const safeContract = publishingEscape(record.contract);

        return `
            <article class="publishing-card">
                <div class="publishing-card-top">
                    <div>
                        <h3>${safeTitle}</h3>
                        <div class="publishing-platform">${safePlatform}</div>
                    </div>
                    <span class="publishing-status">${safeStatus}</span>
                </div>

                <div style="margin-top:22px">
                    <div class="publishing-progress-label">
                        <span>Manuscript progress</span>
                        <strong>${progress}%</strong>
                    </div>
                    <div class="publishing-progress">
                        <div style="width:${progress}%"></div>
                    </div>
                </div>

                <div class="publishing-card-details">
                    <div>
                        <span>Uploaded chapters</span>
                        <strong>${record.uploaded} / ${record.chapters}</strong>
                    </div>
                    <div>
                        <span>Contract</span>
                        <strong>${safeContract}</strong>
                    </div>
                    <div>
                        <span>Word count</span>
                        <strong>${record.words.toLocaleString()} words</strong>
                    </div>
                    <div>
                        <span>Target launch</span>
                        <strong>${record.date || "Not set"}</strong>
                    </div>
                </div>

                ${record.notes ? `
                    <p style="font-size:13px;color:#aab8d1">
                        ${publishingEscape(record.notes)}
                    </p>` : ""}

                <div class="publishing-card-actions">
                    ${record.link ? `
                        <button type="button" data-pub-action="link"
                            data-id="${record.id}">Open Link</button>` : ""}
                    <button type="button" data-pub-action="edit"
                        data-id="${record.id}">Edit</button>
                    <button type="button" data-pub-action="delete"
                        data-id="${record.id}">Delete</button>
                </div>
            </article>
        `;
    }).join("");

    grid.querySelectorAll("[data-pub-action]").forEach(button => {
        button.addEventListener("click", () => {
            const record = publishingRecords.find(item =>
                item.id === button.dataset.id
            );

            if (!record) return;

            const action = button.dataset.pubAction;

            if (action === "edit") {
                publishingOpenModal(record.id);
            }

            if (action === "delete") {
                if (confirm(`Delete "${record.title}" from your publishing projects?`)) {
                    publishingRecords = publishingRecords.filter(item =>
                        item.id !== record.id
                    );
                    publishingSave();
                    publishingRender();
                }
            }

            if (action === "link" && record.link) {
                try {
                    const url = new URL(record.link);
                    if (url.protocol === "http:" || url.protocol === "https:") {
                        window.open(url.href, "_blank", "noopener,noreferrer");
                    }
                } catch {
                    alert("This link is not valid.");
                }
            }
        });
    });
}

function publishingOpen() {
    document.querySelectorAll("main > section, .main-content > section").forEach(section => {
        section.hidden = true;
    });

    const page = document.getElementById("publishing-manager");
    if (page) page.hidden = false;

    document.querySelectorAll(".sidebar a").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#publishing-manager"
        );
    });

    publishingRender();
}

document.addEventListener("DOMContentLoaded", () => {
    publishingCreatePage();

    const link = document.querySelector(
        '.sidebar a[href="#publishing-manager"]'
    );

    if (link) {
        link.addEventListener("click", event => {
            event.preventDefault();
            publishingOpen();
        });
    }
});
