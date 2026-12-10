<template>
  <el-pagination
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
    :current-page="tablePage.currentPage"
    :page-sizes="[5, 10, 15, 20, 50, 100, 150, 200]"
    :page-size="tablePage.pageSize"
    layout="total, sizes, prev, pager, next, jumper"
    :total="tablePage.totalResult"
  >
  </el-pagination>
</template>

<script>
export default {
  data() {
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 20,
        totalResult: 0,
      },
    };
  },
  methods: {
    handleSizeChange() {

    },
    handleCurrentChange() {

    },
  },
};
</script>
