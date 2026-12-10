/**
 * @example
 * <template>
 *  <input type="text" v-modal="note" v-emoji></input>
 * </template>
*/

const findEle = (parent, type) => (parent.tagName.toLowerCase() === type ? parent : parent.querySelector(type));

const trigger = (el, type) => {
  const e = document.createEvent('HTMLEvents');
  e.initEvent(type, true, true);
  el.dispatchEvent(e);
};

const emoji = {
  bind(el) {
    // 正则规则可根据需求自定义
    const regRule = /[^\u4E00-\u9FA5|\d|a-zA-Z|\r\n\s,.?!，。？！…—&$=()-+/*{}[\]]|\s/g;
    const $inp = findEle(el, 'input');
    // eslint-disable-next-line no-param-reassign
    el.$inp = $inp;
    // eslint-disable-next-line func-names
    $inp.handle = function () {
      const val = $inp.value;
      $inp.value = val.replace(regRule, '');

      trigger($inp, 'input');
    };
    $inp.addEventListener('keyup', $inp.handle);
  },
  unbind(el) {
    el.$inp.removeEventListener('keyup', el.$inp.handle);
  },
};

export default emoji;
