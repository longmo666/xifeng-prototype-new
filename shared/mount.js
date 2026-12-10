import Vue from 'vue';
import VueRouter from 'vue-router';
import DirectoryLayout from './components/DirectoryLayout.vue';
import './styles/base.css';

Vue.use(VueRouter);

export default function mountDirectory(label, theme, entries) {
  const router = new VueRouter({
    mode: 'hash',
    routes: [{ path: '/' }, ...entries, { path: '*', redirect: '/' }],
  });
  new Vue({
    router,
    render: h => h(DirectoryLayout, { props: { label, theme, entries } }),
  }).$mount('#app');
}
