const {chromium}=require('/home/ubuntu/tcit419/node_modules/playwright');const fs=require('fs');
const dir='/home/ubuntu/tcit419/src/art';const files=fs.readdirSync(dir).filter(f=>f.endsWith('.svg')).sort();
let h='<html><body style="margin:0;background:#fff7e6;font-family:sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:10px">';
for(const f of files){const s=fs.readFileSync(dir+'/'+f,'utf8');h+=`<div style="width:${process.argv[2]||270}px;text-align:center;border:1px solid #e8d9bb;border-radius:8px;padding:4px"><div style="display:flex;align-items:end;justify-content:center;gap:6px"><div style="width:56px;height:56px">${s}</div><div style="width:200px;height:200px">${s}</div></div><div style="font-size:13px">${f}</div></div>`}
fs.writeFileSync('/home/ubuntu/tcit419/art-check/sheet.html',h+'</body></html>');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1700,height:600}});await p.goto('file:///home/ubuntu/tcit419/art-check/sheet.html');await p.screenshot({path:'/home/ubuntu/tcit419/art-check/sheet.png',fullPage:true});await b.close()})();
