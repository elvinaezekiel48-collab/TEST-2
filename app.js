const STORAGE_KEY = "eastcso_records";

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `record-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const starterRecords = [
  {
    id: createId(),
    title: "Project submission reminder",
    category: "Announcement",
    date: "2026-06-30",
    description: "All groups should submit their hosted web portal link through Moodle.",
  },
  {
    id: createId(),
    title: "First week presentation schedule",
    category: "Event",
    date: "2026-07-06",
    description: "Groups will present their work during the first week of July 2026.",
  },
  {
    id: createId(),
    title: "Student welfare desk",
    category: "Service",
    date: "2026-07-10",
    description: "Students may submit welfare requests to the EASTCSO office every Friday.",
  },
];

// Load records globally so they are seeded in localStorage on the first page visit
function loadRecords() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(starterRecords));
    return starterRecords;
  }

  try {
    return JSON.parse(saved);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(starterRecords));
    return starterRecords;
  }
}

let records = loadRecords();

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// --- Helper Functions ---
function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });
}

// --- DOM Elements ---
// Elements present on ALL pages
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#nav-links");

// Elements specific to maintenance.html
const form = document.querySelector("#record-form");
const recordId = document.querySelector("#record-id");
const titleInput = document.querySelector("#title");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const descriptionInput = document.querySelector("#description");
const submitButton = document.querySelector("#submit-button");
const resetButton = document.querySelector("#reset-button");
const recordsContainer = document.querySelector("#records");
const searchInput = document.querySelector("#search");
const clearStorageButton = document.querySelector("#clear-storage");

// Element specific to contact.html
const contactForm = document.querySelector(".contact-form");

// ==========================================
// --- Maintenance Page Logic ---
// ==========================================
if (form) {
  function resetForm() {
    form.reset();
    recordId.value = "";
    submitButton.textContent = "Create Record";
    titleInput.focus();
  }

  function getFilteredRecords() {
    const term = searchInput ? searchInput.value.trim().toLowerCase() : "";

    if (!term) {
      return records;
    }

    return records.filter((record) => {
      return [record.title, record.category, record.date, record.description]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }

  function renderRecords() {
    if (!recordsContainer) return;
    
    const filtered = getFilteredRecords();
    recordsContainer.innerHTML = "";

    if (filtered.length === 0) {
      recordsContainer.innerHTML = '<div class="empty-state">No records found. Create a new announcement, event, service, or activity.</div>';
      return;
    }

    filtered
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((record) => {
        const card = document.createElement("article");
        card.className = "record-card";
        card.innerHTML = `
          <div>
            <h3>${escapeHtml(record.title)}</h3>
            <p class="record-meta">${escapeHtml(record.category)} | ${formatDate(record.date)}</p>
            <p>${escapeHtml(record.description)}</p>
          </div>
          <div class="record-actions">
            <button class="button ghost" type="button" data-action="edit" data-id="${record.id}">Edit</button>
            <button class="button danger" type="button" data-action="delete" data-id="${record.id}">Delete</button>
          </div>
        `;
        recordsContainer.appendChild(card);
      });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const record = {
      id: recordId.value || createId(),
      title: titleInput.value.trim(),
      category: categoryInput.value,
      date: dateInput.value,
      description: descriptionInput.value.trim(),
    };

    if (recordId.value) {
      records = records.map((item) => (item.id === record.id ? record : item));
    } else {
      records.push(record);
    }

    saveRecords();
    renderRecords();
    resetForm();
  });

  if (recordsContainer) {
    recordsContainer.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) {
        return;
      }

      const { action, id } = button.dataset;
      const record = records.find((item) => item.id === id);

      if (action === "edit" && record) {
        recordId.value = record.id;
        titleInput.value = record.title;
        categoryInput.value = record.category;
        dateInput.value = record.date;
        descriptionInput.value = record.description;
        submitButton.textContent = "Update Record";
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      if (action === "delete") {
        records = records.filter((item) => item.id !== id);
        saveRecords();
        renderRecords();
        resetForm();
      }
    });
  }

  if (resetButton) resetButton.addEventListener("click", resetForm);
  if (searchInput) searchInput.addEventListener("input", renderRecords);

  if (clearStorageButton) {
    clearStorageButton.addEventListener("click", () => {
      if (!records.length) {
        return;
      }

      const confirmed = window.confirm("Delete all saved EASTCSO records?");
      if (!confirmed) {
        return;
      }

      records = [];
      saveRecords();
      renderRecords();
      resetForm();
    });
  }

  // Initial render for the maintenance page
  renderRecords();
}

// ==========================================
// --- Global Navigation (Mobile Menu) ---
// ==========================================
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// ==========================================
// --- Contact Form Logic ---
// ==========================================
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    window.alert("Thank you. Your message has been prepared for the EASTCSO team.");
    event.currentTarget.reset();
  });
}