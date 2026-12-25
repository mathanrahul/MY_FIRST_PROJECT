const storageKey = "mathan-rahul-resume-builder-v1";
const rowDefinitions = {
  education: { template: "education-row-template", list: "education-list", fields: ["title", "organization", "dates", "details"] },
  experience: { template: "experience-row-template", list: "experience-list", fields: ["title", "organization", "dates", "details"] },
  projects: { template: "projects-row-template", list: "projects-list", fields: ["title", "organization", "dates", "details"] },
  certifications: { template: "certifications-row-template", list: "certifications-list", fields: ["title", "organization", "dates", "details"] }
};
const form = document.querySelector("#resume-form");
const status = document.querySelector("#save-status");
const photoInput = document.querySelector("#photo-input");
const preview = document.querySelector("#resume-preview");
let profilePhoto = "";
let saveTimer;

function addRow(type, values = {}) {
  const definition = rowDefinitions[type];
  const template = document.querySelector(`#${definition.template}`);
  const row = template.content.firstElementChild.cloneNode(true);
  row.dataset.rowType = type;
  definition.fields.forEach((field) => {
    const control = row.querySelector(`[data-entry-field="${field}"]`);
    if (control) control.value = values[field] || "";
  });
  document.querySelector(`#${definition.list}`).append(row);
  return row;
}

function collectData() {
  const profile = {};
  document.querySelectorAll("[data-profile-key]").forEach((field) => {
    profile[field.dataset.profileKey] = field.value.trim();
  });
  const entries = {};
  Object.entries(rowDefinitions).forEach(([type, definition]) => {
    entries[type] = [...document.querySelectorAll(`#${definition.list} .entry-row`)].map((row) => {
      const values = {};
      definition.fields.forEach((field) => {
        values[field] = row.querySelector(`[data-entry-field="${field}"]`)?.value.trim() || "";
      });
      return values;
    }).filter((entry) => Object.values(entry).some(Boolean));
  });
  return { profile, entries, template: document.querySelector("#template-select").value, photo: profilePhoto };
}

function makeEntry(entry) {
  const wrapper = document.createElement("article");
  wrapper.className = "resume-entry";
  const header = document.createElement("div");
  header.className = "resume-entry-header";
  const title = document.createElement("h3");
  title.textContent = entry.title;
  header.append(title);
  const metaText = [entry.organization, entry.dates].filter(Boolean).join(" · ");
  if (metaText) {
    const meta = document.createElement("span");
    meta.className = "entry-meta";
    meta.textContent = metaText;
    header.append(meta);
  }
  wrapper.append(header);
  if (entry.details) {
    const details = document.createElement("p");
    details.textContent = entry.details;
    wrapper.append(details);
  }
  return wrapper;
}

function renderList(type, entries) {
  const section = document.querySelector(`#preview-${type}-section`);
  const list = document.querySelector(`#preview-${type}`);
  list.replaceChildren(...entries.map(makeEntry));
  section.hidden = entries.length === 0;
}

function renderResume(data) {
  const { profile, entries } = data;
  document.querySelector("#preview-name").textContent = profile.name || "Your Name";
  const title = document.querySelector("#preview-title");
  title.textContent = profile.title;
  title.hidden = !profile.title;
  const contact = document.querySelector("#preview-contact");
  contact.replaceChildren();
  [profile.email, profile.phone, profile.location].filter(Boolean).forEach((value) => {
    const item = document.createElement("span");
    item.textContent = value;
    contact.append(item);
  });
  const summary = document.querySelector("#preview-summary");
  summary.textContent = profile.summary;
  summary.hidden = !profile.summary;
  renderList("education", entries.education);
  renderList("experience", entries.experience);
  renderList("projects", entries.projects);
  renderList("certifications", entries.certifications);

  const skills = profile.skills.split(",").map((skill) => skill.trim()).filter(Boolean);
  const skillsSection = document.querySelector("#preview-skills-section");
  const skillsList = document.querySelector("#preview-skills");
  skillsList.replaceChildren(...skills.map((skill) => {
    const item = document.createElement("li");
    item.textContent = skill;
    return item;
  }));
  skillsSection.hidden = skills.length === 0;

  const photo = document.querySelector("#preview-photo");
  photo.hidden = !data.photo;
  if (data.photo) photo.src = data.photo;
  preview.className = `resume-sheet template-${data.template}`;
  const hasContent = Boolean(profile.name || profile.title || profile.summary || profile.email || profile.phone || profile.location ||
    skills.length || Object.values(entries).some((items) => items.length));
  preview.classList.toggle("has-content", hasContent);
}

