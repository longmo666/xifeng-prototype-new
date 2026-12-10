import json
import os
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SERVER = ROOT / "server" / "annotations-server.cjs"


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def request_json(url, method="GET", body=None):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(
        url,
        data=data,
        method=method,
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=5) as response:
            return response.status, json.loads(response.read())
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read())


def wait_for_server(base):
    for _ in range(100):
        try:
            status, _ = request_json(f"{base}/api/annotations")
            if status == 200:
                return
        except (OSError, urllib.error.URLError):
            pass
        time.sleep(0.1)
    raise RuntimeError("shared annotation server did not start")


def annotation_panel(page):
    return page.locator("aside").filter(has_text="原型批注")


def card_with_value(page, selector, value):
    fields = annotation_panel(page).locator(selector)
    for _ in range(100):
        for index in range(fields.count()):
            field = fields.nth(index)
            if field.input_value() == value:
                return field.locator("..")
        page.wait_for_timeout(50)
    return annotation_panel(page).locator(".__annotation_not_found__")


def annotation_card_by_title(page, title):
    return card_with_value(page, 'input[placeholder="批注标题"]', title)


def annotation_card_by_content(page, content):
    return card_with_value(page, 'textarea[placeholder="在这里输入你的批注内容"]', content)


def expect_value_absent(page, selector, value):
    fields = annotation_panel(page).locator(selector)
    for _ in range(100):
        if all(fields.nth(index).input_value() != value for index in range(fields.count())):
            return
        page.wait_for_timeout(50)
    raise AssertionError(f"value still visible after synchronization: {value}")


def verify_browser_crud(base):
    url = f"{base}/history/figma-make-crm/index.html"
    marker = f"跨电脑批注-{int(time.time() * 1000)}"
    updated = f"{marker}-已修改"

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        context_a = browser.new_context(viewport={"width": 1280, "height": 844})
        context_b = browser.new_context(viewport={"width": 1280, "height": 844})
        page_a = context_a.new_page()
        page_b = context_b.new_page()
        errors = []
        for page in (page_a, page_b):
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
            page.goto(url, wait_until="networkidle")

        page_a.get_by_role("button", name="批注模式", exact=True).click()
        expect(page_a.get_by_text("已与共享服务同步", exact=True)).to_be_visible()
        page_a.get_by_role("button", name="新增当前页批注", exact=True).click()
        new_card = annotation_card_by_title(page_a, "新批注").first
        expect(new_card).to_be_visible()
        new_card.locator('input[placeholder="批注标题"]').fill(marker)
        new_card.locator('textarea[placeholder="在这里输入你的批注内容"]').fill(marker)
        new_card.get_by_role("button", name="保存", exact=True).click()
        expect(page_a.get_by_text("已与共享服务同步", exact=True)).to_be_visible()

        page_b.get_by_role("button", name="批注模式", exact=True).click()
        page_b.get_by_role("button", name="刷新", exact=True).click()
        card_b = annotation_card_by_title(page_b, marker)
        expect(card_b).to_be_visible()
        card_b.locator('textarea[placeholder="在这里输入你的批注内容"]').fill(updated)
        card_b.get_by_role("button", name="保存", exact=True).click()
        expect(page_b.get_by_text("已与共享服务同步", exact=True)).to_be_visible()

        page_a.get_by_role("button", name="刷新", exact=True).click()
        expect(annotation_card_by_content(page_a, updated)).to_be_visible()
        annotation_card_by_content(page_a, updated).get_by_role("button", name="删除", exact=True).click()
        expect_value_absent(page_a, 'textarea[placeholder="在这里输入你的批注内容"]', updated)

        page_b.get_by_role("button", name="刷新", exact=True).click()
        expect_value_absent(page_b, 'textarea[placeholder="在这里输入你的批注内容"]', updated)
        assert not errors, errors
        context_a.close()
        context_b.close()
        browser.close()
    print(f"BROWSER_CRUD_OK created={marker} updated={updated} deleted=true contexts=2")


def main():
    port = free_port()
    base = f"http://127.0.0.1:{port}"
    with tempfile.TemporaryDirectory(prefix="xifeng-annotations-") as temporary:
        data_file = Path(temporary) / "annotations.json"
        env = os.environ.copy()
        env.update({"HOST": "127.0.0.1", "PORT": str(port), "ANNOTATION_DATA_FILE": str(data_file)})
        process = subprocess.Popen(
            ["node", str(SERVER)],
            cwd=ROOT,
            env=env,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
        )
        try:
            wait_for_server(base)
            status, initial = request_json(f"{base}/api/annotations")
            assert status == 200 and len(initial["annotations"]) >= 90

            status, created = request_json(
                f"{base}/api/annotations",
                "POST",
                {"page": "API 验证页", "title": "API 新增", "content": "电脑 A 提交"},
            )
            annotation_id = created["annotation"]["id"]
            assert status == 201
            status, queried = request_json(f"{base}/api/annotations/{annotation_id}")
            assert status == 200 and queried["annotation"]["content"] == "电脑 A 提交"
            status, updated = request_json(
                f"{base}/api/annotations/{annotation_id}",
                "PUT",
                {"page": "API 验证页", "title": "API 修改", "content": "电脑 B 修改"},
            )
            assert status == 200 and updated["annotation"]["content"] == "电脑 B 修改"
            status, deleted = request_json(f"{base}/api/annotations/{annotation_id}", "DELETE")
            assert status == 200 and deleted["deleted"] is True
            status, missing = request_json(f"{base}/api/annotations/{annotation_id}")
            assert status == 404 and missing["error"] == "批注不存在"
            print(f"API_CRUD_OK baseline={len(initial['annotations'])} id={annotation_id} create=201 read=200 update=200 delete=200 missing=404")

            verify_browser_crud(base)
            persisted = json.loads(data_file.read_text())
            assert not any(item["id"] == annotation_id for item in persisted)
            print(f"PERSISTENCE_OK file={data_file} records={len(persisted)}")
        finally:
            process.terminate()
            try:
                output, _ = process.communicate(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                output, _ = process.communicate()
            if process.returncode not in (0, -15):
                raise RuntimeError(output)


if __name__ == "__main__":
    main()
