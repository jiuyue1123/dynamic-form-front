import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import '@unocss/reset/sanitize/assets.css';
import '@unocss/reset/sanitize/sanitize.css';
import 'virtual:uno.css';
import { createApp } from 'vue';
import App from './App.vue';
import { steupRouter } from './router';
import { setupStore } from './store';
import './style.css';
import { setupErrorHandler } from './utils';
import FormInput from './components/FormInput.vue';
import FormTextarea from './components/FormTextarea.vue';

const app = createApp(App);
setupStore(app);

app.use(setupErrorHandler);

steupRouter(app);

setupErrorHandler(app);

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 注册表单组件
app.component('FormInput', FormInput);
app.component('FormTextarea', FormTextarea);

app.mount('#app');