function saveResume() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(collectData()));
      status.textContent = "Saved automatically in this browser.";
      status.classList.remove("error");
    } catch {
      status.textContent = "Could not save. This browser may be out of storage space.";
      status.classList.add("error");
    }
  }, 180);
}

function refresh() {
  const data = collectData();
  renderResume(data);
  saveResume();
}

function loadResume() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey) || "null");
  } catch {
    status.textContent = "Saved resume data could not be read. Add details to create a fresh resume.";
    status.classList.add("error");
  }
  if (saved && typeof saved === "object") {
    document.querySelectorAll("[data-profile-key]").forEach((field) => {
      field.value = saved.profile?.[field.dataset.profileKey] || "";
    });
    document.querySelector("#template-select").value = ["modern", "classic", "creative"].includes(saved.template) ? saved.template : "modern";
    profilePhoto = typeof saved.photo === "string" ? saved.photo : "";
    Object.entries(rowDefinitions).forEach(([type, definition]) => {
      document.querySelector(`#${definition.list}`).replaceChildren();
      const rows = Array.isArray(saved.entries?.[type]) ? saved.entries[type] : [];
      (rows.length ? rows : [{}]).forEach((entry) => addRow(type, entry));
    });
  } else {
    Object.keys(rowDefinitions).forEach((type) => addRow(type));
  }
  renderResume(collectData());
}

form.addEventListener("input", refresh);
form.addEventListener("change", refresh);
document.querySelectorAll("[data-add-row]").forEach((button) => {
  button.addEventListener("click", () => {
    addRow(button.dataset.addRow);
    refresh();
  });
});
document.querySelectorAll(".entry-list").forEach((list) => {
  list.addEventListener("click", (event) => {
    const button = event.target.closest(".remove-row");
    if (!button) return;
    const rows = [...list.querySelectorAll(".entry-row")];
    if (rows.length > 1) button.closest(".entry-row").remove();
    else button.closest(".entry-row").querySelectorAll("input,textarea").forEach((field) => { field.value = ""; });
    refresh();
  });
});

photoInput.addEventListener("change", () => {
  const file = photoInput.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    status.textContent = "Choose a valid image file.";
    status.classList.add("error");
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    status.textContent = "Choose an image smaller than 8 MB.";
    status.classList.add("error");
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => {
    status.textContent = "The selected image could not be read.";
    status.classList.add("error");
  };
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => {
      status.textContent = "The selected image could not be decoded.";
      status.classList.add("error");
    };
    image.onload = () => {
      const scale = Math.min(1, 700 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      profilePhoto = canvas.toDataURL("image/jpeg", 0.82);
      status.classList.remove("error");
      refresh();
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
});

document.querySelector("#template-select").addEventListener("change", refresh);
const printResume = () => window.print();
document.querySelector("#print-button").addEventListener("click", printResume);
document.querySelector("#print-preview-button").addEventListener("click", printResume);
document.querySelector("#clear-button").addEventListener("click", () => {
  try {
    localStorage.removeItem(storageKey);
    profilePhoto = "";
    form.reset();
    Object.values(rowDefinitions).forEach((definition) => document.querySelector(`#${definition.list}`).replaceChildren());
    Object.keys(rowDefinitions).forEach((type) => addRow(type));
    renderResume(collectData());
    status.textContent = "Saved resume cleared from this browser.";
    status.classList.remove("error");
  } catch {
    status.textContent = "Could not clear saved resume data.";
    status.classList.add("error");
  }
});

loadResume();
