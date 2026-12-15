// Site-wide dialogs with SweetAlert2: a confirm before any delete or risky change, and a small
// toast for notices. Styled in style.css (.swal2-*: Cairo font, right-to-left, site colors).
import Swal from 'sweetalert2';

const dialog = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true,
  focusCancel: true,
  customClass: {
    popup: 'swal-game',
    confirmButton: 'swal-btn swal-btn-confirm',
    cancelButton: 'swal-btn swal-btn-cancel',
  },
});

const toaster = Swal.mixin({
  toast: true,
  position: 'bottom',
  showConfirmButton: false,
  timer: 2400,
  timerProgressBar: true,
  customClass: { popup: 'swal-game swal-toast' },
  didOpen: (el) => {
    el.addEventListener('mouseenter', Swal.stopTimer);
    el.addEventListener('mouseleave', Swal.resumeTimer);
  },
});

/**
 * Ask before doing something; resolves true only when the user confirms.
 * danger: red button and a warning icon (deletes); otherwise blue with a question icon.
 */
export async function confirmAction({ title, text = '', confirmText = 'تأكيد', cancelText = 'إلغاء', danger = true } = {}) {
  const { isConfirmed } = await dialog.fire({
    title,
    text,
    icon: danger ? 'warning' : 'question',
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    customClass: {
      popup: 'swal-game',
      confirmButton: `swal-btn ${danger ? 'swal-btn-danger' : 'swal-btn-confirm'}`,
      cancelButton: 'swal-btn swal-btn-cancel',
    },
  });
  return isConfirmed;
}

/** A confirm for deleting something: "حذف" in red. */
export const confirmDelete = (title, text) => confirmAction({ title, text, confirmText: 'حذف', danger: true });

/** A short notice at the bottom of the page. icon: success | error | info | warning */
export const toast = (text, icon = 'success', ms = 2400) => toaster.fire({ title: text, icon, timer: ms });

export const toastError = (text) => toast(text, 'error', 3500);
