/**
 * @example
 * <template>
 *  <div v-waterMarker="{text:'博智版权所有',textColor:'rgba(180, 180, 180, 0.4)'}}"></div>
 * </template>
*/

function addWaterMarker(str, parentNode, font, textColor) {
  const can = document.createElement('canvas');
  parentNode.appendChild(can);
  can.width = 200;
  can.height = 150;
  can.style.display = 'none';
  const cans = can.getContext('2d');
  cans.rotate((-20 * Math.PI) / 180);
  cans.font = font || '16px Microsoft JhengHei';
  cans.fillStyle = textColor || 'rgba(180, 180, 180, 0.3)';
  cans.textAlign = 'left';
  cans.textBaseline = 'Middle';
  cans.fillText(str, can.width / 10, can.height / 2);
  // eslint-disable-next-line no-param-reassign
  parentNode.style.backgroundImage = `url(${can.toDataURL('image/png')})`;
}

const waterMarker = {
  bind(el, binding) {
    addWaterMarker(binding.value.text, el, binding.value.font, binding.value.textColor);
  },
};

export default waterMarker;
