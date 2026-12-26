
/* =========================================
   VELVET INK — IDEAS VAULT
========================================= */

const IDEAS_STORAGE_KEY = "velvetInkIdeas";

let ideasActiveCategory = "all";
let ideasEditingId = null;

const IDEAS_CATEGORIES = [
    "Plot Twist",
    "Character",
    "Scene",
    "Dialogue",
    "Book Title",
    "Trope",
    "Other"
];

/* STORAGE */

function ideasGetData() {
    try {
        const data = JSON.parse(
            localStorage.getItem(IDEAS_STORAGE_KEY) || "[]"
        );
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Ideas Vault storage error:", error);
        return [];
    }
}

function ideasSaveData(data) {
    try {
        localStorage.setItem(IDEAS_STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Could not save idea:", error);
        if (typeof showToast === "function") {
            showToast("Could not save your idea. Check available storage.", "error");
        }
        return false;
    }
}

/* CREATE PAGE */

function ideasCreatePage() {
    let page = document.getElementById("ideas-vault");
    if (page) return page;

    page = document.createElement("section");
    page.id = "ideas-vault";
    page.className = "ideas-page";
    page.hidden = true;

    page.innerHTML = `
        <div class="ideas-heading">
            <h1>✧ Ideas Vault</h1>
            <p>A little home for every brilliant thought, unexpected twist and beautiful story idea.</p>
        </div>

        <div class="ideas-toolbar">
            <input
                type="search"
                class="ideas-search"
                id="ideas-search"
                placeholder="Search your inspiration..."
                aria-label="Search ideas"
            >
            <button type="button" class="ideas-add-button" id="ideas-add">
                + Save an Idea
            </button>
        </div>

        <div class="ideas-filters" id="ideas-filters">
            <button type="button" class="ideas-filter active" data-category="all">All Ideas</button>
            ${IDEAS_CATEGORIES.map(category => `
                <button type="button" class="ideas-filter" data-category="${category}">
                    ${category}
                </button>
            `).join("")}
        </div>

        <div class="ideas-grid" id="ideas-grid"></div>

        <div class="ideas-modal" id="ideas-modal" aria-hidden="true">
            <div class="ideas-modal-content" role="dialog" aria-modal="true" aria-labelledby="ideas-modal-title">
                <h2 id="ideas-modal-title">Save an Idea</h2>

                <form id="ideas-form">
                    <div class="ideas-form-group">
                        <label for="idea-title">Idea Title</label>
                        <input id="idea-title" required maxlength="120" placeholder="Give your idea a name">
                    </div>

                    <div class="ideas-form-group">
                        <label for="idea-category">Category</label>
                        <select id="idea-category" required>
                            ${IDEAS_CATEGORIES.map(category => `
                                <option value="${category}">${category}</option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="ideas-form-group">
                        <label for="idea-description">Your Idea</label>
                        <textarea id="idea-description" maxlength="10000" placeholder="Write it down before it disappears..."></textarea>
                    </div>

                    <div class="ideas-form-group">
                        <label class="ideas-pin-label">
                            <input type="checkbox" id="idea-pinned">
                            Pin this idea to the top
                        </label>
                    </div>

                    <div class="ideas-modal-actions">
                        <button type="button" class="ideas-cancel" id="ideas-cancel">Cancel</button>
                        <button type="submit" class="ideas-save">Save Idea</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    const main = document.querySelector("#velvet-app main");
    if (!main) {
        console.error("Ideas Vault could not find the main application area.");
        return null;
    }

    main.appendChild(page);
    ideasAttachEvents();
    ideasRender();

    return page;
}

/* EVENTS */

function ideasAttachEvents() {
    const page = document.getElementById("ideas-vault");
    if (!page || page.dataset.eventsAttached === "true") return;

    page.dataset.eventsAttached = "true";

    page.querySelector("#ideas-add").addEventListener("click", () => {
        ideasOpenModal();
    });

    page.querySelector("#ideas-cancel").addEventListener("click", ideasCloseModal);

    page.querySelector("#ideas-modal").addEventListener("click", event => {
        if (event.target.id === "ideas-modal") {
            ideasCloseModal();
        }
    });

    page.querySelector("#ideas-form").addEventListener("submit", ideasSubmitForm);

    page.querySelector("#ideas-search").addEventListener("input", ideasRender);

    page.querySelector("#ideas-filters").addEventListener("click", event => {
        const button = event.target.closest("[data-category]");
        if (!button) return;

        ideasActiveCategory = button.dataset.category;

        page.querySelectorAll(".ideas-filter").forEach(filter => {
            filter.classList.toggle("active", filter === button);
        });

        ideasRender();
    });

    page.querySelector("#ideas-grid").addEventListener("click", event => {
        const edit = event.target.closest("[data-idea-edit]");
        const remove = event.target.closest("[data-idea-delete]");
        const pin = event.target.closest("[data-idea-pin]");

        if (edit) ideasOpenModal(edit.dataset.ideaEdit);
        if (remove) ideasDelete(remove.dataset.ideaDelete);
        if (pin) ideasTogglePin(pin.dataset.ideaPin);
    });

    document.addEventListener("keydown", event => {
        const modal = document.getElementById("ideas-modal");
        if (event.key === "Escape" && modal?.classList.contains("open")) {
            ideasCloseModal();
        }
    });
}

/* HELPERS */

function ideasEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* RENDER */

function ideasRender() {
    const page = document.getElementById("ideas-vault");
    const grid = page?.querySelector("#ideas-grid");
    const searchInput = page?.querySelector("#ideas-search");

    if (!grid || !searchInput) return;

    const search = searchInput.value.trim().toLowerCase();

    const ideas = ideasGetData()
        .filter(idea => {
            const matchesCategory =
                ideasActiveCategory === "all" ||
                idea.category === ideasActiveCategory;

            const matchesSearch = [
                idea.title,
                idea.category,
                idea.description
            ].join(" ").toLowerCase().includes(search);

            return matchesCategory && matchesSearch;
        })
        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

    if (!ideas.length) {
        grid.innerHTML = `
            <div class="ideas-empty">
                <h3>✧ A blank page of possibilities</h3>
                <p>${search || ideasActiveCategory !== "all"
                    ? "No ideas found. Try another search or category."
                    : "Save your first inspiration and start filling your creative universe."
                }</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = ideas.map(idea => `
        <article class="idea-card ${idea.pinned ? "pinned" : ""}">
            <div class="idea-card-top">
                <span class="idea-category">${ideasEscape(idea.category)}</span>
                ${idea.pinned ? '<span class="idea-pin" title="Pinned">✦</span>' : ""}
            </div>

            <h3>${ideasEscape(idea.title)}</h3>
            <p>${ideasEscape(idea.description || "A little idea waiting to grow...")}</p>

            <div class="idea-card-actions">
                <button type="button" data-idea-edit="${ideasEscape(idea.id)}">Edit</button>
                <button type="button" data-idea-pin="${ideasEscape(idea.id)}">
                    ${idea.pinned ? "Unpin" : "Pin"}
                </button>
                <button type="button" data-idea-delete="${ideasEscape(idea.id)}">Delete</button>
            </div>
        </article>
    `).join("");
}

/* MODAL */

function ideasOpenModal(id = null) {
    const page = ideasCreatePage();
    if (!page) return;

    ideasEditingId = id;

    const idea = id
        ? ideasGetData().find(item => item.id === id)
        : null;

    if (id && !idea) {
        ideasEditingId = null;
        return;
    }

    page.querySelector("#ideas-modal-title").textContent =
        idea ? "Edit Your Idea" : "Save an Idea";

    page.querySelector("#idea-title").value = idea?.title || "";
    page.querySelector("#idea-category").value = idea?.category || IDEAS_CATEGORIES[0];
    page.querySelector("#idea-description").value = idea?.description || "";
    page.querySelector("#idea-pinned").checked = Boolean(idea?.pinned);

    const modal = page.querySelector("#ideas-modal");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    page.querySelector("#idea-title").focus();
}

function ideasCloseModal() {
    const page = document.getElementById("ideas-vault");
    const modal = page?.querySelector("#ideas-modal");

    if (!modal) return;

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    page.querySelector("#ideas-form").reset();

    ideasEditingId = null;
}

/* SAVE */

function ideasSubmitForm(event) {
    event.preventDefault();

    const page = document.getElementById("ideas-vault");
    if (!page) return;

    const title = page.querySelector("#idea-title").value.trim();
    if (!title) return;

    const ideas = ideasGetData();

    const newIdea = {
        id: ideasEditingId || `idea-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        title,
        category: page.querySelector("#idea-category").value,
        description: page.querySelector("#idea-description").value.trim(),
        pinned: page.querySelector("#idea-pinned").checked,
        updatedAt: new Date().toISOString()
    };

    const index = ideas.findIndex(item => item.id === ideasEditingId);

    if (index >= 0) {
        ideas[index] = { ...ideas[index], ...newIdea };
    } else {
        ideas.unshift(newIdea);
    }

    if (!ideasSaveData(ideas)) return;

    ideasCloseModal();
    ideasRender();

    if (typeof showToast === "function") {
        showToast(index >= 0 ? "Idea updated." : "Your idea has been saved.");
    }
}

/* PIN */

function ideasTogglePin(id) {
    const ideas = ideasGetData();
    const idea = ideas.find(item => item.id === id);

    if (!idea) return;

    idea.pinned = !idea.pinned;

    if (!ideasSaveData(ideas)) return;

    ideasRender();
}

/* DELETE */

function ideasDelete(id) {
    if (!confirm("Delete this idea from your Ideas Vault?")) return;

    const ideas = ideasGetData().filter(item => item.id !== id);

    if (!ideasSaveData(ideas)) return;

    ideasRender();

    if (typeof showToast === "function") {
        showToast("Idea deleted.");
    }
}

/* NAVIGATION */

function ideasOpen() {
    ideasCreatePage();

    if (typeof showVelvetPage === "function") {
        showVelvetPage("ideas-vault");
    } else {
        const page = document.getElementById("ideas-vault");
        if (page) page.hidden = false;
    }

    ideasRender();
}

/* INITIALIZE */

document.addEventListener("DOMContentLoaded", () => {
    ideasCreatePage();
});
