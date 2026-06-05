// Expense Tracker - script.js
// IIFE to avoid polluting global scope
(() => {
  const STORAGE_KEY = "expenseTrackerTransactions";
  const THEME_KEY = "expenseTrackerTheme";

  let transactions = [];

  // ==== DOM Elements ====
  const form = document.getElementById("transaction-form");
  const titleInput = document.getElementById("title");
  const amountInput = document.getElementById("amount");
  const typeSelect = document.getElementById("type");
  const listEl = document.getElementById("transaction-list");
  const emptyMsg = document.getElementById("empty-message");
  const balanceEl = document.getElementById("balance");
  const incomeEl = document.getElementById("total-income");
  const expenseEl = document.getElementById("total-expense");
  const themeToggleBtn = document.getElementById("theme-toggle");

  // ==== Utility Functions ====
  const formatCurrency = (value) => {
    const sign = value < 0 ? "-" : "";
    return `${sign}$${Math.abs(value).toFixed(2)}`;
  };

  const saveTransactions = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  };

  const loadTransactions = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      try {
        transactions = JSON.parse(data);
      } catch (e) {
        console.error("Failed to parse stored transactions", e);
        transactions = [];
      }
    }
  };

  // ==== Rendering ====
  const renderList = () => {
    // Clear existing rows
    listEl.innerHTML = "";
    if (transactions.length === 0) {
      emptyMsg.style.display = "block";
      return;
    }
    emptyMsg.style.display = "none";
    // Build rows
    transactions.forEach((tx) => {
      const tr = document.createElement("tr");
      const titleTd = document.createElement("td");
      titleTd.textContent = tx.title;
      const amountTd = document.createElement("td");
      amountTd.textContent = formatCurrency(tx.amount);
      amountTd.classList.add(tx.type === "income" ? "income" : "expense");
      const typeTd = document.createElement("td");
      typeTd.textContent = tx.type.charAt(0).toUpperCase() + tx.type.slice(1);
      const dateTd = document.createElement("td");
      const date = new Date(tx.date);
      dateTd.textContent = date.toLocaleDateString();
      const actionTd = document.createElement("td");
      const delBtn = document.createElement("button");
      delBtn.className = "delete-btn";
      delBtn.innerHTML = "&#x274C;"; // cross mark
      delBtn.title = "Delete transaction";
      delBtn.addEventListener("click", () => deleteTransaction(tx.id));
      actionTd.appendChild(delBtn);

      tr.appendChild(titleTd);
      tr.appendChild(amountTd);
      tr.appendChild(typeTd);
      tr.appendChild(dateTd);
      tr.appendChild(actionTd);
      listEl.appendChild(tr);
    });
  };

  const updateSummary = () => {
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpense;
    balanceEl.textContent = formatCurrency(balance);
    incomeEl.textContent = formatCurrency(totalIncome);
    expenseEl.textContent = formatCurrency(totalExpense);
  };

  // ==== CRUD Operations ====
  const addTransaction = (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const amountRaw = amountInput.value.trim();
    const type = typeSelect.value;
    // Validation
    if (!title) {
      alert("Please enter a transaction title.");
      return;
    }
    if (!amountRaw || isNaN(amountRaw) || Number(amountRaw) <= 0) {
      alert("Enter a valid amount greater than zero.");
      return;
    }
    const amount = Number(parseFloat(amountRaw).toFixed(2));
    const tx = {
      id: Date.now(),
      title,
      amount,
      type,
      date: new Date().toISOString(),
    };
    transactions.push(tx);
    saveTransactions();
    renderList();
    updateSummary();
    form.reset();
    titleInput.focus();
  };

  const deleteTransaction = (id) => {
    if (!confirm("Delete this transaction?")) return;
    transactions = transactions.filter((t) => t.id !== id);
    saveTransactions();
    renderList();
    updateSummary();
  };

  // ==== Theme ====
  const applyTheme = (theme) => {
    if (theme === "dark") {
      document.body.classList.add("dark");
      themeToggleBtn.textContent = "☀️";
    } else {
      document.body.classList.remove("dark");
      themeToggleBtn.textContent = "🌙";
    }
    localStorage.setItem(THEME_KEY, theme);
  };

  const toggleTheme = () => {
    const current = document.body.classList.contains("dark") ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  };

  const initTheme = () => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) {
      applyTheme(saved);
    } else {
      // default to light
      applyTheme("light");
    }
  };

  // ==== Initialization ====
  const init = () => {
    loadTransactions();
    renderList();
    updateSummary();
    initTheme();
    form.addEventListener("submit", addTransaction);
    themeToggleBtn.addEventListener("click", toggleTheme);
  };

  // Run when DOM is ready
  if (document.readyState !== "loading") {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
