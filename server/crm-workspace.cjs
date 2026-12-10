const fs = require('node:fs');
const path = require('node:path');
const { timingSafeEqual, createHash } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const tables = [
  'mdmfunction', 'mdmfunctionsub', 'mdmcolumnconfig', 'buttons', 'records', 'permissions',
  'mdmdicttype', 'mdmdictdata', 'mdmcoderule', 'mdmbutton', 'mdmdictattrconf', 'mdmApprovalConfigController',
];
let database;
function openStore(dataFile) {
  if (database) return database;
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  const db = new DatabaseSync(dataFile);
  db.exec(`CREATE TABLE IF NOT EXISTS crm_workspace (
    id INTEGER PRIMARY KEY CHECK(id = 1), revision INTEGER NOT NULL, payload TEXT NOT NULL
  )`);
  database = db;
  return db;
}
function valid(data) {
  return data && Number.isSafeInteger(data.seq) && data.seq >= 0 && tables.every(t => Array.isArray(data[t])
    && data[t].every(r => r && typeof r === 'object' && !Array.isArray(r)))
    && data.mdmfunction.every(r => typeof r.functionCode === 'string')
    && data.mdmcolumnconfig.every(r => typeof r.field === 'string' && r.field);
}
function authorized(req) {
  const token = process.env.CRM_EDITOR_KEY;
  const hash = s => createHash('sha256').update(s).digest();
  return token && timingSafeEqual(hash(`Bearer ${token}`), hash(req.headers.authorization || ''));
}
module.exports = async function handleWorkspace(req, res, file) {
  function send(status, body) {
    res.writeHead(status, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  }
  try {
    if (req.method === 'GET') {
      const row = openStore(file).prepare('SELECT revision, payload FROM crm_workspace WHERE id=1').get();
      return send(200, row ? { revision: row.revision, data: JSON.parse(row.payload) } : { revision: 0, data: null });
    }
    if (req.method !== 'PUT') return send(405, { error: '不支持的操作' });
    if (!authorized(req)) return send(403, { error: '编辑密钥无效，请重新提交并输入密钥' });
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 16 * 1024 * 1024) return send(413, { error: '配置库超过 16 MB' });
      chunks.push(chunk);
    }
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* invalid JSON */ }
    if (!body || !Number.isSafeInteger(body.revision) || body.revision < 0 || !valid(body.data)) {
      return send(400, { error: '配置库格式不正确' });
    }
    const db = openStore(file);
    const payload = JSON.stringify(body.data);
    const result = body.revision === 0
      ? db.prepare('INSERT OR IGNORE INTO crm_workspace VALUES(1,1,?)').run(payload)
      : db.prepare('UPDATE crm_workspace SET revision=revision+1,payload=? WHERE id=1 AND revision=?').run(payload, body.revision);
    if (!result.changes) return send(409, { error: '同事已更新共享数据，本次未保存。请刷新后重试' });
    return send(200, { revision: body.revision + 1 });
  } catch (error) {
    console.error('CRM workspace:', error.message);
    return send(500, { error: '共享数据库读写失败' });
  }
};
