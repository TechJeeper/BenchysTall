const BENCHY_HEIGHT_MM = 48;
const MAX_HEIGHT_MM = 3000;

const metricFields = document.querySelector('#metric-fields');
const imperialFields = document.querySelector('#imperial-fields');
const cmInput = document.querySelector('#height-cm');
const feetInput = document.querySelector('#height-ft');
const inchesInput = document.querySelector('#height-in');
const error = document.querySelector('#height-error');
const resultContent = document.querySelector('#result-content');
const emptyResult = document.querySelector('#empty-result');
const boatStack = document.querySelector('#boat-stack');

function currentUnit() {
  return document.querySelector('input[name="unit"]:checked').value;
}

function readHeight() {
  if (currentUnit() === 'cm') {
    const cm = cmInput.valueAsNumber;
    return Number.isFinite(cm) && cm > 0 && cm * 10 <= MAX_HEIGHT_MM ? cm * 10 : null;
  }

  const feet = feetInput.valueAsNumber;
  const inches = inchesInput.valueAsNumber;
  if (!Number.isInteger(feet) || feet < 0 || !Number.isFinite(inches) || inches < 0 || inches >= 12) return null;
  const mm = (feet * 12 + inches) * 25.4;
  return mm > 0 && mm <= MAX_HEIGHT_MM ? mm : null;
}

function renderStack(count) {
  boatStack.replaceChildren();
  const whole = Math.floor(count);
  const fraction = count - whole;
  const boatHeight = 100 / count;

  function addBoat(height) {
    const boat = document.createElement('div');
    boat.className = 'stack-boat';
    boat.style.height = `${height}%`;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 120 96');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.height = `${100 * boatHeight / height}%`;
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#benchy');
    svg.append(use);
    boat.append(svg);
    boatStack.append(boat);
  }

  for (let i = 0; i < whole; i++) addBoat(boatHeight);
  if (fraction > 1e-10) addBoat(boatHeight * fraction);
}

function update() {
  const height = readHeight();
  const valid = height !== null;
  resultContent.hidden = !valid;
  emptyResult.hidden = valid;
  error.textContent = valid ? '' : 'Enter a height above zero and no more than 300 cm. Inches must be less than 12.';
  if (!valid) return;

  const count = height / BENCHY_HEIGHT_MM;
  const roundedCount = Number(count.toFixed(2));
  const whole = Math.floor(count);
  const percent = Math.round((count - whole) * 100);
  const detail = percent === 100
    ? `That's approximately ${whole + 1} whole Benchys.`
    : percent === 0
      ? `That's approximately ${whole} whole Benchys.`
      : `That's ${whole} whole Benchys + ${percent}% of another.`;

  document.querySelector('#result-number').textContent = roundedCount.toFixed(2);
  document.querySelector('#result-detail').textContent = detail;
  document.querySelector('#height-label').textContent = currentUnit() === 'cm'
    ? `${cmInput.value} cm`
    : `${feetInput.value} ft ${inchesInput.value} in`;
  document.querySelector('#visualization').setAttribute('aria-label', `A person beside a stack of ${roundedCount.toFixed(2)} Benchys`);
  renderStack(count);
}

document.querySelectorAll('input[name="unit"]').forEach((input) => {
  input.addEventListener('change', () => {
    const wasHeight = currentUnit() === 'imperial'
      ? (Number.isFinite(cmInput.valueAsNumber) ? cmInput.valueAsNumber * 10 : null)
      : (() => {
          const feet = feetInput.valueAsNumber;
          const inches = inchesInput.valueAsNumber;
          return Number.isInteger(feet) && feet >= 0 && Number.isFinite(inches) && inches >= 0 && inches < 12
            ? (feet * 12 + inches) * 25.4 : null;
        })();
    metricFields.hidden = currentUnit() !== 'cm';
    imperialFields.hidden = currentUnit() !== 'imperial';
    if (wasHeight !== null && wasHeight > 0 && wasHeight <= MAX_HEIGHT_MM) {
      if (currentUnit() === 'imperial') {
        const totalInches = wasHeight / 25.4;
        let feet = Math.floor(totalInches / 12);
        let inches = Number((totalInches - feet * 12).toFixed(2));
        if (inches === 12) { feet++; inches = 0; }
        feetInput.value = feet;
        inchesInput.value = inches;
      } else {
        cmInput.value = Number((wasHeight / 10).toFixed(2));
      }
    } else {
      if (currentUnit() === 'imperial') {
        feetInput.value = '';
        inchesInput.value = '';
      } else {
        cmInput.value = '';
      }
    }
    update();
  });
});

[cmInput, feetInput, inchesInput].forEach((input) => input.addEventListener('input', update));
update();
