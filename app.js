/* js/app.js */

const display = document.getElementById('display');
const historyDisplay = document.getElementById('history');

let currentExpression = '';
let lastResult = null;
let isNewCalculation = false;
let angleMode = 'DEG'; // DEG or RAD
let memory = 0;

// ── Utilidades de ángulo ──────────────────────────────────────────────────────
function toRad(x) {
  return angleMode === 'DEG' ? (x * Math.PI) / 180 : x;
}
function toDeg(x) {
  return angleMode === 'RAD' ? (x * 180) / Math.PI : x;
}

// ── Actualizar pantalla ───────────────────────────────────────────────────────
function updateDisplay(value) {
  if (display) display.value = value;
}

function updateHistory(expr) {
  if (historyDisplay) historyDisplay.textContent = expr;
}

// ── Agregar valor a la expresión ──────────────────────────────────────────────
function append(value) {
  if (isNewCalculation && !isOperator(value)) {
    currentExpression = '';
    isNewCalculation = false;
  }
  if (isNewCalculation && isOperator(value)) {
    currentExpression = lastResult !== null ? String(lastResult) : '';
    isNewCalculation = false;
  }
  currentExpression += value;
  updateDisplay(currentExpression);
}

function isOperator(v) {
  return ['+', '-', '*', '/', '%', '^'].includes(v);
}

// ── Limpiar pantalla ──────────────────────────────────────────────────────────
function clearDisplay() {
  currentExpression = '';
  lastResult = null;
  isNewCalculation = false;
  updateDisplay('');
  updateHistory('');
}

// ── Borrar último carácter ────────────────────────────────────────────────────
function deleteLast() {
  if (isNewCalculation) {
    clearDisplay();
    return;
  }
  currentExpression = currentExpression.slice(0, -1);
  updateDisplay(currentExpression);
}

// ── Cambiar signo ─────────────────────────────────────────────────────────────
function toggleSign() {
  if (!currentExpression) return;
  if (currentExpression.startsWith('-')) {
    currentExpression = currentExpression.slice(1);
  } else {
    currentExpression = '-' + currentExpression;
  }
  updateDisplay(currentExpression);
}

// ── Porcentaje ────────────────────────────────────────────────────────────────
function percentage() {
  if (!currentExpression) return;
  try {
    const val = safeEval(currentExpression);
    currentExpression = String(val / 100);
    updateDisplay(currentExpression);
  } catch {
    updateDisplay('Error');
  }
}

// ── Funciones trigonométricas ─────────────────────────────────────────────────
function applyTrig(fn) {
  if (!currentExpression) return;
  try {
    const val = safeEval(currentExpression);
    let result;
    switch (fn) {
      case 'sin':  result = Math.sin(toRad(val)); break;
      case 'cos':  result = Math.cos(toRad(val)); break;
      case 'tan':  result = Math.tan(toRad(val)); break;
      case 'asin': result = toDeg(Math.asin(val)); break;
      case 'acos': result = toDeg(Math.acos(val)); break;
      case 'atan': result = toDeg(Math.atan(val)); break;
      case 'sinh': result = Math.sinh(val); break;
      case 'cosh': result = Math.cosh(val); break;
      case 'tanh': result = Math.tanh(val); break;
      default: return;
    }
    if (!isFinite(result) || isNaN(result)) throw new Error('Undefined');
    result = roundResult(result);
    updateHistory(`${fn}(${currentExpression}) =`);
    currentExpression = String(result);
    lastResult = result;
    isNewCalculation = true;
    updateDisplay(result);
  } catch {
    updateDisplay('Error');
  }
}

// ── Logaritmos y exponenciales ────────────────────────────────────────────────
function applyMath(fn) {
  if (!currentExpression) return;
  try {
    const val = safeEval(currentExpression);
    let result;
    switch (fn) {
      case 'log':   result = Math.log10(val); break;
      case 'ln':    result = Math.log(val); break;
      case 'exp':   result = Math.exp(val); break;
      case 'sqrt':  result = Math.sqrt(val); break;
      case 'cbrt':  result = Math.cbrt(val); break;
      case 'abs':   result = Math.abs(val); break;
      case 'floor': result = Math.floor(val); break;
      case 'ceil':  result = Math.ceil(val); break;
      case 'round': result = Math.round(val); break;
      case '1/x':   result = 1 / val; break;
      case 'x2':    result = Math.pow(val, 2); break;
      case 'x3':    result = Math.pow(val, 3); break;
      case '10x':   result = Math.pow(10, val); break;
      case 'ex':    result = Math.exp(val); break;
      case 'fact':  result = factorial(val); break;
      default: return;
    }
    if (!isFinite(result) || isNaN(result)) throw new Error('Undefined');
    result = roundResult(result);
    updateHistory(`${fn}(${currentExpression}) =`);
    currentExpression = String(result);
    lastResult = result;
    isNewCalculation = true;
    updateDisplay(result);
  } catch {
    updateDisplay('Error');
  }
}

