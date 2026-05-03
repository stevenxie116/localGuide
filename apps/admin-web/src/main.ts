import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import { createPinia } from 'pinia';
import { createApp } from 'vue';

import './assets/styles/global.css';

import App from './App.vue';
import { router } from './router';

export function createAdminApp() {
  const app = createApp(App);
  app.use(createPinia());
  app.use(router);
  app.use(ElementPlus);
  return app;
}

const mountTarget = document.querySelector('#app');
if (mountTarget) {
  createAdminApp().mount(mountTarget);
}
