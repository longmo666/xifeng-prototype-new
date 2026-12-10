<script>
import TableForm from '../../../../../../components/table_form';

const sexList = [
  {
    value: '1',
    label: '男',
  },
  {
    value: '2',
    label: '女',
  },
];

const columns = [
  {
    field: 'buttonName',
    title: '按钮名称',
    treeNode: true,
    editRender: {
      name: 'elInput',
    },
  },
  {
    field: 'buttonCode',
    title: '按钮编码',
    editRender: {
      name: 'elInput',
    },
  },
  {
    field: 'buttonType',
    title: '按钮类型',
    editRender: {
      name: 'elSelect',
      options: sexList,
    },
  },
  {
    field: 'buttonIcon',
    title: '按钮图标',
    editRender: {
      name: 'elSelect',
      options: sexList,
    },
  },
];

const tableConfig = {
  border: true,
  treeConfig: {
    children: 'children',
  },
  idKey: 'functionCode', // 默认勾选判断字段
  resizable: true, // 所有的列是否允许拖动列宽调整大小
  showOverflow: true, // 当内容过长时显示为省略号
  keepSource: false, // 保持原始值的状态，被某些功能所依赖，比如编辑状态、还原数据等（开启后影响性能，具体取决于数据量）
  highlightHoverRow: true, // 鼠标滑动高亮
  // height: '600',
};
const toolBarConfig = [
  {
    type: 'button',
    buttonType: 'primary',
    icon: 'el-icon-plus',
    code: 'add',
    name: '新增',
  },
];
export default {
  extends: TableForm,
  data() {
    return {
      tableData: [],
      configs: {
        // 配置信息
        columns, // 列信息
        tableConfig, // 表信息
        toolBarConfig,
      },
    };
  },
  created() {

  },
  methods: {
    onChange({
      val, item, rowIndex, row,
    }) {
      // console.log({ val, row });
      return {
        val, item, rowIndex, row,
      };
    },
    onInput({
      val, item, rowIndex, row,
    }) {
      console.log({
        val, item, rowIndex, row,
      });
      return {
        val, item, rowIndex, row,
      };
    },
    modalClick({ val, row }) {
      if(val.code === 'add') {
        const tempObj = {
          buttonName: '',
          buttonCode: '',
        }
      }
    },
  },
};
</script>
