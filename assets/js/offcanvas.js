import {
  openDialog,
  closeDialog,
  initDialog
} from './dialog.js';

/* ========================================
   Reusable Offcanvas
======================================== */

function updateTriggers(panel, expanded) {

  document.querySelectorAll('[data-offcanvas-open]')
    .forEach(trigger => {
      if (trigger.dataset.offcanvasOpen === panel.id) {
        trigger.setAttribute(
          'aria-expanded',
          String(expanded)
        );
      }
    });
}

export function openOffcanvas(panel) {
  if (!panel || panel.open) return;

  openDialog(panel);
  updateTriggers(panel, panel.open);
}

export function closeOffcanvas(panel) {
  return closeDialog(panel);
}

export function initOffcanvas() {

  document.querySelectorAll('[data-offcanvas-open]')
    .forEach(trigger => {

      trigger.addEventListener('click', () => {
        const panel = document.getElementById(
          trigger.dataset.offcanvasOpen
        );

        openOffcanvas(panel);
      });

    });

  document.querySelectorAll('dialog.offcanvas')
    .forEach(panel => {

      initDialog(panel, '[data-offcanvas-close]');

      panel.addEventListener('close', () => {
        updateTriggers(panel, false);
      });

    });
}
