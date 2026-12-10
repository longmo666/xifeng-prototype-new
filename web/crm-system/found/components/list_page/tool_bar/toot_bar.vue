<template>
  <vxe-toolbar export print custom>
    <template v-slot:buttons>
      <slot name="add">
        <el-button @click="insertEvent" type="primary">新增</el-button>
      </slot>
      <el-button @click="saveEvent">保存</el-button>
      <el-button @click="vaildEvent">校验</el-button>
      <el-button @click="vaildEvent">测试</el-button>
      <!-- <el-dropdown @command="dropdownMenuEvent">
        <el-button> 操作<i class="el-icon-arrow-down el-icon--right"></i> </el-button>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="remove">删除选中</el-dropdown-item>
          <el-dropdown-item command="export">导出数据</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown> -->
    </template>
  </vxe-toolbar>
</template>
<script>
export default {
  methods: {
    insertEvent() {
    },
    saveEvent() {
    },
    vaildEvent() {
    },
  },
};
</script>
