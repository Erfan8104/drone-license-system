import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import '@/assets/main.css';
import router from './router';
import { useAuthStore } from './stores/auth.store';

const app = createApp(App);

app.use(createPinia());
app.use(router);

// اگر توکن قبلاً در localStorage موجود باشد، اطلاعات کاربر واکشی می‌شود
const authStore = useAuthStore();
authStore.fetchCurrentUser().finally(() => {
  app.mount('#app');
});
