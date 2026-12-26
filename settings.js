
/* =========================================
   VELVET INK — SETTINGS
========================================= */

const VELVET_SETTINGS_KEY = "velvetInkSettings";

const DEFAULT_VELVET_SETTINGS = {
    authorName: "",
    penName: "",
    dailyGoal: 500,
    editorFont: "Georgia",
    editorSize: 18,
    lineSpacing: "1.8",
    appearance: "midnight"
};

let velvetSettings = {
    ...DEFAULT_VELVET_SETTINGS,
    ...JSON.parse(localStorage.getItem(VELVET_SETTINGS_KEY) || "{}")
};

function settingsSave() {
    localStorage.setItem(
        VELVET_SETTINGS_KEY,
        JSON.stringify(velvetSettings)
    );

    settingsApply();
}

function settingsApply() {
    document.documentElement.style.setProperty(
        "--velvet-editor-font",
        velvetSettings.editorFont
    );

    document.documentElement.style.setProperty(
        "--velvet-editor-size",
        velvetSettings.editorSize + "px"
    );

    document.documentElement.style.setProperty(
        "--velvet-editor-line",
        velvetSettings.lineSpacing
    );

    document.body.dataset.velvetAppearance =
        velvetSettings.appearance;
}

function settingsCreatePage() {
    if (document.getElementById("settings")) return;

    const main = document.querySelector("main") ||
                 document.querySelector(".main-content");

    if (!main) return;

    const section = document.createElement("section");
    section.id = "settings";
    section.className = "settings-page";
    section.hidden = true;

    section.innerHTML = `
        <div class="settings-heading">
            <h1>Settings & Preferences ⚙️</h1>
            <p>Make Velvet Ink feel like your own creative sanctuary.</p>
        </div>

        <div class="settings-layout">

            <nav class="settings-navigation">
                <button class="settings-nav-button active"
                    data-settings-tab="profile">♡ Author Profile</button>

                <button class="settings-nav-button"
                    data-settings-tab="writing">✒ Writing Preferences</button>

                <button class="settings-nav-button"
                    data-settings-tab="appearance">✧ Appearance</button>

                <button class="settings-nav-button"
                    data-settings-tab="backup">♧ Data & Backup</button>
            </nav>

            <div class="settings-panel">

                <div class="settings-section active"
                    id="settings-profile">

                    <h2>Author Profile</h2>
                    <p class="settings-description">
                        Set up the identity you want to use inside Velvet Ink.
                    </p>

                    <div class="settings-form">
                        <div class="settings-field">
                            <label>Author name</label>
                            <input id="settings-author"
                                placeholder="Your name">
                        </div>

                        <div class="settings-field">
                            <label>Pen name</label>
                            <input id="settings-pen"
                                placeholder="Your author name">
                        </div>
                    </div>

                    <div class="settings-actions">
                        <button class="settings-action"
                            id="settings-save-profile">Save Profile</button>
                    </div>
                </div>

                <div class="settings-section"
                    id="settings-writing">

                    <h2>Writing Preferences</h2>
                    <p class="settings-description">
                        Adjust the writing environment to your comfort.
                    </p>

                    <div class="settings-form">
                        <div class="settings-field">
                            <label>Daily writing goal (words)</label>
                            <input type="number" id="settings-goal"
                                min="1" max="100000">
                        </div>

                        <div class="settings-field">
                            <label>Editor font</label>
                            <select id="settings-font">
                                <option value="Georgia">Georgia</option>
                                <option value="Palatino Linotype">Palatino</option>
                                <option value="Garamond">Garamond</option>
                                <option value="Arial">Arial</option>
                                <option value="Times New Roman">Times New Roman</option>
                            </select>
                        </div>

                        <div class="settings-field">
                            <label>Editor font size</label>
                            <select id="settings-size">
                                <option value="14">14px</option>
                                <option value="16">16px</option>
                                <option value="18">18px</option>
                                <option value="20">20px</option>
                                <option value="22">22px</option>
                                <option value="24">24px</option>
                            </select>
                        </div>

                        <div class="settings-field">
                            <label>Line spacing</label>
                            <select id="settings-spacing">
                                <option value="1.4">Compact</option>
                                <option value="1.6">Comfortable</option>
                                <option value="1.8">Relaxed</option>
                                <option value="2">Wide</option>
                            </select>
                        </div>
                    </div>

                    <div class="settings-actions">
                        <button class="settings-action"
                            id="settings-save-writing">Save Preferences</button>
                    </div>
                </div>

                <div class="settings-section"
                    id="settings-appearance">

                    <h2>Appearance</h2>
                    <p class="settings-description">
                        Choose the atmosphere of your writing sanctuary.
                    </p>

                    <div class="settings-option">
                        <strong>Midnight Velvet</strong>
                        <p>Deep navy, icy blue and lavender accents.</p>
                    </div>

                    <div class="settings-form">
                        <div class="settings-field full">
                            <label>Choose appearance</label>
                            <select id="settings-appearance-choice">
                                <option value="midnight">Midnight Velvet</option>
                                <option value="soft">Soft Lavender</option>
                            </select>
                        </div>
                    </div>

                    <div class="settings-actions">
                        <button class="settings-action"
                            id="settings-save-appearance">Apply Appearance</button>
                    </div>
                </div>

                <div class="settings-section"
                    id="settings-backup">

                    <h2>Data & Backup</h2>
                    <p class="settings-description">
                        Protect your creative work by keeping a backup.
                    </p>

                    <div class="settings-option">
                        <strong>Export your Velvet Ink data</strong>
                        <p>Download your saved books, chapters, planner,
                        ideas, publishing records and preferences as a JSON file.</p>
                    </div>

                    <button class="settings-action"
                        id="settings-export">Download Backup</button>

                    <div class="settings-option" style="margin-top:22px">
                        <strong>Restore a backup</strong>
                        <p>Import a previous Velvet Ink backup. Matching saved
                        data categories will be replaced by the backup.</p>
                    </div>

                    <input type="file" id="settings-import-file"
                        accept=".json,application/json" hidden>

                    <button class="settings-action secondary"
                        id="settings-import">Choose Backup File</button>

                    <div class="settings-backup-note">
                        Keep backup files somewhere safe. Importing a backup
                        replaces matching local data categories and reloads
                        the website.
                    </div>

                    <div class="settings-option" style="margin-top:22px">
                        <strong>Reset preferences</strong>
                        <p>Restore your profile, editor and appearance settings
                        to their default values. Your novels will not be deleted.</p>
                    </div>

                    <button class="settings-action danger"
                        id="settings-reset">Reset Preferences</button>
                </div>

                <div class="settings-message" id="settings-message"></div>

            </div>
        </div>
    `;

    main.appendChild(section);

    settingsBindEvents();
    settingsFillFields();
    settingsApply();
}

