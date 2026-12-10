<template>
  <div class="page">
    <div class="page-search">
      <SearchForm />
    </div>
    <div class="page-toolbar">
      <ToolBar />
    </div>
    <div class="page-table">
      <Table />
    </div>
    <div class="page-pageination">
      <Pageination />
    </div>
  </div>
</template>

<script>

import SearchForm from './search_form';
import ToolBar from './tool_bar';
import Table from './table';
import Pageination from './pageination';

export default {
  data() {
    return {
      loading: false,
      tableData: [],
      validRules: {
        name: [
          { required: true, message: 'app.body.valid.rName' },
          { min: 3, max: 50, message: '名称长度在 3 到 50 个字符' },
        ],
        sex: [{ required: true, message: '性别必须填写' }],
      },
      sexList: [],
      regionList: [],
      stateList: [],
      stateOptions: [],
      stateloading: false,
      states: [
        'Alabama',
        'Alaska',
        'Arizona',
        'Arkansas',
        'California',
        'Colorado',
        'Connecticut',
        'Delaware',
        'Florida',
        'Georgia',
        'Hawaii',
        'Idaho',
        'Illinois',
        'Indiana',
        'Iowa',
        'Kansas',
        'Kentucky',
        'Louisiana',
        'Maine',
        'Maryland',
        'Massachusetts',
        'Michigan',
        'Minnesota',
        'Mississippi',
        'Missouri',
        'Montana',
        'Nebraska',
        'Nevada',
        'New Hampshire',
        'New Jersey',
        'New Mexico',
        'New York',
        'North Carolina',
        'North Dakota',
        'Ohio',
        'Oklahoma',
        'Oregon',
        'Pennsylvania',
        'Rhode Island',
        'South Carolina',
        'South Dakota',
        'Tennessee',
        'Texas',
        'Utah',
        'Vermont',
        'Virginia',
        'Washington',
        'West Virginia',
        'Wisconsin',
        'Wyoming',
      ],
      restaurants: [
        { value: '前端', name: '前端' },
        { value: '后端', name: '后端' },
      ],
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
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
  components: {
    SearchForm,
    ToolBar,
    Table,
    Pageination,
  },
  created() {
    this.stateList = this.states.map((item) => ({ value: `value:${item}`, label: `label:${item}` }));
    // this.findList();
    // this.findSexList();
    // this.findRegionList();
  },
  methods: {
    // findList() {
    //   this.loading = true;
    //   XEAjax.get(
    //     `/api/user/page/list/${this.tablePage.pageSize}/${this.tablePage.currentPage}`,
    //     this.formData,
    //   )
    //     .then(({ page, result }) => {
    //       this.tableData = result;
    //       this.tablePage.totalResult = page.totalResult;
    //       this.loading = false;
    //       this.updateStateList();
    //     })
    //     .catch((e) => {
    //       this.loading = false;
    //     });
    // },
    // findSexList() {
    //   return XEAjax.get('/api/conf/sex/list').then((data) => {
    //     this.sexList = data;
    //     return data;
    //   });
    // },
    // findRegionList() {
    //   return XEAjax.get('/api/conf/region/list').then((data) => {
    //     this.regionList = data;
    //     return data;
    //   });
    // },
    remoteStateMethod(query) {
      if (query !== '') {
        this.stateloading = true;
        setTimeout(() => {
          this.stateloading = false;
          this.stateOptions = this.stateList.filter(
            (item) => item.label.toLowerCase().indexOf(query.toLowerCase()) > -1,
          );
        }, 200);
      } else {
        this.stateOptions = [];
      }
    },
    // 模拟后台查当前页出远程下拉值
    updateStateList() {
      setTimeout(() => {
        const defaultStateList = [];
        this.tableData.forEach((row) => {
          if (row.state && !defaultStateList.some((item) => item.value === row.state)) {
            defaultStateList.push({
              label: row.state.replace('value', 'label'),
              value: row.state,
            });
          }
        });
        /* eslint no-underscore-dangle: 0 */
        this._defaultStateList = defaultStateList;
        this.stateOptions = defaultStateList;
      }, 100);
    },
    editActivedEvent({ row }) {
      // 当激活编辑时，重新更新远程下拉值
      if (row.state) {
        if (row._stateOptions) {
          this.stateOptions = row._stateOptions;
        } else {
          // 如果是第一次点击则使用默认的列表
          this.stateOptions = this._defaultStateList;
        }
      } else {
        this.stateOptions = [];
      }
    },
    editClosedEvent({ row }) {
      // 当激活编辑时，记录当前远程下拉值
      const copy = row;
      copy._stateOptions = this.stateOptions;
    },
    insertEvent() {
      const record = {
        role: '',
        age: 18,
        region: [],
        flag: false,
        rate: 2,
      };
      this.$refs.xTable.insert(record).then(({ row }) => this.$refs.xTable.setActiveRow(row));
    },
    saveEvent() {
      const { insertRecords, removeRecords, updateRecords } = this.$refs.xTable.getRecordset();
      if (insertRecords.length || removeRecords.length || updateRecords.length) {
        this.$alert('保存成功！');
        this.searchEvent();
      } else {
        this.$alert('数据未改动！');
      }
    },
    vaildEvent() {
      this.$refs.xTable.validate((errMap) => {
        if (errMap) {
          this.$XModal.message({ status: 'error', message: '校验不通过！' });
        } else {
          this.$XModal.message({ status: 'success', message: '校验成功！' });
        }
      });
    },
    dropdownMenuEvent(name) {
      switch (name) {
        case 'remove': {
          const selectRecords = this.$refs.xTable.getCheckboxRecords();
          if (selectRecords.length) {
            this.$refs.xTable.removeRow();
          } else {
            this.$alert('请至少选择一条数据！');
          }
          break;
        }
        case 'export': {
          this.$refs.xTable.exportData();
          break;
        }
        default:
          break;
      }
    },
    searchEvent() {
      this.tablePage.currentPage = 1;
      this.findList();
    },
    handleSizeChange(pageSize) {
      this.tablePage.pageSize = pageSize;
      this.searchEvent();
    },
    handleCurrentChange(currentPage) {
      this.tablePage.currentPage = currentPage;
      this.findList();
    },
    visibleMethod() {
      return true;
    },
    roleFetchSuggestions(queryString, cb) {
      const { restaurants } = this;
      const results = queryString
        ? restaurants.filter(this.createStateFilter(queryString))
        : restaurants;
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {
        cb(results);
      }, 3000 * Math.random());
    },
    createStateFilter(queryString) {
      return (state) => state.name.toLowerCase().indexOf(queryString.toLowerCase()) === 0;
    },
  },
};
</script>
