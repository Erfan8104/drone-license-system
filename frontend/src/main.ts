import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import '@/assets/main.css';
import router from './router';

import JalaliDateTimePicker from 'vue3-persian-datetime-picker';

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.component('JalaliDateTimePicker', JalaliDateTimePicker);
app.mount('#app');
