const API_URL = "http://127.0.0.1:5000/calculate"; // Flask endpoint

const display = document.getElementById("display");
const degToggle = document.getElementById("degToggle");
const modeLabel = document.getElementById("modeLabel");
const themeBtn = document.getElementById("themeBtn");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");

let memory = 0;  // M+, M-, MR, MC
let history = JSON.parse(localStorage.getItem("calc_history") || "[]");

// ---- UI helpers ----
function setModeLabel() {
  const mode = degToggle.checked ? "Degrees" : "Radians";
  document.getElementById("degLabel").textContent = mode;
  modeLabel.textContent = mode;
}
setModeLabel();

// Theme
themeBtn.addEventListener("click", () => {
  const b = document.body;
  b.classList.toggle("theme-light");
  b.classList.toggle("theme-dark");
});

// Render history
function renderHistory() {
  historyList.innerHTML = "";
  history.slice().reverse().forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.expr} = ${item.result}`;
    li.className = "history-item";
    li.style.listStyle = "none";
    li.style.padding = "6px 4px";
    li.style.borderBottom = "1px solid #ffffff14";
    li.style.cursor = "pointer";
    li.title = "Click to reuse";
    li.addEventListener("click", () => {
      display.value = item.result.toString();
    });
    historyList.appendChild(li);
  });
}
renderHistory();

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  localStorage.removeItem("calc_history");
  renderHistory();
});

// Insert text into display
function insertText(txt) {
  display.value += txt;
}

// Handle scientific buttons with degree/radian variants
function wireSciButtons() {
  document.querySelectorAll(".deg-btn, .inv-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const isDeg = degToggle.checked;
      const degExpr = btn.getAttribute("data-deg");
      const radExpr = btn.getAttribute("data-rad");
      insertText(isDeg ? degExpr : radExpr);
    });
  });
}
wireSciButtons();

// Generic buttons
document.querySelectorAll("button[data-insert]").forEach(btn => {
  // Skip deg/inv handled above
  if (btn.classList.contains("deg-btn") || btn.classList.contains("inv-btn")) return;

  btn.addEventListener("click", () => {
    insertText(btn.getAttribute("data-insert"));
  });
});

document.querySelectorAll("button[data-action]").forEach(btn => {
  btn.addEventListener("click", async () => {
    const action = btn.getAttribute("data-action");
    if (action === "clear") {
      display.value = "";
    } else if (action === "backspace") {
      display.value = display.value.slice(0, -1);
    } else if (action === "equals") {
      await evaluate();
    } else if (action === "mc") {
      memory = 0;
    } else if (action === "mr") {
      insertText(memory.toString());
    } else if (action === "mplus") {
      // Try to add current evaluated value to memory
      const v = await evaluateSilently();
      if (v !== null) memory += v;
    } else if (action === "mminus") {
      const v = await evaluateSilently();
      if (v !== null) memory -= v;
    }
  });
});

// Degree toggle label update
degToggle.addEventListener("change", setModeLabel);

// Keyboard support
window.addEventListener("keydown", async (e) => {
  const key = e.key;

  // Allow numbers/operators
  const allowed = "0123456789+-*/().%^";
  if (allowed.includes(key)) {
    insertText(key);
    e.preventDefault();
    return;
  }
  if (key === "Backspace") {
    display.value = display.value.slice(0, -1);
    e.preventDefault();
    return;
  }
  if (key === "Enter" || key === "=") {
    await evaluate();
    e.preventDefault();
    return;
  }
});

// Replace ^ with **, modulo % left as-is (Python supports %)
function normalizeExpression(expr) {
  return expr.replace(/\^/g, "**");
}

async function evaluateSilently() {
  if (!display.value.trim()) return 0;
  const raw = display.value;
  const expression = normalizeExpression(raw);

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        expression,
        mode: degToggle.checked ? "deg" : "rad"
      })
    });
    const data = await res.json();
    if (data.result !== undefined) {
      return Number(data.result);
    }
    return null;
  } catch {
    return null;
  }
}

async function evaluate() {
  if (!display.value.trim()) return;
  const raw = display.value;
  const expression = normalizeExpression(raw);

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        expression,
        mode: degToggle.checked ? "deg" : "rad"
      })
    });
    const data = await res.json();
    if (data.result !== undefined) {
      display.value = data.result;
      // Save to history
      history.push({ expr: raw, result: data.result });
      if (history.length > 50) history.shift();
      localStorage.setItem("calc_history", JSON.stringify(history));
      renderHistory();
    } else {
      display.value = "Math Error";
    }
  } catch (e) {
    display.value = "Math Error";
  }
}
