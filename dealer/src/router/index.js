import Prototype from '../views/prototype/index.vue';
import Icons from '../views/icons/index.vue';
import Slices from '../views/slices/index.vue';

export default [
  { path: '/prototype', component: Prototype, meta: { title: '原型', icon: 'desktop', immersive: true } },
  { path: '/icons', component: Icons, meta: { title: '图标库', icon: 'appstore' } },
  { path: '/slices', component: Slices, meta: { title: '切图库', icon: 'picture' } },
];
