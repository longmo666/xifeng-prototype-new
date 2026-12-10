import Vue from 'vue';
import VueRouter from 'vue-router';
import Layout from '../../found/components/layout';
import Menu from '../../found/views/config_center/view/menu';
import List from '../../found/views/config_center/view/list';
import Dictionary from '../../found/views/mdm/views/dict';
import Rules from '../../found/views/mdm/views/rule_coding';
import NotFound from '../../found/views/error_page/page404';
import TablePage from '../../found/components/table_page';

Vue.use(VueRouter);
const Business = {
  extends: TablePage,
  created() { this.getConfigList(this.$route.query.functionCode || 'main_list'); },
  watch: {
    '$route.fullPath'() {
      if (this.$route.name === 'configured_page') this.getConfigList(this.$route.query.functionCode || 'main_list');
    },
  },
};
export default new VueRouter({
  routes: [{
    path: '/',
    component: Layout,
    redirect: '/home',
    children: [
      { path: '/home', name: 'home' },
      { path: '/config_center/menu_manage', name: 'config_menu_manage', component: Menu },
      { path: '/config_center/list_manage', name: 'config_list_manage', component: List },
      { path: '/mdm_center/dict', name: 'config_mdm_dict', component: Dictionary },
      { path: '/mdm_center/rule_coding', name: 'mdm_rule_coding', component: Rules },
      { path: '/404', name: 'not_found', component: NotFound },
      { path: '*', name: 'configured_page', component: Business },
    ],
  }],
});
