/**
 * @example
 * <template>
 *   <div class="el-dialog" v-draggable></div>
 * </template>
 *
 *
 *
*/

const draggable = {
  inserted(el) {
    // eslint-disable-next-line no-param-reassign
    el.style.cursor = 'move';
    // eslint-disable-next-line no-param-reassign
    // eslint-disable-next-line func-names
    // eslint-disable-next-line no-param-reassign
    el.onmousedown = function (e) {
      const disx = e.pageX - el.offsetLeft;
      const disy = e.pageY - el.offsetTop;
      // eslint-disable-next-line no-shadow
      document.onmousemove = function (e) {
        let x = e.pageX - disx;
        let y = e.pageY - disy;
        // eslint-disable-next-line radix
        const maxX = document.body.clientWidth - parseInt(window.getComputedStyle(el).width);
        // eslint-disable-next-line radix
        const maxY = document.body.clientHeight - parseInt(window.getComputedStyle(el).height);
        if (x < 0) {
          x = 0;
        } else if (x > maxX) {
          x = maxX;
        }

        if (y < 0) {
          y = 0;
        } else if (y > maxY) {
          y = maxY;
        }

        // eslint-disable-next-line no-param-reassign
        el.style.left = `${x}px`;
        // eslint-disable-next-line no-param-reassign
        el.style.top = `${y}px`;
      };
      document.onmouseup = function () {
        // eslint-disable-next-line no-multi-assign
        document.onmousemove = document.onmouseup = null;
      };
    };
  },
};
export default draggable;
