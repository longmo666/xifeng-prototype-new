export const size = {
  props:
    {
      value: {
        default() {
          return '';
        },
      },
    },
  computed: {
    model: {
      get() {
        return this.value;
      },
      set(v) {
        this.$emit('input', v);
      },
    },
  },
  methods: {
    handleChange(e) {
      console.log(e);
    },
  },
  render() {
    return <el-radio-group value={this.model} size="medium" onHandleChange={this.handleChange}>
      <el-radio-button label="上海" ></el-radio-button>
      <el-radio-button label="北京"></el-radio-button>
      <el-radio-button label="广州"></el-radio-button>
      <el-radio-button label="深圳"></el-radio-button>
    </el-radio-group>;
    // return <el-radio-group v-model={this.model} on-change={this.handleChange}>
    //   <el-radio-button label="normal">默认</el-radio-button>
    //   <el-radio-button label="medium">中等</el-radio-button>
    //   <el-radio-button label="small">较小</el-radio-button>
    //   <el-radio-button label="mini">迷你</el-radio-button>
    // </el-radio-group>

    //
    // <ElCheckboxGroup v-model={this.model}>
    //   <ElRadioButton label="medium"></ElRadioButton>,
    //   <ElRadioButton label="small"></ElRadioButton>,
    //   <ElRadioButton label="mini"></ElRadioButton>
    // </ElCheckboxGroup>
  },
};

export default {
  size,
};
