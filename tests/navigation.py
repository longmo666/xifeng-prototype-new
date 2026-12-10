from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
APPS = {
    "web": "Web 端",
    "sfa": "SFA 移动访销小程序",
    "dealer": "经销商小程序",
    "terminal": "终端小程序",
}
MINI = {"prototype": "原型", "icons": "图标库", "slices": "切图库"}


def verify(page):
    home = (ROOT / "index.html").as_uri()
    for app, label in APPS.items():
        page.goto(home)
        page.get_by_role("link", name=label, exact=True).click()
        nav = page.get_by_role("navigation", name="栏目入口")
        sections = {"prototype": "原型", "figma": "历史 Figma 文件"} if app == "web" else MINI
        expect(nav.get_by_role("link")).to_have_text(list(sections.values()))
        scripts = page.locator("script[src]").evaluate_all("(nodes) => nodes.map(n => n.src)")
        assert all(f"/js/{other}." not in src for src in scripts for other in APPS if other != app)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        for key, title in sections.items():
            nav.get_by_role("link", name=title, exact=True).click()
            region = page.get_by_role("region", name=title)
            if key == "figma":
                region.get_by_role("link", name="西凤 CRM 历史原型").click()
                expect(page.locator("#root")).to_contain_text("陕西西凤酒")
                page.reload()
                expect(page.locator("#root")).to_contain_text("陕西西凤酒")
                page.go_back()
            elif app != "web" and key == "prototype":
                iframe = region.locator("iframe")
                expect(iframe).to_be_visible()
                frame = page.frame_locator(f'iframe[title="{label}原型"]')
                expected = {
                    "dealer": "经销商小程序",
                    "sfa": "工作台",
                    "terminal": "凤香荟",
                }[app]
                expect(frame.locator("#root")).to_contain_text(expected)
                phone = frame.locator("main").locator("div.relative").first if app == "sfa" else frame.locator("main > div > div").first
                phone_box = phone.bounding_box()
                assert phone_box and abs(phone_box["width"] / phone_box["height"] - 375 / 780) < 0.002
                assert f"miniapp={app}" in iframe.get_attribute("src")
                if app == "dealer":
                    frame.get_by_role("button", name="订单", exact=True).click()
                    expect(frame.locator("#root")).to_contain_text("订单列表")
                elif app == "sfa":
                    frame.get_by_role("button").filter(has_text="终端检核").first.click()
                    expect(frame.locator("#root")).to_contain_text("每日检核上限")
                else:
                    frame.get_by_role("button").filter(has_text="消息通知").click()
                    expect(frame.locator("#root")).to_contain_text("消息中心")
                page.reload()
                expect(page.frame_locator(f'iframe[title="{label}原型"]').locator("#root")).to_contain_text(expected)
            elif app == 'web' and key == 'prototype':
                region.get_by_role('link', name='系统管理', exact=True).click()
                expect(page.locator('main')).to_contain_text('菜单名称')
                assert page.evaluate('window === window.top')
                assert page.url.endswith('/crm-system/index.html#/config_center/menu_manage')
                expect(page.locator('.el-aside .logo')).to_be_visible()
                expect(page.locator('.tag-nav-container')).to_contain_text('菜单管理')
                assert page.locator('#app > .el-container').evaluate('(el) => el.clientHeight === innerHeight && el.clientWidth === innerWidth')
                page.reload()
                expect(page.locator('main')).to_contain_text('菜单名称')
                page.go_back()
                expect(region.get_by_role('link', name='系统管理')).to_be_visible()
            else:
                expect(region).to_have_text("")
            component = "figma-history" if key == "figma" else key
            expect(region.locator(f".{app}-{component}")).to_have_count(1)
            assert page.url.endswith(f"{app}.html#/{key}")
            page.reload()
            if app != "web" and key == "prototype":
                expect(page.get_by_role("heading", name=title, exact=True)).to_have_count(0)
                expect(page.get_by_role("navigation", name="当前位置")).to_contain_text(title)
                expect(page.locator(f".{app}-prototype iframe")).to_be_visible()
                assert page.evaluate("document.documentElement.scrollHeight <= innerHeight + 1")
                frame = page.frame_locator(f'iframe[title="{label}原型"]')
                assert frame.locator("html").evaluate("el => el.scrollHeight <= innerHeight + 1")
            else:
                expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
            page.go_back()
            expect(nav).to_be_visible()
            for base in [ROOT, ROOT / "dist"]:
                page.goto((base / "pages" / f"{app}.html").as_uri() + "?section=" + key)
                if app != "web" and key == "prototype":
                    expect(page.get_by_role("heading", name=title, exact=True)).to_have_count(0)
                    expect(page.get_by_role("navigation", name="当前位置")).to_contain_text(title)
                    expect(page.locator(f".{app}-prototype iframe")).to_be_visible()
                else:
                    expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
            if app != "web" and key == "prototype":
                page.goto((ROOT / "dist" / f"{app}.html").as_uri())
            else:
                page.get_by_role("link", name=label, exact=True).click()
        page.get_by_role("link", name="应用入口", exact=True).click()
        expect(page.get_by_role("heading", name="应用入口")).to_be_visible()


