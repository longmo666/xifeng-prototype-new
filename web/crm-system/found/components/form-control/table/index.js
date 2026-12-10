import Draggable from '../../../plugins/vuedraggable';

const props = {
  attrs: {
    group: 'form',
    animation: 0,
    ghostClass: 'ghost',
  },
  class: {
    draggable: true,
  },
};
export default {
  name: 'FormEditTable',
  props: {
    value: {
      type: Array,
      default() {
        return [];
      },
    },
    columns: {
      type: Array,
      default() {
        return [
          {
            prop: 'index',
            lable: '索引',
          },
          {
            prop: 'id',
            label: 'ID',
          },
        ];
      },
    },
  },
  data() {
    return {};
  },
  computed: {
    componentList: {
      get() {
        return this.value || [];
      },
      set(v) {
        this.$emit('input', v);
      },
    },
  },
  render(h) {
    return <el-table>
      {
        this.columns.map((col) => <el-table-column {...col} scopedSlots={
            {
              default: (p) => h(col.control, {
                props: { ...p },
              }),
            }
          }/>)
      }
    </el-table>;
  },
};
