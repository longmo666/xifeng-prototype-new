/**
 * @example
 * <template>
 *  <button v-permiss="1"></button>
 * </template>
 *
*/

function checkArray(key) {
  const arr = ['1', '2', '3', '4'];
  const index = arr.indexOf(key);
  if (index > -1) {
    return true; // 有权限
  }
  return false; // 无权限
}

const permission = {
  inserted(el, binding) {
    // eslint-disable-next-line no-shadow
    const permission = binding.value; // 获取到 v-permission的值
    if (permission) {
      const hasPermission = checkArray(permission);
      if (!hasPermission) {
        // eslint-disable-next-line no-unused-expressions
        el.parentNode && el.parentNode.removeChild(el);
      }
    }
  },
};

export default permission;
