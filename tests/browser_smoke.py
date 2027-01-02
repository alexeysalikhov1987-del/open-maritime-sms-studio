"""Optional browser smoke test (Python Playwright + locally installed Chromium)."""
from pathlib import Path
import json, os, tempfile
from playwright.sync_api import sync_playwright, expect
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
        expect(page.get_by_text('Changed records: 1',exact=False)).to_have_count(1)
        assert page.get_by_text('revision',exact=True).count()==1
        with page.expect_download() as comparison:
            page.get_by_role('button',name='Export comparison JSON').click()
        comparison.value.save_as(Path(tmp)/'comparison.json')
        diff=json.loads((Path(tmp)/'comparison.json').read_text())
        assert diff['changes'][0]['fields'][0]=={'field':'revision','before':'0','after':'1'}
        path.write_text('{"schema":999}')
        page.locator('#baselineFile').set_input_files(str(path))
        expect(page.get_by_text('Baseline rejected:',exact=False)).to_have_count(1)
        expect(page.get_by_text('Changed records: 1',exact=False)).to_have_count(1)
        page.get_by_role('button',name='Findings',exact=True).click()
        assert page.get_by_text('Duplicate code',exact=True).count()==1
        path.write_text('{"schema":999}')
        page.locator('#importFile').set_input_files(str(path))
        expect(page.get_by_text('Import rejected:',exact=False)).to_have_count(1)
        assert page.get_by_text('Duplicate code',exact=True).count()==1
        # Map two fictional exports with different headers and repeated external codes.
        first=Path(tmp)/'earlier.csv'
        first.write_text('Record Key,Reference,Label,Version\nA12,D-01,Fictional plan,1\nB73,D-01,Fictional checklist,1\nC99,D-02,Fictional retired item,1')
        page.locator('#importFile').set_input_files(str(first))
        dlg=page.get_by_role('dialog',name='Map CSV columns')
        expect(dlg).to_be_visible()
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
        # One-click sample is independent of current imported register and existing baseline.
        with page.expect_download() as save:
            page.get_by_role('button',name='JSON ↓').click()
        before_sample=Path(tmp)/'before-sample.json'
        save.value.save_as(before_sample)
        page.get_by_role('button',name='Try fictional review').click()
        expect(page.get_by_text('Pending human review',exact=False)).to_have_count(1)
        expect(page.get_by_text('Handoff: Fictional sample',exact=False)).to_have_count(1)
        expect(page.get_by_text('Changed records: 1 · Added: 0 · Removed: 0')).to_have_count(1)
        with page.expect_download() as save:
            page.get_by_role('button',name='Export review handoff').click()
        sample=Path(tmp)/'sample-handoff.json'
        save.value.save_as(sample)
        sample_data=json.loads(sample.read_text())
        assert sample_data['before']==json.loads((root/'examples/fictional-fleet-earlier.json').read_text())
        assert sample_data['after']==json.loads((root/'examples/fictional-fleet.json').read_text())
        with page.expect_download() as save:
            page.get_by_role('button',name='JSON ↓').click()
        during_sample=Path(tmp)/'during-sample.json'
        save.value.save_as(during_sample)
        assert during_sample.read_bytes()==before_sample.read_bytes()
        page.get_by_role('button',name='RU').click()
        expect(page.get_by_text('Ожидает ручной проверки',exact=False)).to_have_count(1)
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        page.get_by_role('button',name='Вернуться к своему сравнению').click()
        expect(page.get_by_text('Изменено записей: 1 · Добавлено: 1 · Отсутствуют: 1')).to_have_count(1)
        page.get_by_role('button',name='EN').click()
        page.set_viewport_size({'width':1280,'height':900})
        with page.expect_download() as save:
            page.get_by_role('button',name='Export comparison JSON').click()
        restored=Path(tmp)/'restored-comparison.json'
        save.value.save_as(restored)
        assert json.loads(restored.read_text())==mapped
        with page.expect_download() as save:
            page.get_by_role('button',name='JSON ↓').click()
        after_sample=Path(tmp)/'after-sample.json'
        save.value.save_as(after_sample)
        assert after_sample.read_bytes()==before_sample.read_bytes()
        # Portable handoff transfers both snapshots, but never replaces the receiving workspace.
        with page.expect_download() as save:
            page.get_by_role('button',name='Export review handoff').click()
        handoff=Path(tmp)/'handoff.json'
        save.value.save_as(handoff)
        payload=json.loads(handoff.read_text())
        assert payload['reviewStatus']=='pending-human-review'
        assert [(d['id'],d['kind']) for d in payload['summary']['changes']]==[('A12','changed'),('C99','removed'),('D44','added')]
        receiver=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
        receiver.on('pageerror',lambda e:errors.append(str(e)))
        receiver.on('request',lambda r:requests.append(r.url))
        receiver.goto((root/'index.html').as_uri())
        with receiver.expect_download() as save:
            receiver.get_by_role('button',name='JSON ↓').click()
        recipient_before=Path(tmp)/'recipient-before.json'
        save.value.save_as(recipient_before)
        receiver.get_by_role('button',name='Compare versions',exact=True).click()
        receiver.locator('#handoffFile').set_input_files(str(handoff))
        expect(receiver.get_by_text('Pending human review',exact=False)).to_have_count(1)
        expect(receiver.get_by_text('Changed records: 1',exact=False)).to_have_count(1)
        assert receiver.get_by_text('A12 · Fictional plan',exact=True).count()>0
        assert receiver.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        with receiver.expect_download() as save:
            receiver.get_by_role('button',name='Export comparison JSON').click()
        recipient_diff=Path(tmp)/'recipient-diff.json'
        save.value.save_as(recipient_diff)
        assert json.loads(recipient_diff.read_text())==mapped
        with receiver.expect_download() as save:
            receiver.get_by_role('button',name='JSON ↓').click()
        recipient_after=Path(tmp)/'recipient-after.json'
        save.value.save_as(recipient_after)
        assert recipient_before.read_bytes()==recipient_after.read_bytes()
        bad=Path(tmp)/'bad-handoff.json'
        payload['summary']['changes']=[]
        bad.write_text(json.dumps(payload))
        receiver.locator('#handoffFile').set_input_files(str(bad))
        expect(receiver.get_by_text('Handoff rejected:',exact=False)).to_have_count(1)
        expect(receiver.get_by_text('Changed records: 1',exact=False)).to_have_count(1)
        receiver.get_by_role('button',name='RU').click()
        expect(receiver.get_by_text('Ожидает ручной проверки',exact=False)).to_have_count(1)
        receiver.get_by_role('button',name='Вернуться к своему сравнению').click()
        expect(receiver.get_by_text('Прежняя версия не загружена.',exact=False)).to_have_count(1)
        with receiver.expect_download() as save:
            receiver.get_by_role('button',name='JSON ↓').click()
        recipient_returned=Path(tmp)/'recipient-returned.json'
        save.value.save_as(recipient_returned)
        assert recipient_before.read_bytes()==recipient_returned.read_bytes()
        receiver.close()
        page.get_by_role('button',name='RU').click()
        page.locator('#importFile').set_input_files(str(second))
        expect(page.get_by_role('dialog',name='Сопоставление столбцов CSV')).to_be_visible()
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        dialog_bounds=page.get_by_role('dialog',name='Сопоставление столбцов CSV').bounding_box()
        assert dialog_bounds['width'] <= 390
        page.screenshot(path=str(root.parent/'sms-studio-csv-mobile.png'),full_page=True)
        page.get_by_role('button',name='Отмена',exact=True).click()
        page.set_viewport_size({'width':1280,'height':900})
        # Explicit Excel RU separator: rejection, preview, invalidation and no changes until apply.
        excel=Path(tmp)/'excel-ru.csv'
        excel.write_text('Идентификатор;Код;Название\r\nA12;DEMO-07;"Проверка, запись; пример"\r\nB73;DEMO-07;"Другая запись"',encoding='utf-8-sig')
        with page.expect_download() as save:
            page.get_by_role('button',name='JSON ↓').click()
        unchanged=Path(tmp)/'unchanged.json'
        save.value.save_as(unchanged)
        page.locator('#importFile').set_input_files(str(excel))
        ru=page.get_by_role('dialog',name='Сопоставление столбцов CSV')
        expect(ru).to_be_visible()
        assert ru.get_by_text('Импорт отклонён:',exact=False).count()==1
        assert ru.get_by_role('button',name='Заменить проект').is_disabled()
        ru.get_by_role('button',name='Отмена',exact=True).click()
        with page.expect_download() as save:
            page.get_by_role('button',name='JSON ↓').click()
        after_reject=Path(tmp)/'after-reject.json'
        save.value.save_as(after_reject)
        assert unchanged.read_bytes()==after_reject.read_bytes()
        page.locator('#importFile').set_input_files(str(excel))
        ru.locator('select[name=csv-separator]').select_option(';')
        for key,index in {'id':'0','code':'1','title':'2'}.items():
            ru.locator(f'select[name=csv-{key}]').select_option(index)
        ru.get_by_role('button',name='Предпросмотр импорта').click()
        assert ru.get_by_text('Проверка, запись; пример',exact=True).count()==1
        assert not ru.get_by_role('button',name='Заменить проект').is_disabled()
        ru.locator('select[name=csv-separator]').select_option(',')
        assert ru.get_by_role('button',name='Заменить проект').is_disabled()
        ru.get_by_role('button',name='Отмена',exact=True).click()
        with page.expect_download() as save:
            page.get_by_role('button',name='JSON ↓').click()
        after_preview=Path(tmp)/'after-preview.json'
        save.value.save_as(after_preview)
        assert unchanged.read_bytes()==after_preview.read_bytes()
        page.locator('#importFile').set_input_files(str(excel))
        ru.locator('select[name=csv-separator]').select_option(';')
        for key,index in {'id':'0','code':'1','title':'2'}.items():
            ru.locator(f'select[name=csv-{key}]').select_option(index)
        ru.get_by_role('button',name='Предпросмотр импорта').click()
        ru.get_by_role('button',name='Заменить проект').click()
        with page.expect_download() as save:
            page.get_by_role('button',name='JSON ↓').click()
        excel_result=Path(tmp)/'excel-result.json'
        save.value.save_as(excel_result)
        data=json.loads(excel_result.read_text())
        assert [(d['id'],d['code'],d['title']) for d in data['documents']]==[('A12','DEMO-07','Проверка, запись; пример'),('B73','DEMO-07','Другая запись')]
    page.reload()
    page.get_by_role('button',name='RU').click()
    assert page.get_by_role('heading',name='Замечания для проверки').count()==1
    page.get_by_role('button',name='Сравнение редакций',exact=True).click()
    assert page.get_by_role('heading',name='Сравнение редакций реестра').count()==1
    page.locator('#baselineFile').set_input_files(str(root/'examples/fictional-fleet-earlier.json'))
    expect(page.get_by_text('Изменено записей: 1',exact=False)).to_have_count(1)
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    page.screenshot(path=str(root.parent/'sms-studio-v02-mobile.png'),full_page=True)
    page.get_by_role('button',name='EN').click()
    page.set_viewport_size({'width':1280,'height':900})
    page.screenshot(path=str(root.parent/'sms-studio-v02-preview.png'),full_page=True)
    assert not errors, errors
    assert all(not r.startswith(('http://','https://')) for r in requests),requests
    browser.close()
print('Browser smoke: build, edit, import, reject invalid input, export, impact, compare versions, mapped CSV, portable review handoff, explicit Excel RU separator, RU, mobile, zero HTTP requests — PASS')
