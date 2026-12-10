import { MessageBox } from 'element-ui';

const endpoint = '/api/crm-workspace';
const credential = 'xifeng:crm:editor';
export const workspace = { shared: false, revision: 0, data: null };

export async function saveWorkspace(data, revision) {
  let key = sessionStorage.getItem(credential);
  if (!key) {
    try {
      const answer = await MessageBox.prompt('请输入此站点的编辑密钥', '保存到共享数据库', {
        inputType: 'password', inputPattern: /\S/, inputErrorMessage: '请输入编辑密钥',
      });
      key = answer.value.trim();
    } catch (_) { throw Error('已取消保存'); }
  }
  const response = await fetch(endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ revision, data }),
  });
  if (response.status === 403) sessionStorage.removeItem(credential);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw Error(body.error || `保存失败 (${response.status})`);
  }
  const result = await response.json();
  workspace.data = data;
  workspace.revision = result.revision;
  try { sessionStorage.setItem(credential, key); } catch (_) { /* The user can re-enter it next time. */ }
}

export async function initializeWorkspace(seed, localKey) {
  if (location.protocol === 'file:') return;
  const response = await fetch(endpoint, { cache: 'no-store' });
  if (!response.ok) throw Error(`数据库连接失败 (${response.status})`);
  const result = await response.json();
  if (result.mode === 'offline-development') return;
  if (!Number.isSafeInteger(result.revision)) throw Error('共享服务返回了无效版本');
  Object.assign(workspace, { shared: true, revision: result.revision, data: result.data || seed() });
  const legacy = localStorage.getItem(localKey);
  const marker = `${localKey}:migrated`;
  if (!legacy || localStorage.getItem(marker) === legacy) return;
  const old = JSON.parse(legacy);
  if (JSON.stringify(old) === JSON.stringify(workspace.data)) {
    localStorage.setItem(marker, legacy);
    return;
  }
  try {
    await MessageBox.confirm('此浏览器有旧版配置。现在将本机配置和原型记录合并到共享数据库？原始副本会保留。', '迁移旧版配置', {
      confirmButtonText: '迁移', cancelButtonText: '仅查看共享版', closeOnClickModal: false,
    });
  } catch (_) { return; }
  try {
    const data = mergeLegacy(seed(), workspace.data || seed(), old);
    await saveWorkspace(data, result.revision);
    localStorage.setItem(marker, legacy);
  } catch (error) {
    await MessageBox.alert(`${error.message}。本机副本已保留；刷新可重新迁移。`, '迁移未完成');
  }
}

// Old installations generated numeric IDs independently. Compare business keys before IDs.
function mergeLegacy(seed, server, legacy) {
  const keys = {
    mdmfunction: ['functionCode'], mdmfunctionsub: ['parentCode', 'functionCode'],
    mdmcolumnconfig: ['parentCode', 'functionCode', 'field'], buttons: ['parentCode', 'functionCode', 'buttonCode'],
    mdmdicttype: ['dictTypeCode'], mdmdictdata: ['dictTypeCode', 'dictCode'], mdmcoderule: ['ruleCode'],
    mdmbutton: ['buttonCode'], records: ['functionCode', 'id'],
  };
  const merged = JSON.parse(JSON.stringify(server));
  merged.seq = Math.max(server.seq, legacy.seq);
  for (const name of Object.keys(seed).filter(k => Array.isArray(seed[k]))) {
    for (const row of legacy[name] || []) {
      const same = r => (keys[name] || ['id']).every(k => r[k] === row[k]);
      const base = seed[name].find(same);
      const current = merged[name].find(same);
      const equal = (a, b) => a && b && [...new Set([...Object.keys(a), ...Object.keys(b)])]
        .every(k => k === 'id' || JSON.stringify(a[k]) === JSON.stringify(b[k]));
      if (equal(base, row) || equal(current, row)) continue;
      if (current && !equal(current, base)) throw Error(`共享库已有不同的 ${row.functionName || row.title || row.functionCode || name}，请先核对两个版本`);
      if (current) Object.assign(current, row, { id: current.id });
      else {
        const imported = { ...row };
        if (row.id && merged[name].some(r => r.id === row.id)) imported.id = String(++merged.seq);
        merged[name].push(imported);
      }
    }
  }
  return merged;
}
