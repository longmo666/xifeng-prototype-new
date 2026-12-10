<template>
  <vxe-table
    border
    resizable
    show-overflow
    keep-source
    highlight-hover-row
    ref="xTable"
    height="600"
    :export-config="{}"
    :loading="loading"
    :data="tableData"
  >
    <vxe-table-column type="radio" width="60" fixed="left"></vxe-table-column>
    <vxe-table-column type="seq" width="60" fixed="left"></vxe-table-column>
    <vxe-table-column
      field="name"
      title="ElInput"
      min-width="140"
      fixed="left"
    ></vxe-table-column>
    <vxe-table-column
      field="role"
      title="ElAutocomplete"
      width="160"
    ></vxe-table-column>
    <vxe-table-column
      field="age"
      title="ElInputNumber"
      width="160"
    ></vxe-table-column>
    <vxe-table-column
      field="sex"
      title="ElSelect"
      width="140"
    ></vxe-table-column>
    <vxe-table-column
      field="sexList"
      title="ElSelect multiple"
      width="180"
    ></vxe-table-column>
    <vxe-table-column
      field="state"
      title="ElSelect remote"
      width="140"
    ></vxe-table-column>
    <vxe-table-column
      field="region"
      title="ElCascader"
      width="200"
    ></vxe-table-column>
    <vxe-table-column
      field="date"
      title="ElDatePicker"
      width="200"
    ></vxe-table-column>
    <vxe-table-column
      field="date1"
      title="ElDatePicker"
      width="220"
    ></vxe-table-column>
    <vxe-table-column
      field="date5"
      title="ElTimeSelect"
      width="200"
    ></vxe-table-column>
    <vxe-table-column
      field="flag"
      title="ElSwitch"
      width="100"
      :cell-render="{ name: 'ElSwitch' }"
    ></vxe-table-column>
    <vxe-table-column
      field="slider"
      title="ElSlider"
      width="200"
      :cell-render="{ name: 'ElSlider' }"
    ></vxe-table-column>
    <vxe-table-column
      field="rate"
      title="ElRate"
      width="200"
      fixed="right"
      :cell-render="{ name: 'MyLink' }"
    ></vxe-table-column>
  </vxe-table>
</template>

<script>
export default {
  data() {
    return {
      loading: false,
      tableData: [{}],
    };
  },
};
</script>
