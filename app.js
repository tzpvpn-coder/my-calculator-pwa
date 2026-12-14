
const screen = document.getElementById("screen");
const history = document.getElementById("history");

let expression = "";
let finished = false;

function updateDisplay() {
  screen.textContent = expression || "0";
}

function clearAll() {
  expression = "";
  history.textContent = "";
  finished = false;
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  updateDisplay();
}

function addValue(value) {
  if (finished && /[0-9.]/.test(value)) {
    expression = "";
    history.textContent = "";
  }

  finished = false;

  const operators = ["+", "-", "×", "÷"];

  if (operators.includes(value)) {
    if (!expression && value !== "-") return;

    if (operators.includes(expression.slice(-1))) {
      expression = expression.slice(0, -1);
    }
  }

  if (value === ".") {
    const current = expression.split(/[+\-×÷]/).pop();
    if (current.includes(".")) return;
    if (!current) value = "0.";
  }

  expression += value;
  updateDisplay();
}

function calculate() {
  if (!expression) return;

  try {
    let safe = expression
      .replace(/×/g, "*")
      .replace(/÷/g, "/");

    if (!/^[0-9+\-*/.()% ]+$/.test(safe)) {
      throw new Error("Invalid");
    }

    const result = Function('"use strict"; return (' + safe + ')')();

    if (!Number.isFinite(result)) {
      throw new Error("Invalid");
    }

    history.textContent = expression + " =";
    expression = String(Number(result.toPrecision(12)));
    finished = true;
    updateDisplay();

  } catch (error) {
    screen.textContent = "Error";
    expression = "";
    finished = true;
  }
}

document.querySelector(".buttons").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  if (action === "clear") clearAll();
  else if (action === "delete") deleteLast();
  else if (action === "calculate") calculate();
  else if (action === "sign") {
    if (expression) {
      expression = expression.startsWith("-")
        ? expression.slice(1)
        : "-" + expression;
      updateDisplay();
    }
  }
  else if (value !== undefined) addValue(value);
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.]$/.test(event.key)) addValue(event.key);
  else if (event.key === "+") addValue("+");
  else if (event.key === "-") addValue("-");
  else if (event.key === "*") addValue("×");
  else if (event.key === "/") {
    event.preventDefault();
    addValue("÷");
  }
  else if (event.key === "Enter" || event.key === "=") calculate();
  else if (event.key === "Backspace") deleteLast();
  else if (event.key === "Escape") clearAll();
});

// Register offline service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.log("SW error:", error));
  });
}

updateDisplay();
