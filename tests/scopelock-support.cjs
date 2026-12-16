const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.resolve(__dirname,process.argv[2]||'.');
for(const f of ['guide.html','support.html']){
 const html=fs.readFileSync(path.join(base,f),'utf8');
 for(const [,href] of html.matchAll(/href="([^"]+)"/g))assert(href.startsWith('mailto:')||fs.existsSync(path.join(base,href)),href);
 assert.equal((html.match(/<h1/g)||[]).length,1);
}
const html=fs.readFileSync(path.join(base,'support.html'),'utf8');
const handlers={},nodes={'#request':{addEventListener(k,v){handlers[k]=v}},'#role':{},'#topic':{},'#summary':{setCustomValidity(v){this.error=v},reportValidity(){}},'#result':{replaceChildren(link){this.link=link}}};
vm.runInNewContext(html.match(/<script>([^]*?)<\/script>/)[1],{document:{querySelector:k=>nodes[k],createElement:k=>{assert.equal(k,'a');return {focus(){}}}}});
const options=id=>[...html.split('id="'+id+'"')[1].split('</select>')[0].matchAll(/<option>(.*?)<\/option>/g)].map(m=>m[1]);
let count=0;
for(const topic of options('topic'))for(const role of options('role'))for(const value of ['  ','a'.repeat(320),'\nHello &bcc=test@example.org\n<b>x</b> # ?&+ %','Δ 😀 + $99']){
 nodes['#topic'].value=topic;nodes['#role'].value=role;nodes['#summary'].value=value;handlers.input();assert(!nodes['#result'].link);handlers.submit({preventDefault(){}});const link=nodes['#result'].link;
 if(!value.trim()){assert(!link);assert(nodes['#summary'].error)}
 else{const url=new URL(link.href);assert.equal(url.protocol,'mailto:');assert.equal(url.pathname,'sales@tradedatahub.net');assert.deepEqual([...url.searchParams.keys()],['subject','body']);assert.equal(url.searchParams.get('subject'),'ScopeLock – '+topic);assert.equal(url.searchParams.get('body'),'Role: '+role+'\r\n'+value.trim())}count++;
}
assert.equal(count,112);console.log('Links and 112 form logic cases passed');
