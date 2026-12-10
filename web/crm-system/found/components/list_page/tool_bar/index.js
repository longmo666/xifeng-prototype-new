import ToolBar from './toot_bar.vue';

const path = require('path');

const operation = require.context(
  '../../../../src/views',
  true,
  /operation\/.*\.js$/,
);
const modules = {};

operation.keys().forEach((key) => {
  const name = path.basename(key, '.js');
  const contentPath = key.replace(`${name}.js`, '').replace('views/', '').replace(/^\./, '');
  if (!modules[contentPath]) modules[contentPath] = {};
  if (!modules[contentPath][name]) {
    modules[contentPath][name] = operation(key).default || operation(key);
  }
  // modules[name] = operation(key).default || operation(key)
});
console.log(modules);
export default {
  computed: {
    operation: {
      get() {
        let ops = {};
        const reg = new RegExp(`^${this.$route.path}/`);
        // eslint-disable-next-line no-restricted-syntax
        for (const op of Object.keys(modules)) {
          if (reg.test(op)) {
            ops = modules[op];
          }
        }
        return { ...ops };
      },
    },
  },
  mounted() {
    console.log(this.$route, 'this.$route');
    console.log(modules, 'modules.add');
  },
  components: { ToolBar },
  render(h) {
    const slots = {};
    // eslint-disable-next-line no-restricted-syntax
    for (const key of Object.keys(this.operation)) {
      slots[key] = (props) => h(this.operation[key], props);
    }
    // const slots = Object.keys(this.operation).map((key)
    // => h(this.operation[key], this.$slots[key]))
    return h('ToolBar', {
      props: {},
      scopedSlots: { ...slots },
    });
  },
};
