import { ref } from 'vue';

// One small toast for the whole site (shown by AppToast in App.vue).
const message = ref('');
let timer = null;

export const showToast = (text, ms = 2000) => {
  message.value = text;
  clearTimeout(timer);
  timer = setTimeout(() => (message.value = ''), ms);
};

export const useToast = () => message;
