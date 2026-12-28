const $=id=>document.getElementById(id);
const canvas=$('world'),ctx=canvas.getContext('2d');
let id='',code='',x=5,y=4,tool='move',state={farm:{tiles:{},coins:20},players:[]},busy=false;
const post=async(url,data)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const v=await r.json();if(!r.ok)throw Error(v.error||'تعذر الاتصال');return v};
async function enter(room){
 try{const r=await post('/join',{name:$('name').value||'مزارع',code:room});id=r.id;code=r.code;x=5;y=4;$('lobby').hidden=true;$('game').hidden=false;$('room').textContent='الغرفة '+code;history.replaceState(null,'','?room='+code);await update();}
 catch(e){$('error').textContent=e.message}
}
$('create').onclick=()=>enter('');
$('join').onclick=()=>{if($('code').value.trim())enter($('code').value)};
const invite=new URLSearchParams(location.search).get('room');if(invite)$('code').value=invite;
async function update(action,tx,ty){
 if(!id||busy)return;busy=true;
 try{state=await post('/update',{id,x,y,action,tx,ty});$('coins').textContent='🪙 '+state.farm.coins;$('count').textContent='اللاعبون '+state.players.length;$('msg').textContent='';}
 catch(e){$('msg').textContent=e.message;if(e.message==='أعد الدخول'){id='';$('game').hidden=true;$('lobby').hidden=false;$('error').textContent=e.message;}}
 finally{busy=false}
}
setInterval(()=>update(),1000);
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(c=>c.classList.toggle('active',c===b))});
canvas.addEventListener('click',e=>{
 if(!id||busy)return;const r=canvas.getBoundingClientRect();let tx=Math.floor((e.clientX-r.left)/r.width*12),ty=Math.floor((e.clientY-r.top)/r.height*9);
 if(tx<0||tx>=12||ty<0||ty>=9)return;
 if(tool==='move'){x=tx;y=ty;update();}
 else if(Math.abs(x-tx)+Math.abs(y-ty)>1)$('msg').textContent='اقترب من الأرض أولاً';
 else update(tool,tx,ty).then(()=>{if(!state.farm.tiles[tx+','+ty]&&tool==='plant')$('msg').textContent='تعذرت الزراعة، اختر أرضًا فارغة وتأكد من العملات';});
});
$('copy').onclick=async()=>{const link=location.origin+location.pathname+'?room='+code;try{await navigator.clipboard.writeText(link);$('msg').textContent='تم نسخ رابط الدعوة';}catch{$('msg').textContent=link;}};
function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function person(px,py,color,label){let a=px*64+32,b=py*64+32;rect('#405b39',a-16,b+19,32,5);rect('#694731',a-12,b+9,9,12);rect('#694731',a+3,b+9,9,12);rect(color,a-14,b-7,28,22);rect('#efbb89',a-12,b-24,24,19);rect('#825037',a-15,b-28,30,8);rect('#29382a',a-7,b-16,3,4);rect('#29382a',a+4,b-16,3,4);ctx.font='bold 12px Tahoma';ctx.textAlign='center';ctx.fillStyle='#fff5d7';ctx.fillText(label,a,b-32);}
function draw(){
 for(let j=0;j<9;j++)for(let i=0;i<12;i++){
  let a=i*64,b=j*64,field=i>=2&&i<=9&&j>=2&&j<=6;
  rect(field?'#a47549':((i+j)%2?'#84ae60':'#8bb568'),a,b,64,64);
  if(field){rect('#92623d',a+3,b+8,58,3);rect('#92623d',a+3,b+29,58,3);rect('#92623d',a+3,b+50,58,3);}
  else{rect('#6f9c50',a+12,b+17,3,7);rect('#a5c47a',a+42,b+39,5,4);}
  const t=state.farm.tiles[i+','+j];if(t){if(t.water)rect('#76553a',a+5,b+5,54,54);let grown=t.water&&Date.now()-t.time>=10000;
   for(let n=0;n<3;n++){let cx=a+14+n*17;rect('#47763d',cx,b+24,5,24);rect(grown?'#efad39':'#8dc653',cx-5,b+19,15,10);if(grown)rect('#ffcf63',cx-3,b+29,12,10);}
  }
 }
 state.players.filter(p=>!p.self).forEach(p=>person(p.x,p.y,'#7298c7',p.name));
 if(id)person(x,y,'#df8055','أنت');
 requestAnimationFrame(draw);
}draw();
