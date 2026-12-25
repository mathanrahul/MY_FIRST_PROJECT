const storageKey = "mathan-rahul-invoice-history-v1";
const themeKey = "mathan-rahul-invoice-theme-v1";
const form = document.querySelector("#invoice-form");
const status = document.querySelector("#status");
const itemList = document.querySelector("#item-list");
let logoData = "";
let editingId = "";
let invoices = loadInvoices();

const formatMoney = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format(Number.isFinite(amount) ? amount : 0);

function localDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function newInvoiceNumber() {
  const stamp = Date.now().toString().slice(-6);
  return `INV-${localDate().replaceAll("-", "")}-${stamp}`;
}

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function addItem(item = {}) {
  const row = document.querySelector("#item-template").content.firstElementChild.cloneNode(true);
  row.querySelector('[data-item-field="name"]').value = item.name || "";
  row.querySelector('[data-item-field="quantity"]').value = item.quantity ?? "1";
  row.querySelector('[data-item-field="price"]').value = item.price ?? "";
  itemList.append(row);
  return row;
}

function getFormData() {
  return {
    company: {
      name: document.querySelector("#company-name").value.trim(),
      contact: document.querySelector("#company-contact").value.trim(),
      address: document.querySelector("#company-address").value.trim(),
      logo: logoData
    },
    customer: {
      name: document.querySelector("#customer-name").value.trim(),
      email: document.querySelector("#customer-email").value.trim(),
      address: document.querySelector("#customer-address").value.trim()
    },
    number: document.querySelector("#invoice-number").value.trim(),
    date: document.querySelector("#invoice-date").value,
    gstRate: Math.max(0, Number(document.querySelector("#gst-rate").value) || 0),
    discountRate: Math.max(0, Number(document.querySelector("#discount-rate").value) || 0),
    items: [...itemList.querySelectorAll(".item-row")].map((row) => ({
      name: row.querySelector('[data-item-field="name"]').value.trim(),
      quantity: Math.max(0, Number(row.querySelector('[data-item-field="quantity"]').value) || 0),
      price: Math.max(0, Number(row.querySelector('[data-item-field="price"]').value) || 0)
    })).filter((item) => item.name || item.quantity !== 1 || item.price > 0)
  };
}

function calculate(data) {
  const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const discountRate = Math.min(100, Math.max(0, data.discountRate));
  const gstRate = Math.min(100, Math.max(0, data.gstRate));
  const discount = subtotal * discountRate / 100;
  const gst = (subtotal - discount) * gstRate / 100;
  return { subtotal, discount, gst, total: subtotal - discount + gst, discountRate, gstRate };
}

function setText(selector, value) {
  document.querySelector(selector).textContent = value || "";
}

function renderInvoice(data = getFormData()) {
  const totals = calculate(data);
  setText("#preview-company", data.company.name || "Your company");
  setText("#preview-company-contact", data.company.contact);
  setText("#preview-company-address", data.company.address);
  setText("#preview-customer", data.customer.name || "Customer name");
  setText("#preview-customer-email", data.customer.email);
  setText("#preview-customer-address", data.customer.address);
  setText("#preview-number", data.number || "");
  setText("#preview-date", data.date ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(`${data.date}T12:00:00`)) : "");
  const logo = document.querySelector("#preview-logo");
  logo.hidden = !data.company.logo;
  if (data.company.logo) logo.src = data.company.logo;

  const previewItems = document.querySelector("#preview-items");
  previewItems.replaceChildren();
  data.items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "table-row paper-item";
    [item.name || "Item", String(item.quantity), formatMoney(item.price), formatMoney(item.quantity * item.price)].forEach((value) => {
      const cell = document.createElement("span");
      cell.textContent = value;
      row.append(cell);
    });
    previewItems.append(row);
  });
  setText("#preview-subtotal", formatMoney(totals.subtotal));
  setText("#preview-discount-rate", String(totals.discountRate));
  setText("#preview-discount", `− ${formatMoney(totals.discount)}`);
  setText("#preview-gst-rate", String(totals.gstRate));
  setText("#preview-gst", formatMoney(totals.gst));
  setText("#preview-total", formatMoney(totals.total));
}

