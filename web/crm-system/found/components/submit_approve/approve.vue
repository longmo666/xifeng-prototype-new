<template>
  <div>
    <form-create v-model="fApi" :rule="rules || rule" :option="option"></form-create>
    <slot name="footer">
      <div slot="footer" :class="buttonsPosition !== 'center' ? 'dialog-footer' : 'footer'">
        <el-button
          type="primary"
          v-if="buttons.submit"
          @click="submit"
          size="small"
          icon="el-icon-check"
          >
          提交
        </el-button>
        <el-button
          type="danger"
          v-if="!this.formConfig.edit"
          @click="cancel"
          size="small"
          icon="el-icon-close"
          >
          取消
        </el-button>
      </div>
    </slot>
  </div>
</template>
<script>

import Form, { formCreate } from '../form';
import UpdateTable from '../upload_modal/upload_table.vue';
import request from '../../utils/request';

formCreate.component('UpdateTable', UpdateTable);

export default {
  extends: Form,
  components: {
    formCreate: formCreate.$form(),
  },
  data() {
    return {
      workflowList: [],
      rule: [
        {
          type: 'input',
          field: 'fullName',
          title: '申请人',
          value: this.formConfig && this.formConfig.fullName,
          props: {
            disabled: true,
          },
          col: {
            md: { span: 12 },
          },
        },
        {
          type: 'input',
          field: 'orgName',
          title: '部门',
          value: this.formConfig && this.formConfig.orgName,
          props: {
            disabled: true,
          },
          col: {
            md: { span: 12 },
          },
        },
        {
          type: 'select',
          field: 'workFlowKey',
          title: '流程名称',
          value: this.formConfig && this.formConfig.workFlowKey,
          props: {
            placeholder: '请输入流程名称',
            disabled: false,
            clearable: true,
            filterable: true,
          },
          options: [],
          optionsKey: {
            label: 'processName',
            value: 'processKey',
          },
          validate: [
            {
              trigger: 'change',
              required: true,
              message: '请输入流程名称',
            },
          ],
          on: {
            change: this.onWorkFlowChange,
          },
          col: {
            md: { span: 12 },
          },
        },
        {
          field: 'workFlowName',
          type: 'hidden',
        },
        {
          type: 'input',
          field: 'title',
          title: '主题',
          value: this.formConfig && this.formConfig.title,
          props: {
            placeholder: '请输入主题',
            disabled: false,
            clearable: true, // 是否显示清空按钮
          },
          validate: [
            {
              trigger: 'change',
              required: true,
              message: '请输入主题',
            },
            {
              min: 2,
              max: 50,
              message: '主题范围2~50位字符,且不为空',
              trigger: 'blur',
            },
          ],
          col: {
            md: { span: 12 },
          },
        },
        {
          type: 'input',
          field: 'approveRemarks',
          title: '详情',
          value: this.formConfig && this.formConfig.approveRemarks,
          props: {
            type: 'textarea',
            placeholder: '请输入详情',
            disabled: false,
            clearable: true, // 是否显示清空按钮
          },
          col: {
            md: { span: 24 },
          },
        },
        {
          type: 'UpdateTable',
          field: 'upload',
          title: '附件',
          value: {
            fileList: this.formConfig && this.formConfig.activityFileList ? this.formConfig.activityFileList : [],
          },
          props: {},
          on: {
            onGetFileList: this.onGetFileList,
          },
          col: {
            md: { span: 24 },
          },
        },
      ],
      fileList: [],
    };
  },
  mounted() {
    const user = JSON.parse(localStorage.getItem('userInfo'));
    this.setValue({
      fullName: user.fullName,
      orgName: user.orgName,
    });
    this.$nextTick(() => {
      this.getWorkflowList();
    });
  },
  methods: {
    async getWorkflowList() {
      const list = await this.getSelectData('/activiti/taActBaseController/getSubmitActiviti', {}, {
        label: 'processName',
        value: 'processKey',
      });

      const workflow = this.getRule('workFlowKey');
      workflow.options = list;
      this.workflowList = list;
    },

    async getSelectData(url, params, optionsKey, concatLabelValue) {
      const res = await request.post(url, params);
      const list = res.result && res.result.details ? res.result.details : [];

      if (res.success) {
        list.forEach((item, index) => {
          list[index].label = concatLabelValue ? `${item[optionsKey.value]}/${item[optionsKey.label]}` : item[optionsKey.label];
          list[index].value = item[optionsKey.value];
        });
      }
      return list;
    },
    // 取消
    onWorkFlowChange(val) {
      let workFlowName = '';
      const data = this.workflowList;
      const index = data.findIndex((item) => item.value === val);
      if (index > -1) {
        workFlowName = data[index].label;
      }
      this.fApi.setValue('workFlowName', workFlowName);
      this.formConfig.workFlowName = workFlowName;
    },
    cancel() {
      const { cancel, config: { data, modalConfig, formConfig } } = this.formConfig;
      if (cancel) {
        cancel(data, modalConfig, formConfig);
      }
    },
    onGetFileList(fileList) {
      this.fileList = fileList;
    },
    // 提交
    submit() {
      const formData = this.getFormData();
      const {
        code, edit, config: { data }, workFlowName,
      } = this.formConfig;

      if (formData) {
        let url = '/tpm/tpmActController/save';
        const { upload: { fileList } } = formData;
        // 附件处理
        if (this.fileList && this.fileList.length) {
          formData.activityFileList = [];
          this.fileList.forEach((item) => {
            formData.activityFileList.push({
              urlAddress: item.url,
              objectName: item.fileName,
            });
          });
        }

        delete formData.upload;

        const params = { ...data, ...formData };

        if (workFlowName) {
          params.workFlowName = workFlowName;
        }

        if (code === 'edit') {
          url = '/tpm/tpmActController/update';
        }

        // 编辑状态
        if (edit) {
          url = '/tpm/tpmActController/approve';
          params.saveType = 5;
        }

        request.post(url, params).then((res) => {
          if (res.success) {
            this.$message({
              type: 'success',
              message: '操作成功',
            });
            this.$emit('onClose');
            this.$emit('onGetList');
          }
        });
      }
    },
  },
};
</script>