def verify_crm(page):
    base = (ROOT / "dist/crm-system/index.html").as_uri()
    requests = []
    page.on("request", lambda request: requests.append(request.url))
    page.goto(base, wait_until="networkidle")
    expect(page).to_have_title("菜单管理")
    expect(page.locator(".el-aside")).to_have_css("width", "240px")
    assert page.locator(".logo").evaluate("""async el => {
        const image = new Image();
        image.src = getComputedStyle(el).backgroundImage.slice(5, -2);
        await image.decode();
        return image.naturalWidth > 0;
    }""")
    assert page.locator("style").evaluate_all("""nodes =>
        nodes.some(el => el.textContent.includes('crm-setting-css') && el.textContent.includes('.el-tag'))""")
    aside = page.locator(".el-aside")
    for menu, field in [("页面引擎", "页面配置"), ("数据字典", "module_group"), ("规则编码", "单据编号")]:
        target = aside.get_by_text(menu, exact=True)
        if not target.is_visible():
            aside.get_by_text("规则中心" if menu == "规则编码" else "配置中心", exact=True).click()
        target.click()
        expect(page.locator(".tags-nav .el-tag--dark")).to_have_text(menu)
        expect(page.locator("main")).to_contain_text(field)
    page.locator("main").get_by_text("编辑", exact=True).first.click()
    description = page.locator(".ant-modal:visible").get_by_placeholder("规则描述", exact=True)
    description.fill("交互验证编号")
    page.locator(".ant-modal:visible button").filter(has_text="提交").click()
    expect(page.locator("main")).to_contain_text("交互验证编号")
    page.reload()
    expect(page.locator("main")).to_contain_text("交互验证编号")
    page.locator("main").get_by_text("编辑", exact=True).first.click()
    expect(description).to_have_value("交互验证编号")
    description.fill("未提交的描述")
    page.locator(".ant-modal:visible button").filter(has_text="关闭").click()
    page.reload()
    expect(page.locator("main")).to_contain_text("交互验证编号")
    page.locator(".tags-nav").get_by_text("菜单管理", exact=True).click()
    expect(page.locator("main")).to_contain_text("菜单名称")
    assert not [url for url in requests if url.startswith(("http:", "https:", "ws:", "wss:"))]