function loadInvoices() {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(parsed) ? parsed.filter((invoice) => invoice && typeof invoice.id === "string") : [];
  } catch {
    setTimeout(() => setStatus("Saved invoice history could not be read. New invoices can still be created.", true), 0);
    return [];
  }
}

function saveInvoices() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(invoices));
    return true;
  } catch {
    setStatus("Could not save invoice history. This browser may be out of storage space.", true);
    return false;
  }
}

function renderHistory() {
  const query = document.querySelector("#history-search").value.trim().toLowerCase();
  const historyList = document.querySelector("#history-list");
  const matches = invoices.filter((invoice) =>
    `${invoice.number} ${invoice.customer?.name || ""} ${invoice.company?.name || ""}`.toLowerCase().includes(query));
  historyList.replaceChildren();
  document.querySelector("#history-count").textContent = String(invoices.length);
  document.querySelector("#empty-history").hidden = matches.length > 0;
  if (invoices.length === 0) {
    document.querySelector("#empty-history").textContent = "Saved invoices will appear here.";
  } else if (matches.length === 0) {
    document.querySelector("#empty-history").textContent = "No invoices match your search.";
  }
  matches.forEach((invoice) => {
    const card = document.createElement("article");
    card.className = "history-card";
    const details = document.createElement("div");
    details.className = "history-main";
    const title = document.createElement("strong");
    title.textContent = invoice.customer?.name || "Unnamed customer";
    const subtitle = document.createElement("span");
    subtitle.textContent = `${invoice.number} · ${formatMoney(calculate(invoice).total)}`;
    details.append(title, subtitle);
    const actions = document.createElement("div");
    actions.className = "history-actions";
    [["edit", "Edit"], ["delete", "Delete"]].forEach(([action, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.action = action;
      button.dataset.invoiceId = invoice.id;
      button.className = action === "delete" ? "delete-button" : "";
      button.textContent = label;
      actions.append(button);
    });
    card.append(details, actions);
    historyList.append(card);
  });
}

function clearEditor() {
  form.reset();
  itemList.replaceChildren();
  addItem();
  logoData = "";
  editingId = "";
  document.querySelector("#invoice-number").value = newInvoiceNumber();
  document.querySelector("#invoice-date").value = localDate();
  document.querySelector("#save-invoice").textContent = "Save invoice";
  setStatus("");
  renderInvoice();
}

function loadInvoice(invoice) {
  document.querySelector("#company-name").value = invoice.company?.name || "";
  document.querySelector("#company-contact").value = invoice.company?.contact || "";
  document.querySelector("#company-address").value = invoice.company?.address || "";
  document.querySelector("#customer-name").value = invoice.customer?.name || "";
  document.querySelector("#customer-email").value = invoice.customer?.email || "";
  document.querySelector("#customer-address").value = invoice.customer?.address || "";
  document.querySelector("#invoice-number").value = invoice.number || "";
  document.querySelector("#invoice-date").value = invoice.date || localDate();
  document.querySelector("#gst-rate").value = String(invoice.gstRate ?? 18);
  document.querySelector("#discount-rate").value = String(invoice.discountRate ?? 0);
  itemList.replaceChildren(...(invoice.items || []).map(addItem));
  if (!invoice.items?.length) addItem();
  logoData = invoice.company?.logo || "";
  editingId = invoice.id;
  document.querySelector("#save-invoice").textContent = "Update invoice";
  setStatus(`Editing ${invoice.number}. Save to update this invoice.`);
  renderInvoice(invoice);
  document.querySelector("#company-name").focus();
}

document.querySelector("#add-item").addEventListener("click", () => {
  addItem();
  renderInvoice();
});
itemList.addEventListener("input", renderInvoice);
itemList.addEventListener("click", (event) => {
  const button = event.target.closest(".remove-item");
  if (!button) return;
  const rows = [...itemList.querySelectorAll(".item-row")];
  if (rows.length > 1) button.closest(".item-row").remove();
  else {
    button.closest(".item-row").querySelector('[data-item-field="name"]').value = "";
    button.closest(".item-row").querySelector('[data-item-field="price"]').value = "";
    button.closest(".item-row").querySelector('[data-item-field="quantity"]').value = "1";
  }
  renderInvoice();
});
form.addEventListener("input", () => renderInvoice());
form.addEventListener("change", () => renderInvoice());

document.querySelector("#logo-input").addEventListener("change", () => {
  const file = document.querySelector("#logo-input").files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) {
    setStatus("Choose an image file smaller than 8 MB.", true);
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => setStatus("The selected logo could not be read.", true);
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => setStatus("The selected logo could not be decoded.", true);
    image.onload = () => {
      const scale = Math.min(1, 500 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      logoData = canvas.toDataURL("image/png");
      setStatus("Logo added to this invoice.");
      renderInvoice();
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
});

document.querySelector("#save-invoice").addEventListener("click", () => {
  if (!form.reportValidity()) return;
  const data = getFormData();
  if (!data.company.name || !data.customer.name || !data.number || !data.date) {
    setStatus("Add your company name, customer name, invoice number, and date before saving.", true);
    return;
  }
  if (!data.items.length || data.items.some((item) => !item.name || item.quantity <= 0)) {
    setStatus("Add at least one product or service with a description and quantity.", true);
    return;
  }
  const invoice = { ...data, id: editingId || `${Date.now()}-${Math.random().toString(16).slice(2)}`, updatedAt: new Date().toISOString() };
  const existingIndex = invoices.findIndex((item) => item.id === invoice.id);
  if (existingIndex >= 0) invoices[existingIndex] = invoice;
  else invoices.unshift(invoice);
  if (!saveInvoices()) return;
  editingId = invoice.id;
  document.querySelector("#save-invoice").textContent = "Update invoice";
  renderHistory();
  setStatus(`Invoice ${invoice.number} saved in this browser.`);
});

document.querySelector("#history-search").addEventListener("input", renderHistory);
document.querySelector("#history-list").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const invoice = invoices.find((item) => item.id === button.dataset.invoiceId);
  if (!invoice) return;
  if (button.dataset.action === "edit") {
    loadInvoice(invoice);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  invoices = invoices.filter((item) => item.id !== invoice.id);
  if (!saveInvoices()) {
    invoices.unshift(invoice);
    return;
  }
  if (editingId === invoice.id) clearEditor();
  renderHistory();
  setStatus(`Invoice ${invoice.number} deleted.`);
});

document.querySelector("#new-invoice").addEventListener("click", clearEditor);
document.querySelector("#download-pdf").addEventListener("click", () => window.print());
document.querySelector("#print-invoice").addEventListener("click", () => window.print());
const themeToggle = document.querySelector("#theme-toggle");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme === "light" ? "light" : "dark";
  themeToggle.textContent = theme === "light" ? "☾" : "☼";
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "light" ? "dark" : "light"} mode`);
}
let savedTheme = "dark";
try {
  savedTheme = localStorage.getItem(themeKey) || "dark";
} catch {
  setStatus("Theme preference cannot be saved by this browser.");
}
applyTheme(savedTheme);
themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(theme);
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    setStatus("Theme changed, but this browser could not save your preference.", true);
  }
});

document.querySelector("#history-search").value = "";
addItem();
document.querySelector("#invoice-number").value = newInvoiceNumber();
document.querySelector("#invoice-date").value = localDate();
renderInvoice();
renderHistory();
