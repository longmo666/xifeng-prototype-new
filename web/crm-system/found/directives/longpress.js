/**
 * @example
 * <template>
 *  <button v-longpress="longpress">长按</button>
 * </template>
 *
 * <script>
 * export default{
 *   methods:{
 *    longpress(){
 *      console.log('长按生效=======')
 *     }
 *   }
 * }
 *
 * </script>
*/

const longpress = {
  bind(el, binding) {
    if (typeof binding.value !== 'function') {
      throw Error('callback must be a function');
    }
    // 定义变量
    let pressTimer = null;
    // 运行函数
    const handler = (e) => {
      binding.value(e);
    };
    // 创建计时器（ 2秒后执行函数 ）
    const start = (e) => {
      if (e.type === 'click' && e.button !== 0) {
        return;
      }
      if (pressTimer === null) {
        pressTimer = setTimeout(() => {
          handler();
        }, 2000);
      }
    };
    // 取消计时器
    const cancel = () => {
      if (pressTimer !== null) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    };

    // 添加事件监听器
    el.addEventListener('mousedown', start);
    el.addEventListener('touchstart', start);
    // 取消计时器
    el.addEventListener('click', cancel);
    el.addEventListener('mouseout', cancel);
    el.addEventListener('touchend', cancel);
    el.addEventListener('touchcancel', cancel);
  },
  componentUpdated(el, { value }) {
    // eslint-disable-next-line no-param-reassign
    el.$value = value;
  },
  unbind(el) {
    el.removeEventListener('click', el.handler);
  },
};

export default longpress;
