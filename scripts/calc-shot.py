# Screens of the live bonus calculator for the video: typing steps -> social/tiktok/calc-*.png
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':400,'height':1500},device_scale_factor=2,locale='uk-UA').new_page()
    g.goto('https://promoradar.xyz/uk/calc/',wait_until='load',timeout=60000);g.wait_for_timeout(3000)
    C=g.locator('#bc-bonus').locator('xpath=ancestor::div[contains(@class,"card")]');R=g.locator('[aria-live=polite].card')
    f=lambda i,v:g.fill('#bc-'+i,v)
    for k in ('bonus','volume','fee'):f(k,'')
    C.screenshot(path='social/tiktok/calc-0.png')
    for n,(k,v) in enumerate([('bonus','15'),('volume','20000'),('fee','0,1')],1):f(k,v);C.screenshot(path=f'social/tiktok/calc-{n}.png')
    R.screenshot(path='social/tiktok/calc-4.png');b.close()
