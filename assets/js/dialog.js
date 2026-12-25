/* ========================================
   Shared Dialog Controller
======================================== */

const closingDialogs = new WeakMap();

/* Convert CSS duration to milliseconds */

function toMilliseconds(value) {
  const duration = parseFloat(value) || 0;

  return value.trim().endsWith('ms')
    ? duration
    : duration * 1000;
}

/* Open dialog */

export function openDialog(dialog) {
  if (!(dialog instanceof HTMLDialogElement)) return;
  if (dialog.open) return;

  dialog.classList.remove('is-closing');
  dialog.classList.add('is-open');

  dialog.showModal();
}

/* Close dialog */

export function closeDialog(dialog) {
  if (!dialog?.open) {
    return Promise.resolve();
  }

  if (closingDialogs.has(dialog)) {
    return closingDialogs.get(dialog);
  }

  const styles = getComputedStyle(dialog);

  const duration = toMilliseconds(
    styles.getPropertyValue('--dialog-duration')
  );

  const backdropDuration = toMilliseconds(
    styles.getPropertyValue('--backdrop-duration')
  );

  const closing = new Promise(resolve => {

    dialog.classList.remove('is-open');
    dialog.classList.add('is-closing');

    setTimeout(() => {

      if (dialog.open) {
        dialog.close();
      }

      dialog.classList.remove('is-closing');

      closingDialogs.delete(dialog);

      resolve();

    }, duration + backdropDuration);

  });

  closingDialogs.set(dialog, closing);

  return closing;
}

/* ========================================
   Shared Dismissal Behaviour
======================================== */

export function initDialog(dialog, closeSelector) {

  /* Close triggers */

  dialog.querySelectorAll(closeSelector)
    .forEach(trigger => {

      trigger.addEventListener('click', () => {
        closeDialog(dialog);
      });

    });

  /* Escape key */

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeDialog(dialog);
  });

  /* Backdrop click */

  dialog.addEventListener('click', event => {

    if (event.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();

    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (outside) {
      closeDialog(dialog);
    }

  });

  /* Reset state */

  dialog.addEventListener('close', () => {
    dialog.classList.remove('is-open', 'is-closing');
  });
}