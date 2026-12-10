/**
 * @example
 * <template>
 *  <button v-copy="copyText">复制</button>
 * </template>
 *
 * <script>
 *  export default{
 *    data(){
 *      return {
 *        copyText:'复制的文本...'
 *      }
 *    }
 *  }
 * </script>
*/

const copy = {
  bind(el, { value }) {
    // eslint-disable-next-line no-param-reassign
    el.$value = value;
    // eslint-disable-next-line no-param-reassign
    el.handler = () => {
      if (!el.$value) {
        console.log('无复制内容');
        return;
      }
      const textarea = document.createElement('textarea');
      textarea.readOnly = 'readonly';
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      textarea.value = el.$value;
      document.body.appendChild(textarea);
      textarea.select();
      const result = document.execCommand('Copy');
      if (result) {
        console.log('复制成功'); // 可根据项目UI仔细设计
      }
      document.body.removeChild(textarea);
    };
    el.addEventListener('click', el.handler);
  },
  componentUpdated(el, { value }) {
    // eslint-disable-next-line no-param-reassign
    el.$value = value;
  },
  unbind(el) {
    el.removeEventListener('click', el.handler);
  },
};

export default copy;
