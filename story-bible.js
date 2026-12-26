
/* =========================================
   VELVET INK — STORY BIBLE
   Complete Functional Module
========================================= */

const BIBLE_STORAGE_KEY = "velvetInkStoryBible";

let bibleActiveType = "characters";
let bibleEditingId = null;

/* STORAGE */

function bibleGetData() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(BIBLE_STORAGE_KEY) || "{}"
        );

        return saved && typeof saved === "object" && !Array.isArray(saved)
            ? saved
            : {};
    } catch (error) {
        console.error("Story Bible storage error:", error);
        return {};
    }
}

function bibleSaveData(data) {
    try {
        localStorage.setItem(BIBLE_STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Could not save Story Bible:", error);
        if (typeof showToast === "function") {
            showToast("Could not save your entry. Check available storage.", "error");
        }
        return false;
    }
}

function bibleGetItems() {
    const data = bibleGetData();
    return Array.isArray(data[bibleActiveType])
        ? data[bibleActiveType]
        : [];
}

/* CREATE PAGE */

function bibleCreatePage() {
    let page = document.getElementById("story-bible");
    if (page) return page;

    page = document.createElement("section");
    page.id = "story-bible";
    page.className = "story-bible-page";
    page.hidden = true;

    page.innerHTML = `
        <div class="bible-heading">
            <h1>✧ Story Bible</h1>
            <p>Your universe, your characters, your rules. Keep every detail in one place.</p>
        </div>

        <div class="bible-tabs">
            <button type="button" class="bible-tab active" data-type="characters">Characters</button>
            <button type="button" class="bible-tab" data-type="locations">Locations</button>
            <button type="button" class="bible-tab" data-type="worldbuilding">Worldbuilding</button>
            <button type="button" class="bible-tab" data-type="plotlines">Plot Threads</button>
            <button type="button" class="bible-tab" data-type="relationships">Relationships</button>
        </div>

        <div class="bible-toolbar">
            <input
                type="search"
                class="bible-search"
                id="bible-search"
                placeholder="Search your story universe..."
                aria-label="Search Story Bible entries"
            >
            <button type="button" class="bible-add-button" id="bible-add">
                + Add Entry
            </button>
        </div>

        <div class="bible-grid" id="bible-grid"></div>

        <div class="bible-modal" id="bible-modal" aria-hidden="true">
            <div class="bible-modal-content" role="dialog" aria-modal="true" aria-labelledby="bible-modal-title">
                <h2 id="bible-modal-title">Add an Entry</h2>

                <form id="bible-form">
                    <div class="bible-form-group">
                        <label for="bible-entry-name">Name / Title</label>
                        <input
                            id="bible-entry-name"
                            required
                            maxlength="100"
                            placeholder="Give this entry a name"
                        >
                    </div>

                    <div class="bible-form-group">
                        <label for="bible-entry-category">Category / Role</label>
                        <input
                            id="bible-entry-category"
                            maxlength="80"
                            placeholder="e.g. Main character, Kingdom, Secret"
                        >
                    </div>

                    <div class="bible-form-group">
                        <label for="bible-entry-description">Details</label>
                        <textarea
                            id="bible-entry-description"
                            maxlength="10000"
                            placeholder="Write everything you need to remember..."
                        ></textarea>
                    </div>

                    <div class="bible-modal-actions">
                        <button type="button" class="bible-cancel" id="bible-cancel">
                            Cancel
                        </button>
                        <button type="submit" class="bible-save">
                            Save Entry
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    const main = document.querySelector("#velvet-app main");
    if (!main) {
        console.error("Story Bible could not find the main application area.");
        return null;
    }

    main.appendChild(page);
    bibleAttachEvents();
    bibleRender();

    return page;
}

/* EVENTS */

function bibleAttachEvents() {
    const page = document.getElementById("story-bible");
    if (!page || page.dataset.eventsAttached === "true") return;

    page.dataset.eventsAttached = "true";

    page.querySelectorAll(".bible-tab").forEach(button => {
        button.addEventListener("click", () => {
            bibleActiveType = button.dataset.type;

            page.querySelectorAll(".bible-tab").forEach(tab => {
                tab.classList.toggle("active", tab === button);
            });

            page.querySelector("#bible-search").value = "";
            bibleRender();
        });
    });

    page.querySelector("#bible-add").addEventListener("click", () => {
        bibleOpenModal();
    });

    page.querySelector("#bible-cancel").addEventListener("click", bibleCloseModal);

    page.querySelector("#bible-modal").addEventListener("click", event => {
        if (event.target.id === "bible-modal") {
            bibleCloseModal();
        }
    });

    page.querySelector("#bible-form").addEventListener("submit", bibleSubmitForm);

    page.querySelector("#bible-search").addEventListener("input", bibleRender);

    page.addEventListener("click", event => {
        const editButton = event.target.closest("[data-edit]");
        const deleteButton = event.target.closest("[data-delete]");

        if (editButton) {
            bibleOpenModal(editButton.dataset.edit);
        }

        if (deleteButton) {
            bibleDeleteEntry(deleteButton.dataset.delete);
        }
    });

    document.addEventListener("keydown", event => {
        const modal = document.getElementById("bible-modal");

        if (event.key === "Escape" && modal?.classList.contains("open")) {
            bibleCloseModal();
        }
    });
}

/* RENDER ENTRIES */

function bibleEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function bibleRender() {
    const page = document.getElementById("story-bible");
    const grid = page?.querySelector("#bible-grid");
    const searchInput = page?.querySelector("#bible-search");

    if (!grid || !searchInput) return;

    const search = searchInput.value.trim().toLowerCase();

    const items = bibleGetItems().filter(item => {
        const searchable = [
            item.name,
            item.category,
            item.description
        ].join(" ").toLowerCase();

        return searchable.includes(search);
    });

    if (!items.length) {
        grid.innerHTML = `
            <div class="bible-empty">
                <h3>✧ Your story universe is waiting</h3>
                <p>
                    ${search
                        ? "No entries match your search. Try another word."
                        : "Add your first entry and begin building your fictional world."
                    }
                </p>
            </div>
        `;
        return;
    }

    grid.innerHTML = items.map(item => `
        <article class="bible-card">
            <small>${bibleEscape(item.category || bibleActiveType)}</small>
            <h3>${bibleEscape(item.name)}</h3>
            <p>${bibleEscape(item.description || "No details added yet.")}</p>

            <div class="bible-card-actions">
                <button type="button" data-edit="${bibleEscape(item.id)}">
                    Edit
                </button>
                <button type="button" data-delete="${bibleEscape(item.id)}">
                    Delete
                </button>
            </div>
        </article>
    `).join("");
}

/* ADD AND EDIT */

function bibleOpenModal(id = null) {
    const page = bibleCreatePage();
    if (!page) return;

    bibleEditingId = id;

    const item = id
        ? bibleGetItems().find(entry => entry.id === id)
        : null;

    if (id && !item) {
        bibleEditingId = null;
        return;
    }

    page.querySelector("#bible-modal-title").textContent =
        item ? "Edit Entry" : "Add an Entry";

    page.querySelector("#bible-entry-name").value = item?.name || "";
    page.querySelector("#bible-entry-category").value = item?.category || "";
    page.querySelector("#bible-entry-description").value = item?.description || "";

    const modal = page.querySelector("#bible-modal");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    page.querySelector("#bible-entry-name").focus();
}

function bibleCloseModal() {
    const page = document.getElementById("story-bible");
    const modal = page?.querySelector("#bible-modal");

    if (!modal) return;

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");

    page.querySelector("#bible-form").reset();
    bibleEditingId = null;
}

/* SAVE ENTRY */

function bibleSubmitForm(event) {
    event.preventDefault();

    const page = document.getElementById("story-bible");
    if (!page) return;

    const name = page.querySelector("#bible-entry-name").value.trim();

    if (!name) {
        page.querySelector("#bible-entry-name").focus();
        return;
    }

    const data = bibleGetData();

    if (!Array.isArray(data[bibleActiveType])) {
        data[bibleActiveType] = [];
    }

    const entry = {
        id: bibleEditingId || `bible-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        name,
        category: page.querySelector("#bible-entry-category").value.trim(),
        description: page.querySelector("#bible-entry-description").value.trim(),
        updatedAt: new Date().toISOString()
    };

    if (bibleEditingId) {
        const index = data[bibleActiveType].findIndex(
            item => item.id === bibleEditingId
        );

        if (index !== -1) {
            data[bibleActiveType][index] = {
                ...data[bibleActiveType][index],
                ...entry
            };
        }
    } else {
        data[bibleActiveType].unshift(entry);
    }

    if (!bibleSaveData(data)) return;

    bibleCloseModal();
    bibleRender();

    if (typeof showToast === "function") {
        showToast(bibleEditingId ? "Entry updated successfully." : "Entry saved to your Story Bible.");
    }
}

/* DELETE ENTRY */

function bibleDeleteEntry(id) {
    const confirmed = confirm("Are you sure you want to delete this Story Bible entry?");
    if (!confirmed) return;

    const data = bibleGetData();

    data[bibleActiveType] = (data[bibleActiveType] || []).filter(
        item => item.id !== id
    );

    if (!bibleSaveData(data)) return;

    bibleRender();

    if (typeof showToast === "function") {
        showToast("Entry deleted.");
    }
}

/* NAVIGATION SUPPORT */

function bibleOpen() {
    bibleCreatePage();

    if (typeof showVelvetPage === "function") {
        showVelvetPage("story-bible");
    } else {
        const page = document.getElementById("story-bible");
        if (page) page.hidden = false;
    }

    bibleRender();
}

/* INITIALIZATION */

document.addEventListener("DOMContentLoaded", () => {
    bibleCreatePage();
});
