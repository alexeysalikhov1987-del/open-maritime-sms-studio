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
        page.get_by_role('button',name='Compare versions',exact=True).click()
        before=json.loads((root/'examples/fictional-fleet.json').read_text())
        before['documents'][0]['revision']='0'
        path.write_text(json.dumps(before))
        page.locator('#baselineFile').set_input_files(str(path))
        assert page.get_by_text('Changed records: 1',exact=False).count()==1
        assert page.get_by_text('revision',exact=True).count()==1
        with page.expect_download() as comparison:
            page.get_by_role('button',name='Export comparison JSON').click()
        comparison.value.save_as(Path(tmp)/'comparison.json')
        diff=json.loads((Path(tmp)/'comparison.json').read_text())
        assert diff['changes'][0]['fields'][0]=={'field':'revision','before':'0','after':'1'}
        path.write_text('{"schema":999}')
        page.locator('#baselineFile').set_input_files(str(path))
        assert page.get_by_text('Baseline rejected:',exact=False).count()==1
        assert page.get_by_text('Changed records: 1',exact=False).count()==1
        page.get_by_role('button',name='Findings',exact=True).click()
        assert page.get_by_text('Duplicate code',exact=True).count()==1
        path.write_text('{"schema":999}')
        page.locator('#importFile').set_input_files(str(path))
        assert page.get_by_text('Import rejected:',exact=False).count()==1
        assert page.get_by_text('Duplicate code',exact=True).count()==1
        # Map two fictional exports with different headers and repeated external codes.
        first=Path(tmp)/'earlier.csv'
        first.write_text('Record Key,Reference,Label,Version\nA12,D-01,Fictional plan,1\nB73,D-01,Fictional checklist,1\nC99,D-02,Fictional retired item,1')
        page.locator('#importFile').set_input_files(str(first))
        dlg=page.get_by_role('dialog',name='Map CSV columns')
        assert dlg.is_visible()
        assert dlg.get_by_role('button',name='Replace workspace').is_disabled()
        dlg.get_by_role('button',name='Preview import').click()
        assert dlg.get_by_text('Import rejected:',exact=False).count()==1
        for key,index in {'id':'0','code':'1','title':'2','revision':'3'}.items():
            dlg.locator(f'select[name=csv-{key}]').select_option(index)
        dlg.get_by_role('button',name='Preview import').click()
        assert dlg.get_by_text('Validated preview').count()==1
        assert dlg.get_by_text('Duplicate code',exact=False).count()==1
        dlg.locator('select[name=csv-id]').select_option('1')
        assert dlg.get_by_role('button',name='Replace workspace').is_disabled()
        dlg.locator('select[name=csv-id]').select_option('0')
        dlg.get_by_role('button',name='Preview import').click()
        dlg.get_by_role('button',name='Replace workspace').click()
        with page.expect_download() as save:
            page.get_by_role('button',name='JSON ↓').click()
        prior=Path(tmp)/'mapped-before.json'
        save.value.save_as(prior)
        assert [d['id'] for d in json.loads(prior.read_text())['documents']]==['A12','B73','C99']
        second=Path(tmp)/'current.csv'
        second.write_text('Revision,Title,Doc Ref,Stable Key\n1,Fictional checklist,D-01,B73\n2,Fictional plan,D-01,A12\n1,Fictional new item,D-03,D44')
        page.locator('#importFile').set_input_files(str(second))
        for key,index in {'id':'3','code':'2','title':'1','revision':'0'}.items():
            dlg.locator(f'select[name=csv-{key}]').select_option(index)
        dlg.get_by_role('button',name='Preview import').click()
        dlg.get_by_role('button',name='Replace workspace').click()
        page.get_by_role('button',name='Compare versions',exact=True).click()
        page.locator('#baselineFile').set_input_files(str(prior))
        with page.expect_download() as comparison:
            page.get_by_role('button',name='Export comparison JSON').click()
        comparison.value.save_as(Path(tmp)/'mapped-compare.json')
        mapped=json.loads((Path(tmp)/'mapped-compare.json').read_text())
        assert [(d['id'],d['kind']) for d in mapped['changes']]==[('A12','changed'),('C99','removed'),('D44','added')]
        assert mapped['changes'][0]['fields']==[{'field':'revision','before':'1','after':'2'}]
        page.get_by_role('button',name='RU').click()
        page.locator('#importFile').set_input_files(str(second))
        assert page.get_by_role('dialog',name='Сопоставление столбцов CSV').is_visible()
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        dialog_bounds=page.get_by_role('dialog',name='Сопоставление столбцов CSV').bounding_box()
        assert dialog_bounds['width'] <= 390
        page.screenshot(path=str(root.parent/'sms-studio-csv-mobile.png'),full_page=True)
        page.get_by_role('button',name='Отмена',exact=True).click()
        page.set_viewport_size({'width':1280,'height':900})
    page.reload()
    page.get_by_role('button',name='RU').click()
    assert page.get_by_role('heading',name='Замечания для проверки').count()==1
    page.get_by_role('button',name='Сравнение редакций',exact=True).click()
    assert page.get_by_role('heading',name='Сравнение редакций реестра').count()==1
    page.locator('#baselineFile').set_input_files(str(root/'examples/fictional-fleet-earlier.json'))
    assert page.get_by_text('Изменено записей: 1',exact=False).count()==1
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    page.screenshot(path=str(root.parent/'sms-studio-v02-mobile.png'),full_page=True)
    page.get_by_role('button',name='EN').click()
    page.set_viewport_size({'width':1280,'height':900})
    page.screenshot(path=str(root.parent/'sms-studio-v02-preview.png'),full_page=True)
    assert not errors, errors
    assert all(not r.startswith(('http://','https://')) for r in requests),requests
    browser.close()
print('Browser smoke: build, edit, import, reject invalid input, export, impact, compare versions, mapped CSV, RU, mobile, zero HTTP requests — PASS')