function settingsFillFields() {
    document.getElementById("settings-author").value =
        velvetSettings.authorName;

    document.getElementById("settings-pen").value =
        velvetSettings.penName;

    document.getElementById("settings-goal").value =
        velvetSettings.dailyGoal;

    document.getElementById("settings-font").value =
        velvetSettings.editorFont;

    document.getElementById("settings-size").value =
        String(velvetSettings.editorSize);

    document.getElementById("settings-spacing").value =
        velvetSettings.lineSpacing;

    document.getElementById("settings-appearance-choice").value =
        velvetSettings.appearance;
}

function settingsMessage(message) {
    const box = document.getElementById("settings-message");

    box.textContent = message;
    box.classList.add("active");

    clearTimeout(box._messageTimer);

    box._messageTimer = setTimeout(() => {
        box.classList.remove("active");
    }, 3500);
}

function settingsBindEvents() {
    document.querySelectorAll("[data-settings-tab]").forEach(button => {
        button.addEventListener("click", () => {
            const tab = button.dataset.settingsTab;

            document.querySelectorAll(".settings-nav-button").forEach(item => {
                item.classList.toggle("active", item === button);
            });

            document.querySelectorAll(".settings-section").forEach(item => {
                item.classList.remove("active");
            });

            document.getElementById("settings-" + tab)
                .classList.add("active");
        });
    });

    document.getElementById("settings-save-profile").addEventListener("click", () => {
        velvetSettings.authorName =
            document.getElementById("settings-author").value.trim();

        velvetSettings.penName =
            document.getElementById("settings-pen").value.trim();

        settingsSave();
        settingsMessage("Your author profile has been saved.");
    });

    document.getElementById("settings-save-writing").addEventListener("click", () => {
        velvetSettings.dailyGoal = Math.max(
            1,
            Number(document.getElementById("settings-goal").value) || 500
        );

        velvetSettings.editorFont =
            document.getElementById("settings-font").value;

        velvetSettings.editorSize =
            Number(document.getElementById("settings-size").value);

        velvetSettings.lineSpacing =
            document.getElementById("settings-spacing").value;

        settingsSave();
        settingsMessage("Your writing preferences have been saved.");
    });

    document.getElementById("settings-save-appearance").addEventListener("click", () => {
        velvetSettings.appearance =
            document.getElementById("settings-appearance-choice").value;

        settingsSave();
        settingsMessage("Your appearance preference has been saved.");
    });

    document.getElementById("settings-export").addEventListener("click", settingsExport);

    document.getElementById("settings-import").addEventListener("click", () => {
        document.getElementById("settings-import-file").click();
    });

    document.getElementById("settings-import-file").addEventListener("change", settingsImport);

    document.getElementById("settings-reset").addEventListener("click", () => {
        if (!confirm("Reset your Velvet Ink preferences? Your novels and other saved content will remain.")) {
            return;
        }

        velvetSettings = { ...DEFAULT_VELVET_SETTINGS };
        settingsSave();
        settingsFillFields();
        settingsMessage("Your preferences have been reset.");
    });
}

