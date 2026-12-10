import Vue from './found/main';
import Vuex from 'vuex';
import axios from 'axios';
import App from './src/App.vue';
import router from './src/router';
import foundStore from './found/store';
import { adapter, initializeUser, loadWorkspace, navigationTree, storageKey } from './local-api';

// The original table inspects modal ancestors with HTMLCollection.forEach.
if (!HTMLCollection.prototype.forEach) {
  Object.defineProperty(HTMLCollection.prototype, 'forEach', { value: Array.prototype.forEach, configurable: true, writable: true });
}
axios.defaults.adapter = adapter;
initializeUser();
const store = new Vuex.Store(foundStore);

function refreshMenus() {
  const tree = navigationTree();
  const leaves = [];
  function visit(items) {
    items.forEach((item) => {
      if (item.functionUrl) leaves.push(item);
      visit(item.children);
    });
  }
  visit(tree);
  store.commit('menus/getmenusNav', tree);
  store.commit('menus/setTabNameFromMenuArr', leaves);
  return leaves;
}

function activeMenu(route) {
  const leaves = store.state.menus.tabNameFromMenuArr;
  return leaves.find(item => item.functionUrl === route.fullPath)
    || leaves.find(item => item.functionUrl.split('?')[0] === route.path);
}
function onMenusChanged() {
  refreshMenus();
  const current = activeMenu(router.currentRoute);
  if (current) store.commit('menus/setselectMenu', current.functionCode);
  else if (router.currentRoute.path !== '/404') router.replace('/home');
}
window.addEventListener('crm-menu-update', onMenusChanged);
window.addEventListener('storage', (event) => {
  if (event.key === storageKey) onMenusChanged();
});
router.beforeEach((to, from, next) => {
  if (to.path === '/404') return next();
  const menu = activeMenu(to);
  if (menu) {
    store.commit('menus/setselectMenu', menu.functionCode);
    return next();
  }
  const first = store.state.menus.tabNameFromMenuArr.find(item => item.functionUrl.startsWith('/'));
  return next((first && (to.path === '/' || to.name === 'home')) ? first.functionUrl : '/404');
});
loadWorkspace().then(() => {
  refreshMenus();
  window.App = new Vue({ router, store, render: h => h(App) });
  window.App.$mount('#app');
}).catch((error) => {
  const root = document.getElementById('app');
  root.textContent = `共享配置加载失败：${error.message}。`;
  const retry = document.createElement('button');
  retry.textContent = '重新加载';
  retry.onclick = () => window.location.reload();
  root.appendChild(retry);
});