// ── Factorial ─────────────────────────────────────────────────────────────────
function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) throw new Error('Factorial only for non-negative integers');
  if (n > 170) throw new Error('Overflow');
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

// ── Constantes ────────────────────────────────────────────────────────────────
function insertConstant(c) {
  const constants = {
    pi: Math.PI,
    e:  Math.E,
    phi: (1 + Math.sqrt(5)) / 2,
  };
  if (constants[c] !== undefined) {
    if (isNewCalculation) { currentExpression = ''; isNewCalculation = false; }
    currentExpression += constants[c];
    updateDisplay(currentExpression);
  }
}

// ── Memoria ───────────────────────────────────────────────────────────────────
function memoryStore() {
  try {
    memory = safeEval(currentExpression);
  } catch { /* no guardar si hay error */ }
}

function memoryRecall() {
  if (isNewCalculation) { currentExpression = ''; isNewCalculation = false; }
  currentExpression += memory;
  updateDisplay(currentExpression);
}

function memoryClear() { memory = 0; }

function memoryAdd() {
  try { memory += safeEval(currentExpression); } catch { /* ignorar */ }
}

function memorySubtract() {
  try { memory -= safeEval(currentExpression); } catch { /* ignorar */ }
}

// ── Modo de ángulo ────────────────────────────────────────────────────────────
function toggleAngleMode() {
  angleMode = angleMode === 'DEG' ? 'RAD' : 'DEG';
  const btn = document.getElementById('angleBtn');
  if (btn) btn.textContent = angleMode;
}

// ── Evaluación segura ─────────────────────────────────────────────────────────
function safeEval(expr) {
  if (!expr || expr.trim() === '') throw new Error('Empty expression');

  // Sustituir ^ por ** para potencias
  let sanitized = expr
    .replace(/\^/g, '**')
    .replace(/π/g, Math.PI)
    .replace(/℮/g, Math.E);

  // Validar caracteres permitidos
  if (!/^[\d\s\+\-\*\/\.\(\)\%\,e]+$/.test(sanitized)) {
    throw new Error('Invalid characters');
  }

  // Evaluar con Function (sandbox mínimo)
  // eslint-disable-next-line no-new-func
  const result = Function('"use strict"; return (' + sanitized + ')')();

  if (typeof result !== 'number') throw new Error('Non-numeric result');
  return result;
}

// ── Redondeo para evitar errores de punto flotante ────────────────────────────
function roundResult(val) {
  // Evitar 0.1+0.2 = 0.30000000000000004
  return parseFloat(val.toPrecision(12));
}

// ── Calcular resultado ────────────────────────────────────────────────────────
function calculate() {
  if (!currentExpression) return;
  try {
    const result = safeEval(currentExpression);
    if (!isFinite(result)) throw new Error('Infinite result');
    const rounded = roundResult(result);
    updateHistory(currentExpression + ' =');
    lastResult = rounded;
    currentExpression = String(rounded);
    isNewCalculation = true;
    updateDisplay(rounded);
  } catch (err) {
    updateDisplay('Error');
    currentExpression = '';
    isNewCalculation = false;
  }
}

// ── Soporte de teclado ────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  const key = e.key;
  if (key >= '0' && key <= '9') { append(key); return; }
  if (['+', '-', '*', '/', '.', '(', ')'].includes(key)) { append(key); return; }
  if (key === 'Enter' || key === '=') { e.preventDefault(); calculate(); return; }
  if (key === 'Backspace') { deleteLast(); return; }
  if (key === 'Escape') { clearDisplay(); return; }
  if (key === '%') { percentage(); return; }
});
