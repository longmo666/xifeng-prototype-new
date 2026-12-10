import { workspace, initializeWorkspace, saveWorkspace } from './workspace';

const KEY = 'xifeng:original-system:v1';
const copy = value => JSON.parse(JSON.stringify(value));
const enabled = value => value === true || value === 1 || value === '1' || value === 'true' || value === 'Y';
const disabled = value => value === false || value === 0 || value === '0' || value === 'false' || value === 'N';
const menu = (functionCode, functionName, parentCode = '', functionUrl = '', order = 0) => ({
  id: functionCode, functionCode, functionName, parentCode, functionUrl, functionOrder: order,
  functionLevel: parentCode ? '1' : '0', functionModule: 'system', pageConfig: 'Y', menuConfig: 'Y',
  functionPermission: '1', functionConfig: '1', enableStatus: '1', enableStatusName: '启用',
});
const column = (field, title) => ({ field, title, visible: true, type: 'input' });
const button = (buttonCode, buttonName, buttonType) => ({ buttonCode, buttonName, buttonType });
const listButtons = [button('add', '新增', '0'), button('edit', '编辑', '1'), button('config', '配置', '1'),
  button('button_config', '按钮配置', '1'), button('permission_obj', '权限对象', '1')];
const STATIC_ROUTES = new Set([
  '/config_center/menu_manage',
  '/config_center/list_manage',
  '/mdm_center/dict',
  '/mdm_center/rule_coding',
]);

function normalizeFunctionUrl(value) {
  if (typeof value !== 'string') return '';
  let route = value.trim();
  if (!route) return '';
  if (/^https?:\/\//i.test(route)) {
    const parsed = new URL(route, window.location.href);
    route = parsed.hash ? parsed.hash.slice(1) : `${parsed.pathname}${parsed.search}`;
  } else if (route.includes('#')) {
    route = route.slice(route.indexOf('#') + 1);
  }
  route = route.replace(/^\.?\/?(?:crm-system\/)?index\.html/i, '');
  if (!route) return '';
  if (!route.startsWith('/')) route = `/${route}`;
  return route.replace(/\/{2,}/g, '/');
}

function configuredFunctionUrl(db, item) {
  const template = db.mdmfunctionsub.find(row => row.parentCode === item.functionCode && row.functionType === '1')
    || db.mdmfunctionsub.find(row => row.parentCode === item.functionCode);
  let route = normalizeFunctionUrl(item.functionUrl);
  if (!route && template) route = `/configured/${encodeURIComponent(item.functionCode)}`;
  if (!route || !template || STATIC_ROUTES.has(route.split('?')[0])) return route;
  const [pathname, query = ''] = route.split('?');
  const params = new URLSearchParams(query);
  if (!params.has('functionCode') && !params.has('function_code')) params.set('functionCode', template.functionCode);
  return `${pathname}?${params.toString()}`;
}

function configuredButton(raw, owner, functionCode) {
  const code = raw.buttonCode || '';
  const isAdd = code.includes('add');
  const isEdit = code.includes('edit');
  const isDelete = code.includes('delete');
  const isModal = isAdd || isEdit || code.includes('view');
  const prefix = `/prototype-data/${encodeURIComponent(owner || 'page')}`;
  return {
    ...raw,
    parentCode: raw.parentCode || owner,
    functionCode: raw.functionCode || functionCode,
    buttonType: String(raw.buttonType == null ? (isEdit || isDelete ? '1' : '0') : raw.buttonType),
    buttonOperationType: String(raw.buttonOperationType || (isModal ? '3' : isDelete ? '2' : '1')),
    doCode: raw.doCode || (isModal ? functionCode : ''),
    apiUrl: raw.apiUrl || (isAdd ? `${prefix}/save` : isEdit ? `${prefix}/update` : isDelete ? `${prefix}/delete` : ''),
    queryUrl: raw.queryUrl || (isEdit ? `${prefix}/query` : ''),
    visible: !disabled(raw.visible),
  };
}

function configuredFormField(field, listFallback) {
  return {
    ...field,
    type: listFallback ? field.formControl || 'input' : field.type || 'input',
    ...(listFallback ? {
      width: 12, editableInCreate: 'true', editableInEdit: 'true',
      visibleInEdit: 'true', visibleInLook: 'true',
    } : {}),
    visible: field.visible == null ? true : enabled(field.visible),
    required: enabled(field.required),
  };
}

