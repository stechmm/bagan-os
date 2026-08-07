/* ==========================================================================
   BAGAN OS - SCIENTIFIC CALCULATOR APP
   ========================================================================== */

const CalculatorApp = (function () {
  function init(containerEl, params) {
    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; padding:18px; background:#0b0f19; font-family:'JetBrains Mono', monospace;">
        <!-- Display Output -->
        <div style="background:rgba(0,0,0,0.4); border:1px solid rgba(255,255,255,0.1); border-radius:var(--radius-md); padding:14px; text-align:right; margin-bottom:14px;">
          <div style="font-size:12px; color:var(--text-muted); min-height:16px;" id="calc-history"></div>
          <div style="font-size:28px; font-weight:700; color:var(--accent-cyan); overflow:hidden;" id="calc-display">0</div>
        </div>

        <!-- Button Grid -->
        <div style="flex:1; display:grid; grid-template-columns:repeat(4, 1fr); gap:10px;">
          <button class="notepad-btn" onclick="CalculatorApp.press('C')" style="color:var(--accent-orange);">C</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('(')">(</button>
          <button class="notepad-btn" onclick="CalculatorApp.press(')')">)</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('/')" style="color:var(--accent-cyan);">÷</button>

          <button class="notepad-btn" onclick="CalculatorApp.press('7')">7</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('8')">8</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('9')">9</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('*')" style="color:var(--accent-cyan);">×</button>

          <button class="notepad-btn" onclick="CalculatorApp.press('4')">4</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('5')">5</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('6')">6</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('-')" style="color:var(--accent-cyan);">-</button>

          <button class="notepad-btn" onclick="CalculatorApp.press('1')">1</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('2')">2</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('3')">3</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('+')" style="color:var(--accent-cyan);">+</button>

          <button class="notepad-btn" onclick="CalculatorApp.press('0')" style="grid-column:span 2;">0</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('.')">.</button>
          <button class="notepad-btn" onclick="CalculatorApp.press('=')" style="background:var(--accent-cyan); color:#000; font-weight:bold; border:none;">=</button>
        </div>
      </div>
    `;
  }

  let expr = "";

  function press(val) {
    const display = document.getElementById('calc-display');
    const history = document.getElementById('calc-history');
    if (!display) return;

    if (val === 'C') {
      expr = "";
      display.textContent = "0";
      if (history) history.textContent = "";
    } else if (val === '=') {
      try {
        const res = Function('"use strict";return (' + expr + ')')();
        if (history) history.textContent = `${expr} =`;
        display.textContent = res;
        expr = String(res);
      } catch (err) {
        display.textContent = "Error";
        expr = "";
      }
    } else {
      if (display.textContent === "0" || display.textContent === "Error") {
        expr = val;
      } else {
        expr += val;
      }
      display.textContent = expr;
    }
  }

  return { init, press };
})();

window.CalculatorApp = CalculatorApp;

