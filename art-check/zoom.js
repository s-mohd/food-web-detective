const {chromium}=require('/home/ubuntu/tcit419/node_modules/playwright');const fs=require('fs');
const dir='/home/ubuntu/tcit419/src/art';const files=process.argv.slice(2);
let h='<html><body style="margin:0;background:#fff7e6;display:flex;flex-wrap:wrap;gap:8px;padding:8px">';
for(const f of files){h+=`<div style="width:380px;height:380px;border:1px solid #e8d9bb">${fs.readFileSync(dir+'/'+f+'.svg','utf8')}</div>`}
fs.writeFileSync('zoom.html',h+'</body></html>');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:400}});await p.goto('file://'+process.cwd()+'/zoom.html');await p.screenshot({path:'zoom.png',fullPage:true});await b.close()})();
