"""Optional browser smoke test (Python Playwright + locally installed Chromium)."""
from pathlib import Path
import json, os, tempfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    path=os.environ.get("CHROMIUM_PATH") or '/usr/bin/chromium'
    browser=pw.chromium.launch(executable_path=path,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':900},accept_downloads=True)
    errors=[];requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:requests.append(r.url))
    page.on('dialog',lambda d:d.accept())
    page.goto((root/'index.html').as_uri())
    assert page.get_by_text('Duplicate code',exact=True).count()==1
    page.get_by_role('button',name='Change impact',exact=True).click()
    assert page.get_by_text('Potentially affected documents:',exact=False).count()==1
    assert page.get_by_text('Review log',exact=True).count()>0
    page.get_by_role('button',name='Export impact JSON').click()
    page.get_by_role('button',name='New / build').click()
    page.locator('input[name=name]').fill('Synthetic test')
    page.locator('input[name=flag]').fill('Test flag')
    page.get_by_role('button',name='Preview profile change').click()
    assert page.get_by_text('Potential impact',exact=True).count()==1
    page.get_by_role('button',name='Generate draft register').click()
    assert page.get_by_role('heading',name='Document register').count()==1
    page.get_by_role('button',name='Edit',exact=True).first.click()
    page.locator('#editor input[name=owner]').fill('Test role')
    page.get_by_role('button',name='Save metadata').click()
    assert page.get_by_text('Test role',exact=True).count()==1
    with page.expect_download() as d:
        page.get_by_role('button',name='JSON ↓').click()
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'export.json'
        d.value.save_as(path)
        data=json.loads(path.read_text())
        assert data['profile']['name']=='Synthetic test'
        assert data['documents'][0]['owner']=='Test role'
        page.locator('#importFile').set_input_files(str(root/'examples/fictional-fleet.json'))
        assert page.get_by_text('Duplicate code',exact=True).count()==1
        path.write_text('{"schema":999}')
        page.locator('#importFile').set_input_files(str(path))
        assert page.get_by_text('Import rejected:',exact=False).count()==1
        assert page.get_by_text('Duplicate code',exact=True).count()==1
    page.reload()
    page.get_by_role('button',name='RU').click()
    assert page.get_by_role('heading',name='Замечания для проверки').count()==1
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    page.screenshot(path=str(root.parent/'sms-studio-mobile.png'),full_page=True)
    page.get_by_role('button',name='EN').click()
    page.set_viewport_size({'width':1280,'height':900})
    page.screenshot(path=str(root.parent/'sms-studio-preview.png'),full_page=True)
    assert not errors, errors
    assert all(not r.startswith(('http://','https://')) for r in requests),requests
    browser.close()
print('Browser smoke: build, edit, import, reject invalid input, export, impact, RU, mobile, zero HTTP requests — PASS')
