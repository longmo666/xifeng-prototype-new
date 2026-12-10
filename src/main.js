import Vue from 'vue';
import Home from './views/home/index.vue';
import '@shared/styles/base.css';

document.title = '应用入口 | 西凤 CRM';
new Vue({ render: h => h(Home) }).$mount('#app');