def verify_configured_pages(page):
    def menu(code, name, parent="", url="", order=0):
        return {
            "id": code,
            "functionCode": code,
            "functionName": name,
            "parentCode": parent,
            "functionUrl": url,
            "functionOrder": order,
            "functionLevel": "1" if parent else "0",
            "functionModule": "system",
            "pageConfig": "Y",
            "menuConfig": "N",
            "functionPermission": "1",
            "functionConfig": "1",
            "enableStatus": "1",
            "enableStatusName": "启用",
        }

    def column(parent, code, field, title, search=False):
        return {
            "id": f"{code}-{field}",
            "parentCode": parent,
            "functionCode": code,
            "field": field,
            "title": title,
            "visible": True,
            "type": "input",
            "formControl": "input",
            "search": search,
        }

    db = {
        "seq": 100,
        "mdmfunction": [
            menu("config_center", "配置中心"),
            menu("rule_center", "规则中心"),
            menu("config_menu_manage", "菜单管理", "config_center", "/config_center/menu_manage", 1),
            menu("config_list_manage", "页面引擎", "config_center", "/config_center/list_manage", 2),
            menu("config_mdm_dict", "数据字典", "config_center", "/mdm_center/dict", 3),
            menu("mdm_rule_coding", "规则编码", "rule_center", "/mdm_center/rule_coding", 4),
            menu("custom_center", "业务配置", order=10),
            menu("custom_page", "客户订单页", "custom_center", "crm-system/index.html#/custom/orders", 1),
            menu("auto_page", "自动路由页", "custom_center", "", 2),
            menu("future_page", "未来配置页", "custom_center", "http://127.0.0.1:39091/future/orders", 3),
        ],
        "mdmfunctionsub": [
            {"id": "template-123", "parentCode": "config_list_manage", "functionCode": "123", "functionName": "菜单列表", "apiUrl": "/mdm/mdmfunction/pageEngineTree", "functionType": "1"},
            {"id": "template-list", "parentCode": "config_list_manage", "functionCode": "listnexttable", "functionName": "页面配置", "apiUrl": "/mdm/mdmfunctionsub/findSubPage", "functionType": "1"},
            {"id": "template-custom", "parentCode": "custom_page", "functionCode": "custom_list", "functionName": "客户订单列表", "apiUrl": "", "functionType": "1"},
            {"id": "template-auto", "parentCode": "auto_page", "functionCode": "auto_list", "functionName": "自动路由列表", "apiUrl": "", "functionType": "1"},
            {"id": "template-future", "parentCode": "future_page", "functionCode": "future_list", "functionName": "未来配置列表", "apiUrl": "http://127.0.0.1:39091/api/orders/page", "functionType": "1"},
        ],
        "mdmcolumnconfig": [
            column("config_list_manage", "123", "functionCode", "菜单编码"),
            column("config_list_manage", "123", "functionName", "菜单名称"),
            column("config_list_manage", "listnexttable", "functionName", "名称"),
            column("config_list_manage", "listnexttable", "functionCode", "编码"),
            column("custom_page", "custom_list", "orderNo", "订单编号", True),
            column("custom_page", "custom_list", "customerName", "客户名称"),
            column("auto_page", "auto_list", "recordCode", "记录编码"),
            column("future_page", "future_list", "futureCode", "未来菜单编码"),
        ],
        "customRecords": [{"id": "order-1", "orderNo": "ORD-001", "customerName": "西凤测试客户"}],
        "autoRecords": [{"id": "auto-1", "recordCode": "AUTO-001"}],
        "mdmdicttype": [],
        "mdmdictdata": [],
        "mdmcoderule": [],
        "mdmbutton": [],
        "mdmdictattrconf": [],
        "mdmApprovalConfigController": [],
        "buttons": [
            {
                "id": "custom-add",
                "parentCode": "custom_page",
                "functionCode": "custom_list",
                "buttonCode": "add",
                "buttonName": "新增",
                "buttonType": 0,
                "visible": "1",
                "buttonOrder": 1,
            }
        ],
        "permissions": [],
        "records": [],
    }
    page.evaluate("db => localStorage.setItem('xifeng:original-system:v1', JSON.stringify(db))", db)
    page.goto((ROOT / "dist/crm-system/index.html").as_uri() + "#/config_center/menu_manage", wait_until="networkidle")
    page.reload(wait_until="networkidle")

    aside = page.locator(".el-aside")
    aside.get_by_text("业务配置", exact=True).click()
    aside.get_by_text("客户订单页", exact=True).click()
    expect(page.locator("main")).to_contain_text("订单编号")
    assert "/custom/orders?functionCode=custom_list" in page.url
    expect(page.locator("main").get_by_text("404", exact=True)).to_have_count(0)
    search_input = page.locator("main .page-search input").first
    expect(search_input).to_be_visible()
    expect(search_input).to_have_attribute("placeholder", "请输入订单编号")
    page.locator("main .page-toolbar").get_by_role("button", name="新增", exact=True).click()
    expect(page.get_by_role("dialog")).to_be_visible()
    dialog = page.get_by_role("dialog")
    dialog.locator("input").nth(0).fill("ORD-002")
    dialog.locator("input").nth(1).fill("新增测试客户")
    dialog.locator("button").filter(has_text="提交").click()
    expect(page.locator("main")).to_contain_text("ORD-002")
    page.reload(wait_until="networkidle")
    expect(page.locator("main")).to_contain_text("ORD-002")

    aside.get_by_text("自动路由页", exact=True).click()
    expect(page.locator("main")).to_contain_text("记录编码")
    assert "/configured/auto_page?functionCode=auto_list" in page.url
    expect(page.locator("main").get_by_text("404", exact=True)).to_have_count(0)

    external_requests = []
    page.on("request", lambda request: external_requests.append(request.url) if ":39091" in request.url else None)
    aside.get_by_text("未来配置页", exact=True).click()
    expect(page.locator("main")).to_contain_text("未来菜单编码")
    assert "/future/orders?functionCode=future_list" in page.url
    expect(page.locator("main").get_by_text("404", exact=True)).to_have_count(0)
    assert external_requests == []
    print("Configured pages with hash-style, empty and backend-port URLs opened locally without 404")


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        for width in (1280, 390):
            page = browser.new_page(viewport={"width": width, "height": 844})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
            verify(page)
            if width == 1280:
                verify_crm(page)
                verify_configured_pages(page)
                print("CRM original layout, four menus, tabs, offline rule edit, cancel and reload passed")
            assert not errors, errors
            print(f"{width}px: three mini-program prototype previews, key interactions, refresh, old links and navigation passed")
            page.close()
        browser.close()
