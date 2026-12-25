import {
  initOffcanvas,
  closeOffcanvas
} from './offcanvas.js';

import { initModals } from './modal.js';

/* ---------- Initialise components ---------- */

initOffcanvas();
initModals();

const $ = id => document.getElementById(id);

/* ---------- Responsive navigation ---------- */

const desktopBreakpoint = window.matchMedia('(min-width: 992px)');

desktopBreakpoint.addEventListener('change', event => {
  if (event.matches) {
    closeOffcanvas($('sidenav'));
  }
});

/* ---------- Footer year ---------- */

const currentYear = $('currentYear');

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* ---------- Gauge construction ---------- */

const CX = 100, CY = 100, R = 78;

const toPoint = angleDeg => {
  const rad = (angleDeg * Math.PI) / 180;

  return {
    x: CX + R * Math.cos(rad),
    y: CY - R * Math.sin(rad)
  };
};

const arcPath = (a1, a2) => {
  const p1 = toPoint(a1);
  const p2 = toPoint(a2);

  return `M ${p1.x} ${p1.y} A ${R} ${R} 0 0 1 ${p2.x} ${p2.y}`;
};

/* BMI 15–40 mapped across 180–0 degrees */

const bmiToAngle = bmi => {
  const clamped = Math.max(15, Math.min(40, bmi));
  const f = (clamped - 15) / (40 - 15);

  return 180 - f * 180;
};

const bands = [
  { from: 15, to: 18.5, color: '#5A8FB8' },
  { from: 18.5, to: 25, color: '#4E9B72' },
  { from: 25, to: 30, color: '#D98B2B' },
  { from: 30, to: 40, color: '#C1443C' }
];

const bandsGroup = $('gaugeBands');

bands.forEach(b => {
  const a1 = bmiToAngle(b.from);
  const a2 = bmiToAngle(b.to);

  const path = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'path'
  );

  path.setAttribute('d', arcPath(a1, a2));
  path.setAttribute('stroke', b.color);
  path.setAttribute('stroke-width', '14');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke-linecap', 'butt');

  bandsGroup.appendChild(path);
});

/* ---------- Gauge needle ---------- */

const needle = $('needle');

const setNeedle = bmi => {
  const angle = bmiToAngle(bmi);
  const rotation = 90 - angle;

  needle.style.transform = `rotate(${rotation}deg)`;
};

setNeedle(15);

/* ---------- BMI calculator ---------- */

const bmiForm = $('bmiForm');
const heightInput = $('height');
const weightInput = $('weight');
const bmiOutput = $('bmiOutput');
const statusDiv = $('status');
const adviceDiv = $('healthAdvice');

/* ---------- Validation ---------- */

const showFieldError = (fieldId, message) => {
  const input = $(fieldId);
  const error = $(`${fieldId}-error`);

  if (!input || !error) return;

  input.classList.add('input-error');
  input.setAttribute('aria-invalid', 'true');

  error.textContent = message;
};

const clearFieldError = fieldId => {
  const input = $(fieldId);
  const error = $(`${fieldId}-error`);

  if (!input || !error) return;

  input.classList.remove('input-error');
  input.removeAttribute('aria-invalid');

  error.textContent = '';
};

const clearAllErrors = () => {
  clearFieldError('height');
  clearFieldError('weight');
};

/* ---------- Reset results ---------- */

const resetResult = () => {
  bmiOutput.textContent = '0';
  statusDiv.textContent = '';

  adviceDiv.hidden = true;
  adviceDiv.textContent = '';

  setNeedle(15);
};

const reset = () => {
  resetResult();
  clearAllErrors();
};

/* ---------- Calculate BMI ---------- */

const calculate = () => {
  const height = heightInput.valueAsNumber;
  const weight = weightInput.valueAsNumber;

  clearAllErrors();

  let hasError = false;

  if (!Number.isFinite(height)) {
    showFieldError('height', 'Please enter your height.');
    hasError = true;
  } else if (height < 100 || height > 250) {
    showFieldError('height', 'Enter a value between 100 and 250.');
    hasError = true;
  }

  if (!Number.isFinite(weight)) {
    showFieldError('weight', 'Please enter your weight.');
    hasError = true;
  } else if (weight < 30 || weight > 300) {
    showFieldError('weight', 'Enter a value between 30 and 300.');
    hasError = true;
  }

  if (hasError) {
    resetResult();
    bmiForm.querySelector('.input-error')?.focus();
    return;
  }

  const bmi = weight / ((height / 100) ** 2);

  bmiOutput.textContent = bmi.toFixed(1);

  setNeedle(bmi);

  let status = '';
  let advice = '';

  if (bmi < 18.5) {
    status = 'underweight';
    advice = 'Consider a balanced diet and speaking to a healthcare professional if needed.';

  } else if (bmi < 25) {
    status = 'a normal weight';
    advice = 'Maintain your healthy lifestyle with regular activity and balanced meals.';

  } else if (bmi < 30) {
    status = 'overweight';
    advice = 'Regular exercise and balanced nutrition may help improve health.';

  } else {
    status = 'in the obese range';
    advice = 'Please consult a healthcare professional for personalised guidance.';
  }

  statusDiv.textContent = `Your BMI indicates you are ${status}.`;

  adviceDiv.textContent = advice;
  adviceDiv.hidden = false;
};

/* ---------- BMI events ---------- */

bmiForm.addEventListener('submit', event => {
  event.preventDefault();
  calculate();
});

heightInput.addEventListener('input', reset);
weightInput.addEventListener('input', reset);

/* Reset when native modal closes */

$('riskModal').addEventListener('close', reset);

/* ---------- Sidenav navigation ---------- */

const sidenavEl = $('sidenav');

document.querySelectorAll('.sidenav-links a').forEach(link => {

  link.addEventListener('click', async event => {

    const targetId = link.getAttribute('href');

    if (!targetId?.startsWith('#')) return;

    const targetEl = $(targetId.slice(1));

    if (!targetEl) return;

    event.preventDefault();

    await closeOffcanvas(sidenavEl);

    targetEl.scrollIntoView({
      behavior: window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches ? 'instant' : 'smooth',
      block: 'start'
    });

  });

});
