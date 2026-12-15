// Kept for the pages that already call showToast: it now shows the SweetAlert2 toast (utils/alerts.js).
import { toast } from '../utils/alerts';

export const showToast = (text, ms = 2400) => toast(text, 'success', ms);
