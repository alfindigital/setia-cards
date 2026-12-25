from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 for width in [360,1280]:
  p=b.new_page(viewport={'width':width,'height':900})
  p.set_default_timeout(3500)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(sys.argv[1] if len(sys.argv)>1 else Path('index.html').resolve().as_uri())
  req=[]
  p.on('request', lambda r:req.append(r.url))
  assert p.locator('#count').inner_text()=='4 / 5'
  p.click('#cashier')
  assert p.is_disabled('#redeem')
  p.click('#stamp')
  assert p.is_disabled('#stamp')
  p.click('#redeem')
  assert p.is_disabled('#redeem') and p.inner_text('#count')=='0 / 5'
  p.click('#owner')
  assert p.inner_text('#claimed')=='1'
  p.fill('#name','<img src=x>')
  p.fill('#reward','Cake')
  p.fill('#goal','3')
  p.click('#save')
  assert p.inner_text('#count')=='0 / 3' and not p.locator('img').count()
  p.click('#lang')
  assert p.inner_text('#customer')=='Customer'
  for i in [1,2,0]:
   p.select_option('#shop',index=i)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert p.inner_text('#title')=='<img src=x>'
  p.click('#reset')
  assert p.inner_text('#count')=='4 / 5'
  assert not req and not errors,(req,errors)
  print(width,'OK')
 b.close()
