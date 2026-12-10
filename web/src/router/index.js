import Prototype from '../views/prototype/index.vue';
import FigmaHistory from '../views/figma_history/index.vue';

export default [
  { path: '/prototype', component: Prototype, meta: { title: '原型', icon: 'desktop' } },
  { path: '/figma', component: FigmaHistory, meta: { title: '历史 Figma 文件', icon: 'history' } },
];
