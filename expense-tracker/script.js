const STORAGE_KEY = "mathan-expense-tracker-transactions";

const form = document.querySelector("#transaction-form");
const addButton = document.querySelector("#add-button");
const list = document.querySelector("#transaction-list");
const emptyState = document.querySelector("#empty-state");
const statusMessage = document.querySelector("#status");
const balanceOutput = document.querySelector("#balance");
const incomeOutput = document.querySelector("#income-total");
const expenseOutput = document.querySelector("#expense-total");
const countOutput = document.querySelector("#transaction-count");
const dateInput = document.querySelector("#date");
const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

let transactions = [];
let storageReady = true;

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function readTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    const valid = Array.isArray(parsed) && parsed.every((item) =>
      item &&
      typeof item.id === "string" &&
      (item.type === "income" || item.type === "expense") &&
      typeof item.category === "string" &&
      typeof item.date === "string" &&
      Number.isFinite(item.amount) &&
      item.amount > 0
    );

    if (!valid) throw new Error("Saved transactions have an invalid format.");
    return parsed;
  } catch (error) {
    storageReady = false;
    addButton.disabled = true;
    setStatus("Saved data could not be read. Storage is unavailable or the saved data is invalid.", true);
    return [];
  }
}

function saveTransactions(nextTransactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTransactions));
    return true;
  } catch (error) {
    setStatus("Could not save your transaction. Check browser storage and try again.", true);
    return false;
  }
}

function formatAmount(amount) {
  return currencyFormatter.format(amount);
}

function formatDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function renderSummary() {
  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  balanceOutput.textContent = formatAmount(income - expenses);
  incomeOutput.textContent = formatAmount(income);
  expenseOutput.textContent = formatAmount(expenses);
  countOutput.textContent = `${transactions.length} ${transactions.length === 1 ? "entry" : "entries"}`;
}

function renderTransactions() {
  list.replaceChildren();
  emptyState.hidden = transactions.length > 0;

  const newestFirst = [...transactions].sort((first, second) =>
    second.date.localeCompare(first.date) || second.id.localeCompare(first.id)
  );

  newestFirst.forEach((transaction) => {
    const item = document.createElement("li");
    item.className = "transaction-row";

    const info = document.createElement("div");
    info.className = "transaction-info";

    const category = document.createElement("p");
    category.className = "transaction-category";
    category.textContent = transaction.category;

    const date = document.createElement("p");
    date.className = "transaction-date";
    date.textContent = `${transaction.type === "income" ? "Income" : "Expense"} · ${formatDate(transaction.date)}`;

    const amount = document.createElement("span");
    amount.className = `transaction-amount ${transaction.type}`;
    amount.textContent = `${transaction.type === "income" ? "+" : "−"}${formatAmount(transaction.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${transaction.category} transaction`);
    deleteButton.addEventListener("click", () => deleteTransaction(transaction.id));

    info.append(category, date);
    item.append(info, amount, deleteButton);
    list.append(item);
  });

  renderSummary();
}

function deleteTransaction(id) {
  const updatedTransactions = transactions.filter((transaction) => transaction.id !== id);
  if (!saveTransactions(updatedTransactions)) return;

  transactions = updatedTransactions;
  renderTransactions();
  setStatus("Transaction deleted.");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!storageReady) return;

  const formData = new FormData(form);
  const amount = Number(formData.get("amount"));
  const category = String(formData.get("category")).trim();
  const date = String(formData.get("date"));
  const type = String(formData.get("type"));

  if (!category || !date || !Number.isFinite(amount) || amount <= 0) {
    setStatus("Enter a category, date, and amount greater than zero.", true);
    return;
  }

  const transaction = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    category,
    date,
    amount
  };
  const updatedTransactions = [...transactions, transaction];
  if (!saveTransactions(updatedTransactions)) return;

  transactions = updatedTransactions;
  renderTransactions();
  form.reset();
  dateInput.value = localDateString(new Date());
  setStatus("Transaction added.");
});

dateInput.value = localDateString(new Date());
transactions = readTransactions();
renderTransactions();