function settingsExport() {
    const backup = {
        app: "Velvet Ink",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {}
    };

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        if (key && key.startsWith("velvetInk")) {
            backup.data[key] = localStorage.getItem(key);
        }
    }

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Velvet-Ink-Backup-" +
        new Date().toISOString().slice(0, 10) + ".json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    settingsMessage("Your backup has been downloaded.");
}

function settingsImport(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const backup = JSON.parse(reader.result);

            if (
                backup.app !== "Velvet Ink" ||
                !backup.data ||
                typeof backup.data !== "object" ||
                Array.isArray(backup.data)
            ) {
                throw new Error("Invalid backup file.");
            }

            const entries = Object.entries(backup.data);

            if (!entries.length || entries.some(([key, value]) =>
                !key.startsWith("velvetInk") ||
                typeof value !== "string"
            )) {
                throw new Error("The backup does not contain valid Velvet Ink data.");
            }

            if (!confirm("Restore this backup? Matching local data will be replaced.")) {
                event.target.value = "";
                return;
            }

            entries.forEach(([key, value]) => {
                localStorage.setItem(key, value);
            });

            alert("Backup restored. Velvet Ink will now reload.");
            window.location.reload();

        } catch (error) {
            alert("Unable to restore backup: " + error.message);
        }

        event.target.value = "";
    };

    reader.onerror = () => {
        alert("The backup file could not be read.");
        event.target.value = "";
    };

    reader.readAsText(file);
}

function settingsOpen() {
    document.querySelectorAll("main > section, .main-content > section").forEach(section => {
        section.hidden = true;
    });

    const page = document.getElementById("settings");
    if (page) page.hidden = false;

    document.querySelectorAll(".sidebar a").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#settings"
        );
    });

    settingsFillFields();
}

document.addEventListener("DOMContentLoaded", () => {
    settingsCreatePage();

    const link = document.querySelector('.sidebar a[href="#settings"]');

    if (link) {
        link.addEventListener("click", event => {
            event.preventDefault();
            settingsOpen();
        });
    }
});
