<script>
import Form from '../../../../form';
import request from '../../../../../utils/request';
import Storage from '../../../../../utils/storage';
import { encodeKey128 } from '../../../../../utils/index';

export default {
  extends: Form,
  data() {
    return {
      rule: [
        {
          type: 'input',
          title: '原密码',
          field: 'oldPassword',
          placeholder: '请输入原密码',
          props: {
            type: 'password',
          },
          validate: [{
            required: true,
            trigger: 'blur',
            message: '请输入原密码',
          },
          //  {
          //   trigger: 'blur',
          //   pattern: '^[a-zA-Z0-9]*$',
          //   message: '仅能输入英文和数字的组合',
          // }
          ],
        }, {
          type: 'input',
          title: '新密码',
          field: 'newPassword',
          placeholder: '请输入新密码',
          props: {
            type: 'password',
          },
          validate: [{
            required: true,
            trigger: 'blur',
            message: '请输入新密码',
          },
          // {
          //   trigger: 'blur',
          //   pattern: '^[a-zA-Z0-9]*$',
          //   message: '仅能输入英文和数字的组合',
          // }
          ],
        },
        {
          type: 'input',
          title: '重复密码',
          field: 'reNewPassword',
          placeholder: '请输入重复密码',
          props: {
            type: 'password',
          },
          validate: [{
            required: true,
            trigger: 'blur',
            message: '请输入新密码',
          },
          //  {
          //   trigger: 'blur',
          //   pattern: '^[a-zA-Z0-9]*$',
          //   message: '仅能输入英文和数字的组合',
          // }
          ],
        },
      ],
    };
  },
  methods: {
    // 提交
    submit() {
      const formData = this.getFormData();
      if (formData.newPassword !== formData.reNewPassword) {
        this.$message.error('两次新密码不一致请重新输入');
        return false;
      }
      formData.userName = JSON.parse(Storage.l.get('userInfo')).userName;
      const submitFormData = JSON.parse(JSON.stringify(formData));
      submitFormData.pazjofxkyvyoosot = encodeKey128(formData.reNewPassword);
      submitFormData.oljxtwkylcygecop = encodeKey128(formData.oldPassword);
      delete submitFormData.newPassword;
      delete submitFormData.reNewPassword;
      delete submitFormData.oldPassword;
      request.post('/mdm/mdmUserController/changePassword', submitFormData).then((res) => {
        if (res.success) {
          this.$message.success('修改成功');
          this.$emit('onClose');
        }
      });
    },
  },
};
</script>
