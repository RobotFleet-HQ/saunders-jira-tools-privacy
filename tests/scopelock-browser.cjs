process.chdir(require('node:path').resolve(__dirname,process.argv[2]||'.'));
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.SL_BROWSER,args:['--no-sandbox']});try{
for(let width of [360,1280]){
const p=await b.newPage({viewport:{width,height:810}}), errors=[];p.on('pageerror',e=>errors.push(e));p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())});
for(let f of ['privacy-policy.html','security-overview.html','terms.html','guide.html','support.html']){
await p.goto(pathToFileURL(path.resolve(f)).href);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
for(let l of await p.locator('a').evaluateAll(a=>a.map(e=>e.getAttribute('href'))))assert(l==='https://developer.atlassian.com/platform/forge/storage-reference/hosted-storage-data-lifecycle/'||l.startsWith('mailto:')||fs.existsSync(l),l);
}
await p.fill('textarea','   ');await p.click('button');assert.equal(await p.locator('#result a').count(),0);
for(let i=0;i<7;i++){await p.selectOption('#topic',{index:i});const text='<svg onload=alert(1)> &bcc=other@example.org # 😀 + test\nΔ';await p.fill('textarea',text);await p.click('button');let u=new URL(await p.locator('#result a').getAttribute('href'));assert.equal(u.pathname,'sales@tradedatahub.net');assert.deepEqual([...u.searchParams.keys()],['subject','body']);assert(u.searchParams.get('body').endsWith(text));assert.equal(await p.locator('svg').count(),0);await p.fill('textarea','changed');assert.equal(await p.locator('#result a').count(),0)}
await p.click('a[href="guide.html"]');await p.waitForURL('**/guide.html');assert.deepEqual(errors,[]);console.log(width,'PASS');}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
