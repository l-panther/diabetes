import {
  openDialog,
  closeDialog,
  initDialog
} from './dialog.js';

import { closeOffcanvas } from './offcanvas.js';

/* ========================================
   Reusable Modal
======================================== */

export function openModal(modal) {
  openDialog(modal);
}

export function closeModal(modal) {
  return closeDialog(modal);
}

export function initModals() {

  document.querySelectorAll('[data-modal-open]')
    .forEach(trigger => {

      trigger.addEventListener('click', async event => {
        event.preventDefault();

        const modal = document.getElementById(
          trigger.dataset.modalOpen
        );

        if (!modal) return;

        const offcanvas = trigger.closest(
          'dialog.offcanvas[open]'
        );

        if (offcanvas) {
          await closeOffcanvas(offcanvas);
        }

        openModal(modal);
      });

    });

  document.querySelectorAll('dialog.modal')
    .forEach(modal => {
      initDialog(modal, '[data-modal-close]');
    });
}
