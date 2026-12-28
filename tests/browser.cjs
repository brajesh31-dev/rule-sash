const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root=path.resolve(__dirname,'../site');
const types={
  '.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml'
};
const server=http.createServer((request,response)=>{
  let route=new URL(request.url,'http://localhost').pathname;
  if(route.startsWith('/rule-sash/')) route=route.slice('/rule-sash'.length);
  let file=path.resolve(root,'.'+(route==='/'?'/index.html':route));
  if(!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    file=path.join(root,'404.html');
    response.statusCode=404;
  }
  response.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
  response.end(fs.readFileSync(file));
});

async function counts(page,expected) {
  const names=['single','overlap','conflict','gap'];
  for(let i=0;i<names.length;i++) {
    assert.equal(await page.locator('#count-'+names[i]).textContent(),String(expected[i]));
  }
}

async function overflow(page) {
  const result=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    return {width,scroll:document.documentElement.scrollWidth,
      offenders:[...document.querySelectorAll('body *')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width && (r.right>width+1 || r.left<-1);
      }).slice(0,8).map(e=>({tag:e.tagName,id:e.id,rect:e.getBoundingClientRect().toJSON()}))};
  });
  assert.ok(result.scroll<=result.width,JSON.stringify(result));
}

async function exercise(browser,url,width,reducedMotion) {
  const page=await browser.newPage({viewport:{width,height:950},reducedMotion});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.locator('#lab').waitFor({state:'visible'});
  await counts(page,[8,2,4,2]);
  assert.equal(await page.locator('[data-case]').count(),16);
  assert.match(await page.locator('[data-metric="r3"]').textContent(),/Outcome-redundant/);
  await overflow(page);

  await page.locator('#filter').selectOption('conflict');
  assert.equal(await page.locator('[data-case]').count(),4);
  await page.locator('[data-case="12"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-case="12"]').getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('#trace-content').textContent(),/Indigo rack \+ Ochre rack/);
  assert.match(await page.locator('#trace-content').textContent(),/R1: matches/);
  await page.getByRole('button',{name:'Remove R3',exact:true}).click();
  await counts(page,[10,0,4,2]);
  assert.equal(await page.locator('[data-rule]').count(),3);
  await page.locator('#undo').click();
  await counts(page,[8,2,4,2]);
  assert.equal(await page.locator('[data-rule]').count(),4);
  await page.locator('[data-focus-key="r2-output"]').selectOption('indigo');
  await counts(page,[8,6,0,2]);
  assert.equal(await page.locator('[data-focus-key="r2-output"]').evaluate(
    e=>e===document.activeElement),true);
  assert.equal(await page.locator('#no-cases').isVisible(),true);
  assert.equal(await page.locator('#trace').isVisible(),false);

  await page.locator('#reset').click();
  await counts(page,[8,2,4,2]);
  assert.equal(await page.locator('#filter').inputValue(),'all');
  await page.locator('#preset').selectOption('clean');
  await counts(page,[16,0,0,0]);
  await page.locator('#filter').selectOption('gap');
  assert.equal(await page.locator('#no-cases').isVisible(),true);
  await page.locator('#preset').selectOption('blank');
  await counts(page,[0,0,0,16]);
  assert.equal(await page.locator('#no-rules').isVisible(),true);
  await page.locator('#add').focus();
  await page.keyboard.press('Enter');
  await counts(page,[16,0,0,0]);
  assert.equal(await page.locator('[data-focus-key="r1-condition-0"]').evaluate(
    e=>e===document.activeElement),true);
  await page.locator('[data-focus-key="r1-condition-0"]').selectOption('yes');
  await counts(page,[8,0,0,8]);
  await page.locator('#undo').click();
  await counts(page,[16,0,0,0]);
  await page.locator('#add').click();
  await counts(page,[0,16,0,0]);
  await page.locator('[data-focus-key="r2-output"]').selectOption('ochre');
  await counts(page,[0,0,16,0]);
  for(let i=2;i<6;i++) await page.locator('#add').click();
  assert.equal(await page.locator('#add').isDisabled(),true);
  assert.equal(await page.locator('[data-rule]').count(),6);
  await page.locator('#undo').click();
  assert.equal(await page.locator('#add').isEnabled(),true);
  assert.equal(await page.locator('[data-rule]').count(),5);
  await overflow(page);
  assert.deepEqual(errors,[]);
  await page.close();
}

async function failureAnd404(browser,url) {
  const page=await browser.newPage();
  await page.route('**/catalogue.json',route=>route.fulfill({
    status:200,contentType:'application/json',body:'{"presets":[]}'
  }));
  await page.goto(url);
  await page.locator('#load-error').waitFor({state:'visible'});
  assert.equal(await page.locator('#lab').isVisible(),false);
  await page.unroute('**/catalogue.json');
  await page.locator('#retry').click();
  await page.locator('#lab').waitFor({state:'visible'});
  await counts(page,[8,2,4,2]);
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.match(await page.title(),/Page not found/);
  await page.close();
}

async function main() {
  const executablePath=process.env.CHROMIUM_PATH;
  assert.ok(executablePath && fs.existsSync(executablePath),'Existing browser required');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/rule-sash/';
  const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
  try {
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce']) {
        await exercise(browser,url,width,motion);
        console.log('PASS',width,motion);
      }
    }
    await failureAnd404(browser,url);
    console.log('PASS malformed catalogue, retry and actual 404');
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
