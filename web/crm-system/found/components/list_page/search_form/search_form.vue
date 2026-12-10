<template>
  <vxe-form
    :data="formData"
    title-width="120"
    title-align="right"
    @submit="searchEvent"
    @reset="searchEvent"
  >
    <vxe-form-item
      v-for="(item, key) in layout"
      :key="key"
      :span="item.span"
      :title="item.name"
      :item-render="item.render"
    ></vxe-form-item>
    <vxe-form-item
      field="role"
      title="ElAutocomplete"
      span="6"
      folding
      :item-render="{ name: 'ElAutocomplete', props: { fetchSuggestions: roleFetchSuggestions } }"
    ></vxe-form-item>
    <vxe-form-item
      span="24"
      align="right"
      collapse-node
      :item-render="{
        name: 'ElButtons',
        children: [
          {
            content: '查询',
            props: { type: 'primary', nativeType: 'submit', icon: 'el-icon-search', size: 'small' }
          },
          {
            content: '重置',
            props: { nativeType: 'reset', icon: 'el-icon-refresh', size: 'small' }
          }
        ]
      }"
    ></vxe-form-item>
  </vxe-form>
</template>

<script>
export default {
  props: {
    layout: {
      type: Array,
      default: () => [
        {
          field: 'name',
          span: '6',
          title: {
            name: '名字',
            prefix: {
              message: '帮助信息',
              icon: 'el-icon-question',
            },
          },
          render: {
            name: 'ElInput',
            props: {},
          },
        },
      ],
    },
  },

  data() {
    return {
      formData: {
        name: '',
        role: '',
        sex: null,
        age: null,
        region: [],
        date: null,
        date5: null,
        flag: false,
        slider: 0,
        rate: 0,
        flag1: '',
        checkedList: [],
      },
    };
  },
  methods: {
    searchEvent() {
      this.$emit('getData', this.formData);
    },
  },
};
</script>
