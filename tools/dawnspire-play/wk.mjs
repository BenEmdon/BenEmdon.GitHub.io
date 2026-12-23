// tiny webdriver client for WebKitWebDriver
import {spawn} from 'child_process';import fs from 'fs';
export async function open({w=1000,h=900,dark=false}={}){
 const port=4500+Math.floor(Math.random()*400);
 const env={...process.env,WEBKIT_DISABLE_COMPOSITING_MODE:'1',NO_PROXY:'*',LIBGL_ALWAYS_SOFTWARE:'1'};
 for(const k of ['http_proxy','https_proxy','HTTP_PROXY','HTTPS_PROXY'])delete env[k];
 const p=spawn('xvfb-run',['-a','-s','-screen 0 1400x1300x24','WebKitWebDriver',`--port=${port}`],{env,detached:true,stdio:'ignore'});
  const bye=()=>{try{process.kill(-p.pid)}catch{}};process.on('exit',bye);for(const g of ['SIGINT','SIGTERM'])process.on(g,()=>{bye();process.exit(1)});
 const call=async(m,path,body)=>{const r=await fetch(`http://127.0.0.1:${port}${path}`,{method:m,body:body?JSON.stringify(body):undefined});const j=await r.json();if(j.value&&j.value.error)throw new Error(j.value.error+': '+j.value.message);return j.value;};
 for(let i=0;i<50;i++){try{await call('GET','/status');break}catch{await new Promise(r=>setTimeout(r,200))}}
 const s=await call('POST','/session',{capabilities:{alwaysMatch:{'webkitgtk:browserOptions':{binary:'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',args:['--automation']}}}});
 const id=s.sessionId;const S=(m,x,b)=>call(m,`/session/${id}${x}`,b);
 await S('POST','/timeouts',{script:600000,pageLoad:60000});
 await S('POST','/window/rect',{width:w,height:h});
 return {go:u=>S('POST','/url',{url:u}),js:(src,...args)=>S('POST','/execute/sync',{script:src,args}),jsa:(src,...args)=>S('POST','/execute/async',{script:src,args}),
  shot:async f=>fs.writeFileSync(f,Buffer.from(await S('GET','/screenshot'),'base64')),
  key:async(k,ms=60)=>S('POST','/actions',{actions:[{type:'key',id:'k',actions:[{type:'keyDown',value:k},{type:'pause',duration:ms},{type:'keyUp',value:k}]}]}),
  click:async(x,y)=>S('POST','/actions',{actions:[{type:'pointer',id:'m',parameters:{pointerType:'mouse'},actions:[{type:'pointerMove',duration:0,x,y},{type:'pointerDown',button:0},{type:'pause',duration:30},{type:'pointerUp',button:0}]}]}),
  size:(a,b)=>S('POST','/window/rect',{width:a,height:b}),
  pid:p.pid,close:async()=>{try{await S('DELETE','')}catch{};try{process.kill(-p.pid)}catch{}}};}