function seed() {
  const parentCode = 'config_list_manage';
  const templates = [['123', '菜单列表', '/mdm/mdmfunction/pageEngineTree'], ['listnexttable', '页面配置', '/mdm/mdmfunctionsub/findSubPage']];
  const columns = [['123', 'checkTyperadio', ''], ['123', 'functionCode', '菜单编码'], ['123', 'functionName', '菜单名称'],
    ['listnexttable', 'functionName', '名称'], ['listnexttable', 'functionCode', '编码'], ['listnexttable', 'functionType', '类型']];
  return {
    seq: 100, mdmfunction: [
      menu('config_center', '配置中心'), menu('rule_center', '规则中心'),
      menu('config_menu_manage', '菜单管理', 'config_center', '/config_center/menu_manage', 1),
      menu('config_list_manage', '页面引擎', 'config_center', '/config_center/list_manage', 2),
      menu('config_mdm_dict', '数据字典', 'config_center', '/mdm_center/dict', 3),
      menu('mdm_rule_coding', '规则编码', 'rule_center', '/mdm_center/rule_coding', 4),
    ],
    mdmdicttype: [['module_group', '所属模块'], ['function_config', '功能配置']].map(([c, n]) =>
      ({ id: c, dictTypeCode: c, dictTypeName: n, dictTypeModule: 'system', dictTypeModuleName: '系统管理' })),
    mdmdictdata: [['module_group', 'system', '系统管理'], ['function_config', '1', '页面']].map(([t,c,n]) =>
      ({ id: t + c, dictTypeCode: t, dictCode: c, dictValue: n, dictSort: 1 })),
    mdmcoderule: [{ id: 'rule-1', ruleModule: 'system', ruleModuleName: '系统管理', ruleCode: 'DOC',
      ruleDescription: '单据编号', prefix: 'DJ', codeLength: 5, initialValue: 1, currentValue: 0 }],
    mdmfunctionsub: templates.map(([functionCode,functionName,apiUrl]) => ({ id: `template-${functionCode}`,parentCode,functionCode,functionName,apiUrl,functionType:'1' })),
    mdmcolumnconfig: columns.map(([functionCode,field,title]) => ({ ...column(field,title), parentCode,functionCode,id:`${functionCode}-${field}` })),
    mdmbutton: listButtons.map(b => ({ ...b,id:`button-${b.buttonCode}` })), mdmdictattrconf: [],
    mdmApprovalConfigController: [], buttons: listButtons.map(b => ({ ...b,visible:true,parentCode,functionCode:'listnexttable',id:`engine-${b.buttonCode}` })), permissions: [], records: [],
  };
}
function read() {
  if (workspace.shared) return workspace.data;
  const raw = localStorage.getItem(KEY);
  return raw === null ? seed() : JSON.parse(raw);
}
export function loadWorkspace() {
  return initializeWorkspace(seed, KEY);
}
export const storageKey = KEY;
export function initializeUser() {
  if (localStorage.getItem('userInfo') === null) {
    localStorage.setItem('userInfo', JSON.stringify({
      userName: 'prototype', fullName: '原型用户', orgName: '系统管理', positionCode: 'system', positionName: '管理员',
    }));
  }
}
export function navigationTree() {
  const db = read();
  const enabled = items => items.filter(item => item.enableStatus === '1')
    .sort((a, b) => Number(a.functionOrder) - Number(b.functionOrder))
    .map(item => ({ ...item, children: enabled(item.children) }));
  const menuRows = db.mdmfunction.map(item => ({ ...item, functionUrl: configuredFunctionUrl(db, item) }));
  return enabled(tree(menuRows, 'functionCode', 'parentCode'));
}
function tree(rows, key, parent) {
  const items = new Map(rows.map(r => [r[key], { ...r, children: [] }]));
  const roots = [];
  rows.forEach(r => {
    const node = items.get(r[key]);
    const p = items.get(r[parent]);
    if (p && p !== node) p.children.push(node); else roots.push(node);
  });
  return roots;
}
function handle(db, resource, action, p, menuCode) {
  const rows = db[resource];
  const owner = p.parentCode || menuCode;
  const fc = p.functionCode || p.function_code;
  const matches = row => Object.entries(p).every(([k,v]) =>
    !v || ['page','size','pageNum','pageSize','function_code'].includes(k) || !(k in row) || String(row[k]).includes(String(v)));
  const pick = (xs, k = 'id') => xs.find(r => String(r[k]) === String(p[k]));
  const isTemplate = r => r.parentCode === owner && r.functionCode === fc;
  const dict = t => db.mdmdictdata.filter(x => x.dictTypeCode === t);
  if (resource === 'mdmUserController' && action === 'getCurUserPositionDetail') return JSON.parse(localStorage.getItem('userInfo'));
  if (resource === 'mdmPositionController' && action === 'getUserAllPositionList') {
    const { positionCode, positionName } = JSON.parse(localStorage.getItem('userInfo'));
    return positionCode ? [{ positionCode, positionName }] : [];
  }
  if (resource === 'mdmParameterController' && action === 'getParameterValue' && p.parameterCode === 'select_box_option_size') return 20;
  if (resource === 'mdmfunction' && action === 'system_tree') return navigationTree();
  if (resource === 'mdmtableconfig') {
    const template = db.mdmfunctionsub.find(isTemplate);
    const fields = db.mdmcolumnconfig.filter(isTemplate);
    if (action === 'form/query') {
      const listFallback = template && String(template.functionType) === '1';
      return fields.filter(f => !listFallback || !f.field.startsWith('checkType'))
        .map(f => configuredFormField(f, listFallback));
    }
    return {
      column: fields.map(field => ({
        ...field,
        search: enabled(field.search) ? 'true' : 'false',
        type: field.type || (enabled(field.search) ? 'input' : field.type),
        visible: field.visible == null ? true : !disabled(field.visible),
      })),
      buttonVos: db.buttons
        .filter(b => isTemplate(b) && !disabled(b.visible))
        .map(b => owner === 'config_list_manage' ? { ...b, buttonType: String(b.buttonType) } : configuredButton(b, owner, fc))
        .sort((a,b) => Number(a.buttonOrder || 0) - Number(b.buttonOrder || 0)),
      url: (template && template.apiUrl) || `/prototype-data/${encodeURIComponent(owner || 'page')}/list`,
    };
  }
  if (resource === 'mdmfunction' && ['tree','pageEngineTree','allFunctionTree'].includes(action)) {
    return tree(rows.filter(matches), 'functionCode', 'parentCode');
  }
  if (resource === 'baseTreeController' && action === 'menuTree') return tree(db.mdmfunction,'functionCode','parentCode');
  if (resource === 'mdmdictdata' && action === 'batchDictSelect') return Object.fromEntries(p.map(k => [k,dict(k)]));
  if (resource === 'mdmdictdata' && action === 'treeList') return tree(dict(p.dictTypeCode), 'dictCode', 'parentDictCode');
  if (resource === 'mdmfunctionsub' && action === 'findSubPage') return rows.filter(r => r.parentCode === p.parentCode);
  if (resource === 'mdmcolumnconfig' && action === 'list_condition') return rows.filter(isTemplate);
  if (resource === 'mdmcolumnconfig' && action === 'save_batch') {
    const seen = new Set();
    const fields = p.mdmColumnConfigVos.map(f => {
      if (!f.field || seen.has(f.field)) throw Error('字段键为空或重复');
      seen.add(f.field);
      return { ...f, parentCode: owner, functionCode: fc, id: f.id || String(++db.seq) };
    });
    db[resource] = rows.filter(r => !isTemplate(r)).concat(fields);
    return true;
  }
  if (resource === 'mdmfunctionsub' && action === 'buttonList') return db.buttons.filter(isTemplate);
  if (resource === 'mdmfunctionsub' && action === 'buttonQuery') return pick(db.buttons);
  if (resource === 'mdmfunctionsub' && action === 'buttonSetUp') {
    const normalized = configuredButton(p, owner, fc);
    const old = pick(db.buttons) || db.buttons.find(b => isTemplate(b) && b.buttonCode === p.buttonCode);
    if (old) Object.assign(old, normalized); else db.buttons.push({ ...normalized, id: String(++db.seq) });
    return true;
  }
  if (resource === 'mdmfunctionsub' && action === 'buttonRemove') {
    db.buttons = db.buttons.filter(r => ![].concat(p.ids || p.id || p).includes(r.id)); return true;
  }
  if (['mdmicon','mdmRoleController','mdmPositionController','baseTreeController'].includes(resource)) return [];
  if (resource === 'mdmfunctionsub' && action === 'objList') return db.permissions.filter(isTemplate);
  if (resource === 'mdmfunctionsub' && action === 'saveObj') { db.permissions = db.permissions.filter(r => !isTemplate(r)).concat(p.mdmPermissionObjRespVos.map(r => ({ ...r, parentCode: owner, functionCode: fc }))); return true; }
  if (!Array.isArray(rows) && menuCode) {
    const actionParts = action.split('/').filter(Boolean);
    const actionName = actionParts.pop() || '';
    const dataScope = resource === 'prototype-data' && actionParts.length
      ? decodeURIComponent(actionParts[0])
      : menuCode;
    const scoped = db.records.filter(row => !row.functionCode || row.functionCode === dataScope);
    if (['save', 'add', 'create'].includes(actionName)) {
      db.records.push({ ...p, id: p.id || String(++db.seq), functionCode: dataScope });
      return true;
    }
    if (['update', 'edit'].includes(actionName)) {
      const target = db.records.find(row => String(row.id) === String(p.id) && row.functionCode === dataScope);
      if (!target) throw Error('记录不存在');
      Object.assign(target, p, { functionCode: dataScope });
      return true;
    }
    if (['delete', 'remove'].includes(actionName)) {
      const ids = [].concat(p.ids || p.id || p).map(value => String(typeof value === 'object' ? value.id : value));
      db.records = db.records.filter(row => row.functionCode !== dataScope || !ids.includes(String(row.id)));
      return true;
    }
    if (['query', 'detail', 'queryForUpdate'].includes(actionName)) {
      return scoped.find(row => String(row.id) === String(p.id)) || {};
    }
    const searchFields = db.mdmcolumnconfig.filter(f => f.parentCode === dataScope && enabled(f.search));
    const result = scoped.filter(row => searchFields.every(({ field }) => p[field] == null || p[field] === ''
      || String(row[field] == null ? '' : row[field]).includes(String(p[field]))));
    if (p.pageNum || p.pageSize || /(^|\/)(list|page|search)$/i.test(action)) {
      const pageNum = Number(p.pageNum || p.page || 1);
      const pageSize = Number(p.pageSize || p.size || 20);
      return { data: result.slice((pageNum - 1) * pageSize, pageNum * pageSize), count: result.length };
    }
    return result;
  }
  if (!Array.isArray(rows)) throw Error('本地未配置数据源：' + resource);
  if (['list','listCondition','findAttrConfList'].includes(action)) {
    const result = rows.filter(matches);
    if (resource === 'mdmdictdata' || !p.pageNum) return result;
    return { data: result.slice((p.pageNum-1)*p.pageSize,p.pageNum*p.pageSize), count: result.length };
  }
  if (['query','queryForUpdate'].includes(action)) return pick(rows) || {};
  if (['save','update'].includes(action)) {
    const row = { ...p };
    if (resource === 'mdmdicttype' || resource === 'mdmcoderule') {
      const field = resource === 'mdmdicttype' ? 'dictTypeModule' : 'ruleModule';
      const option = dict('module_group').find(item => item.dictCode === row[field]);
      if (option) row[field + 'Name'] = option.dictValue;
    }
    const key = { mdmdicttype:'dictTypeCode',mdmdictdata:'dictCode',mdmcoderule:'ruleCode',mdmfunction:'functionCode',mdmfunctionsub:'functionCode' }[resource];
    if (resource === 'mdmfunction' && !row.functionCode) row.functionCode = 'menu_' + (++db.seq);
    if (key && rows.some(r => r[key] === row[key] && r.id !== row.id &&
      (resource !== 'mdmfunctionsub' || r.parentCode === row.parentCode) &&
      (resource !== 'mdmdictdata' || r.dictTypeCode === row.dictTypeCode))) throw Error('编码重复');
    if (action === 'update') {
      const target = pick(rows);
      if (!target) throw Error('记录不存在');
      Object.assign(target,row);
    } else rows.push({ enableStatus:'1',enableStatusName:'启用', ...row, id:String(++db.seq) });
    return true;
  }
  if (action === 'delete') {
    const ids = [].concat(p.ids || p.id || p).map(v => String(typeof v === 'object' ? v.id : v));
    db[resource] = rows.filter(r => !ids.includes(String(r.id)) && !(resource === 'mdmfunction' && r.functionCode === fc));
    return true;
  }
  if (action === 'reset' && resource === 'mdmcoderule') {
    rows.filter(r => p.ids.includes(r.id)).forEach(r => { r.currentValue = Number(r.initialValue) - 1; }); return true;
  }
  if (action === 'enable' || action === 'disable') {
    const row = pick(rows, 'functionCode');
    if (!row) throw Error('菜单不存在');
    row.enableStatus = action === 'enable' ? '1' : '0'; row.enableStatusName = action === 'enable' ? '启用' : '停用'; return true;
  }
  throw Error('本地未配置操作：' + resource + '/' + action);
}
export async function adapter(config) {
  const requestPath = new URL(config.url, window.location.href).pathname;
  const [, , resource, ...tail] = requestPath.split('/');
  const action = tail.join('/');
  const p = (config.method === 'get' ? config.params : typeof config.data === 'string' ? JSON.parse(config.data) : config.data) || {};
  let data;
  try {
    const revision = workspace.revision;
    const db = workspace.shared ? copy(read()) : read();
    const headers = config.headers || {};
    const readHeader = name => (typeof headers.get === 'function' ? headers.get(name) : headers[name]);
    const menuCode = readHeader('menuCode') || readHeader('functionCode') || readHeader('functioncode');
    const result = handle(db,resource,action,p,menuCode);
    if (result === true) {
      if (workspace.shared) await saveWorkspace(db, revision);
      else localStorage.setItem(KEY,JSON.stringify(db));
      if (resource === 'mdmfunction' || resource === 'mdmfunctionsub') window.dispatchEvent(new Event('crm-menu-update'));
    }
    data = { success:true, result:copy(result == null ? null : result) };
  } catch (e) { data = { success:false, message:e.message }; }
  return { config, data, status:200, statusText:'OK', headers:{} };
}
