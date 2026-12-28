const $=id=>document.getElementById(id);
const canvas=$('world'),ctx=canvas.getContext('2d');
let id='',code='',x=11,y=5,tool='move',state={farm:{tiles:{},coins:20},players:[]},busy=false;
const post=async(url,data)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const v=await r.json();if(!r.ok)throw Error(v.error||'تعذر الاتصال');return v};
async function enter(room){
 try{const r=await post('/join',{name:$('name').value||'مزارع',code:room});id=r.id;code=r.code;x=11;y=5;$('lobby').hidden=true;$('game').hidden=false;$('room').textContent='الغرفة '+code;history.replaceState(null,'','?room='+code);await update();}
 catch(e){$('error').textContent=e.message}
}
$('create').onclick=()=>enter('');
$('join').onclick=()=>{if($('code').value.trim())enter($('code').value)};
const invite=new URLSearchParams(location.search).get('room');if(invite)$('code').value=invite;
async function update(action,tx,ty){
 if(!id||busy)return;busy=true;
 try{state=await post('/update',{id,x,y,action,tx,ty});$('coins').textContent='🪙 '+state.farm.coins;$('count').textContent='اللاعبون '+state.players.length;if(action)$('msg').textContent='';}
 catch(e){$('msg').textContent=e.message;if(e.message==='أعد الدخول'){id='';$('game').hidden=true;$('lobby').hidden=false;$('error').textContent=e.message;}}
 finally{busy=false}
}
let route=[];
function walkTo(tx,ty){
 if(blocked(tx,ty))return false;
 let queue=[[x,y,[]]],seen=new Set([x+','+y]);
 for(let k=0;k<queue.length;k++){
  let [a,b,path]=queue[k];if(a===tx&&b===ty){route=path;return true}
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
   let nx=a+dx,ny=b+dy,key=nx+','+ny;
   if(nx<0||ny<0||nx>=28||ny>=22||blocked(nx,ny)||seen.has(key))continue;
   seen.add(key);queue.push([nx,ny,[...path,[nx,ny]]]);
  }
 }
 return false;
}
setInterval(()=>{if(id&&route.length){[x,y]=route.shift();update();}},170);
setInterval(()=>update(),1000);
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(c=>c.classList.toggle('active',c===b))});
canvas.addEventListener('click',e=>{
 if(!id||busy)return;const r=canvas.getBoundingClientRect();let [tx,ty]=unproject((e.clientX-r.left)/r.width*canvas.width,(e.clientY-r.top)/r.height*canvas.height);
 if(tx<0||tx>=28||ty<0||ty>=22)return;
 if(tool==='talk'){const npc=villagers.find(n=>n.x===tx&&n.y===ty);$('msg').textContent=!npc?'المس أحد سكان القرية':Math.abs(x-tx)+Math.abs(y-ty)>2?'اقترب من الشخصية أولاً':npc.name+' — '+npc.line;return;}
 if(tool==='move'){if(!walkTo(tx,ty))$('msg').textContent='اختر مكانًا مفتوحًا';}
 else if(Math.abs(x-tx)+Math.abs(y-ty)>1)$('msg').textContent='اقترب من الأرض أولاً';
 else update(tool,tx,ty).then(()=>{if(!state.farm.tiles[tx+','+ty]&&tool==='plant')$('msg').textContent='تعذرت الزراعة، اختر أرضًا فارغة وتأكد من العملات';});
});
$('copy').onclick=async()=>{const link=location.origin+location.pathname+'?room='+code;try{await navigator.clipboard.writeText(link);$('msg').textContent='تم نسخ رابط الدعوة';}catch{$('msg').textContent=link;}};
function draw(){renderWorld(ctx,state,id,x,y);requestAnimationFrame(draw)}draw();
