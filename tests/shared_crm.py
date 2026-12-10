"""Exercise the editor as a user. Run against an isolated shared server."""
import os
import json
import re
import secrets
import subprocess
import tempfile
import uuid
from pathlib import Path
from time import sleep
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from playwright.sync_api import expect, sync_playwright
from annotations import free_port, ROOT, SERVER


def verify(browser, base, key):
    suffix = uuid.uuid4().hex[:8]
    name, route = "共享验收" + suffix, "/shared-test-" + suffix
    page = browser.new_page(viewport={"width": 1720, "height": 1000})
    page.set_default_timeout(7000)
    modal = page.locator(".ant-modal:visible, .ant-drawer-content:visible, .el-dialog:visible").last

    def choose(container, label, text):
        container.locator(".el-form-item").filter(has=page.locator("label", has_text=label)).locator(".el-select input").click()
        page.locator(".el-select-dropdown:visible").get_by_text(text, exact=True).click()

    def submit(container):
        container.get_by_role("button", name=re.compile("提\\s*交")).last.click()

    def action(name):
        scope = page.locator(".main.right")
        target = scope.get_by_text(name, exact=True).first
        if not target.is_visible():
            scope.get_by_text("更多", exact=False).first.hover()
            target = page.locator(".el-dropdown-menu:visible").get_by_text(name, exact=True)
        target.click()

    try:
        page.goto(base + "/crm-system/index.html")
        page.locator("main").get_by_role("button", name="新增", exact=True).click()
        modal.get_by_placeholder("菜单名称", exact=True).fill(name)
        choose(modal, "菜单等级", "一级菜单")
        choose(modal, "所属模块", "系统管理")
        choose(modal, "菜单类型", "页面")
        modal.get_by_placeholder("菜单地址", exact=True).fill(route)
        modal.get_by_placeholder("排序", exact=True).fill("8")
        submit(modal)
        prompt = page.locator(".el-message-box:visible")
        prompt.locator("input").fill(key)
        prompt.get_by_role("button", name="确定").click()
        expect(page.locator("main")).to_contain_text(name)
        page.goto(base + "/crm-system/index.html#/config_center/list_manage")
        row = page.locator(".main.left tr").filter(has_text=name)
        row.locator(".vxe-cell--radio").first.click()
        action("新增")
        modal.locator("input").nth(0).fill("test_list")
        modal.locator("input").nth(1).fill("验收列表")
        choose(modal, "类型", "列表")
        submit(modal)
        expect(page.locator(".main.right")).to_contain_text("验收列表")
        action("配置")
        page.get_by_role("button", name="新增", exact=True).last.click()
        table = page.locator(".vxe-table").filter(has_text="搜索控件类型").last
        def cell(title):
            cid = table.locator("th").filter(has_text=title).first.get_attribute("data-colid")
            return table.locator(f'td[colid="{cid}"]:visible, td[data-colid="{cid}"]:visible').last
        for title, value in [("显示属性", "customerName"), ("标题名称", "客户名称")]:
            target = cell(title)
            target.click()
            target.locator("input").fill(value)
        cell("是否查询").locator(".el-switch").click()
        submit(page)
        expect(table).not_to_be_visible()
        saved = page.evaluate("""async () => (await (await fetch('/api/crm-workspace')).json()).data
          .mdmcolumnconfig.find(item => item.functionCode === 'test_list' && item.field === 'customerName')""")
        assert saved["search"] in ("true", True, 1, "1")
        assert "editableInCreate" not in saved and saved.get("type") in (None, "input"), saved
        action("按钮配置")
        page.get_by_text("添加按钮", exact=True).click()
        choose(modal, "按钮名称", "新增")
        modal.locator(".el-switch").click()
        submit(modal)
        expect(page.get_by_text("头部按钮", exact=True).filter(visible=True).first).to_be_visible()

        link = base + "/crm-system/index.html#" + route + "?functionCode=test_list"
        page.goto(link)
        search = page.locator(".page-search input[placeholder='请输入客户名称']")
        expect(search).to_be_editable()
        for value in ["客户甲", "客户乙"]:
            page.get_by_role("button", name="新增", exact=True).click()
            field = modal.locator("input").first
            expect(field).to_be_editable()
            field.fill(value)
            submit(modal)
            expect(page.locator("main")).to_contain_text(value)
        peer = browser.new_page()
        peer.goto(link)
        peer.locator(".page-search input[placeholder='请输入客户名称']").fill("甲")
        peer.locator(".page-search").get_by_text("查询", exact=True).click()
        expect(peer.locator("main")).to_contain_text("客户甲")
        expect(peer.locator("main")).not_to_contain_text("客户乙")
        peer.locator(".page-search").get_by_text("重置", exact=True).click()
        expect(peer.locator("main")).to_contain_text("客户乙")
        peer.reload()
        expect(peer.locator("main")).to_contain_text("客户甲")
        peer.close()
        print("PASS UI menu/template/column/button -> create twice -> independent viewer -> filter/reset/reload")
    except Exception:
        print(page.locator("body").inner_text()[-2400:])
        print(page.locator("th:visible").last.evaluate("x=>x.outerHTML.slice(0,300)") if page.locator("th:visible").count() else "")
        raise
    finally:
        page.close()


def verify_api_guards(base, key):
    endpoint = base + "/api/crm-workspace"
    initial = json.loads(urlopen(endpoint).read())
    assert initial["revision"] >= 1 and initial["data"]
    payload = {"seq": 0, **{name: [] for name in (
        "mdmfunction", "mdmfunctionsub", "mdmcolumnconfig", "buttons", "records", "permissions",
        "mdmdicttype", "mdmdictdata", "mdmcoderule", "mdmbutton", "mdmdictattrconf",
        "mdmApprovalConfigController",
    )}}

    def put(body, token):
        request = Request(endpoint, data=json.dumps(body).encode(), method="PUT",
                          headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
        try:
            with urlopen(request) as response:
                return response.status, json.loads(response.read())
        except HTTPError as error:
            return error.code, json.loads(error.read())

    assert put({"revision": initial["revision"], "data": payload}, "invalid")[0] == 403
    assert urlopen(endpoint).status == 200
    current = initial["revision"]
    assert put({"revision": current, "data": payload}, key) == (200, {"revision": current + 1})
    changed = {**payload, "seq": 1}
    status, body = put({"revision": current, "data": changed}, key)
    assert status == 409 and "同事已更新" in body["error"]
    stored = json.loads(urlopen(endpoint).read())
    assert stored == {"revision": current + 1, "data": payload}
    print("API_GUARDS_OK unauthorized=403 first-write=200 stale-write=409 unchanged=true")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
        port, key = free_port(), secrets.token_hex(24)
        base = f"http://127.0.0.1:{port}"
        env = dict(os.environ, HOST="127.0.0.1", PORT=str(port), CRM_EDITOR_KEY=key,
                   ANNOTATION_DATA_FILE=str(Path(tmp) / "annotations.json"))
        server = subprocess.Popen(["node", str(SERVER)], cwd=ROOT, env=env)
        try:
            for i in range(100):
                try:
                    urlopen(base + "/api/crm-workspace").close()
                    break
                except OSError:
                    sleep(.05)
            with p.chromium.launch(channel="chrome") as browser:
                verify(browser, base, key)
            verify_api_guards(base, key)
            assert (Path(tmp) / "crm.sqlite").read_bytes().startswith(b"SQLite format 3")
        finally:
            server.terminate()
            server.wait()
