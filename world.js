// An original, projected village scene. Coordinates refer to ground tiles.
const camera={x:0,y:0};
const buildings=[
 [1,1,2,2,'بيت المزرعة','#ad5942'],[1,8,2,2,'حظيرة','#a76243'],
 [15,4,3,2,'مزرعة الدواجن','#bd7549'],[20,4,3,2,'النزل','#a95039'],
 [24,6,3,2,'المتجر','#518494'],[19,9,3,2,'العيادة','#729d98'],
 [24,10,3,2,'المكتبة','#9e744b'],[16,11,3,2,'الحدادة','#796d68'],
 [22,16,3,3,'الكنيسة','#657d9b'],[14,17,3,2,'مزرعة المواشي','#ae6844'],
 [19,20,3,2,'الكروم','#825c86'],[8,17,3,2,'بيت الحطاب','#98613f'],
 [27,14,2,2,'بيت الشاطئ','#578e9b'],[10,21,2,2,'بيت الجنيات','#ae7652'],
 [15,8,2,2,'بيت إلين','#a27460'],[26,3,2,2,'بيت ماري','#6d829d'],
 [5,12,2,2,'بيت بارلي','#a76b43'],[5,18,2,2,'بيت الصياد','#568893'],
 [24,13,2,2,'بيت المصور','#917a62'],[7,21,2,2,'بيت الجبل','#997154'],
 [23,20,2,2,'بيت العمدة','#a26c51']
].map(([x,y,w,h,name,color])=>({x,y,w,h,name,color}));
const villagers=[
 [13,5,'بوبوري','أحب ألوان الزهور في الربيع.'],[16,5,'ريك','أعتني بالدجاج في مزرعتنا.'],
 [17,5,'ليليا','أهلًا بك في مزرعة الدواجن.'],[20,5,'آن','أساعد أبي في النزل.'],
 [21,5,'دوغ','يمكنك زيارة نزلنا كل يوم.'],[24,7,'كارين','أعمل في المتجر مع عائلتي.'],
 [25,7,'جيف','لدينا بذور للمزرعة.'],[19,10,'إيلي','تذكر أن ترتاح بعد العمل.'],
 [20,10,'الطبيب','خذ قسطًا من الراحة اليوم.'],[24,11,'ماري','أحب قراءة الكتب في المكتبة.'],
 [25,11,'بازيل','أبحث عن نباتات الجبل.'],[16,12,'سايبارة','أعمل هنا في الحدادة.'],
 [17,12,'غراي','أتدرب في ورشة جدي.'],[22,17,'كارتر','أهلًا بك في الكنيسة.'],
 [14,18,'مو ومو','الحيوانات تحتاج إلى العناية كل يوم.'],[15,18,'مي','أحب حيوانات المزرعة.'],
 [19,21,'دوك','هذا موسم مناسب للعنب.'],[20,21,'كليف','أبحث عن عمل في الكروم.'],
 [8,18,'غوتز','أصنع الأثاث من الخشب.'],[26,15,'زاك','أمر هنا قرب الشاطئ.'],
 [10,20,'تيميد','يمكننا مساعدتك في المزرعة.'],[9,20,'هورغو','مرحبًا من بيت الجنيات.'],
 [15,9,'إلين','سعدت بلقائك يا مزارع.'],[16,9,'ستيو','أحب اللعب في القرية.'],
 [25,4,'آنا','لنتمش قليلًا اليوم.'],[12,7,'كاي','أزور القرية في الصيف.'],
 [23,13,'وون','لدي بضائع من أماكن بعيدة.'],[18,7,'هاريس','أطمئن على أهل القرية.'],
 [23,7,'ساشا','أهلًا بك في متجر القرية.'],[18,19,'مانا','يسعدني الحديث معك عن العنب.'],
 [4,12,'بارلي','أربي المواشي في المزرعة.'],[5,13,'ماي','أحب اللعب في المزرعة.'],
 [4,18,'غريغ','البحر هادئ هذا الصباح.'],[6,18,'كاتو','أعمل في الحقول كل يوم.'],
 [24,14,'كانو','ألتقط الصور لأهل القرية.'],[26,16,'زاك','أمر لجمع المحاصيل من المزرعة.'],
 [23,21,'توماس','مرحبًا بك في قريتنا.'],[22,20,'لويس','أساعد في شؤون القرية.'],
 [7,20,'أكوا','نحن جنيات المزرعة.'],[8,20,'بولد','يمكننا مساعدتك في السقي.'],
 [7,19,'شيف','أحب الطعام الجيد.'],[8,19,'هوغي','أحب اللعب مع الأصدقاء.'],
 [9,19,'نابي','القيلولة جميلة بعد العمل.'],[10,19,'ستايد','أهلًا بك بيننا.'],
 [11,20,'غورميه','أحب تذوق أطباق القرية.'],[13,7,'آنّا','أحب زهور الحديقة.']
].map(([x,y,name,line],i)=>({x,y,name,line,color:['#bf736a','#537ca1','#9a74a5','#bd9253'][i%4]}));
// Keep residents on distinct outdoor tiles.
const occupied=new Set();
for(const n of villagers){
 const free=(x,y)=>x>=0&&x<28&&y>=0&&y<22&&!occupied.has(x+','+y)&&!buildings.some(b=>x>=b.x-b.w+1&&x<=b.x&&y>=b.y-b.h+1&&y<=b.y);
 if(!free(n.x,n.y)){
  outer:for(let r=1;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   if(free(n.x+dx,n.y+dy)){n.x+=dx;n.y+=dy;break outer}
  }
 }
 occupied.add(n.x+','+n.y);
}
function project(x,y,z=0){return [(x-y)*32,(x+y)*16-z]}
function unproject(sx,sy){let u=(sx-camera.x)/32,v=(sy-camera.y)/16;return [Math.round((u+v)/2),Math.round((v-u)/2)]}
function blocked(x,y){return buildings.some(b=>x>=b.x-b.w+1&&x<=b.x&&y>=b.y-b.h+1&&y<=b.y)||villagers.some(n=>n.x===x&&n.y===y)}
function box(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function shape(c,color,pts){c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function tile(c,x,y,color){let [a,b]=project(x,y);shape(c,color,[[a,b-16],[a+32,b],[a,b+16],[a-32,b]])}
function tree(c,x,y){
 let [a,b]=project(x,y);box(c,'#6e8a48',a-20,b-3,40,8);box(c,'#785133',a-4,b-28,8,29);
 shape(c,'#34683d',[[a-25,b-24],[a-19,b-49],[a,b-63],[a+21,b-48],[a+27,b-27],[a+14,b-14],[a-13,b-14]]);
 shape(c,'#4c8c49',[[a-23,b-32],[a-15,b-50],[a,b-59],[a+17,b-46],[a+19,b-32],[a,b-23]]);
 box(c,'#7aac59',a-12,b-47,10,5);box(c,'#679e50',a+2,b-42,10,5);
}
function house(c,b){
 const l=b.x-b.w+.5,r=b.x+.5,t=b.y-b.h+.5,f=b.y+.5,H=46,R=28;
 let A=project(l,t),B=project(r,t),C=project(r,f),D=project(l,f);
 let up=([x,y],z)=>[x,y-z];
 shape(c,'#79533a',[D,C,up(C,H),up(D,H)]);
 shape(c,'#a87549',[B,C,up(C,H),up(B,H)]);
 shape(c,'#dfb47b',[up(D,5),up(C,5),up(C,H-4),up(D,H-4)]);
 shape(c,'#c89560',[up(B,5),up(C,5),up(C,H-4),up(B,H-4)]);
 let m=(t+f)/2,E=project(l,m,H+R),F=project(r,m,H+R);
 shape(c,'#734733',[up(B,H),up(C,H),F]);
 shape(c,b.color,[up(A,H),up(B,H),F,E]);
 shape(c,b.color,[E,F,up(C,H),up(D,H)]);
 for(let k=1;k<5;k++){let q=k/5;let lerp=(a,b)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q];let p=lerp(E,up(D,H)),v=lerp(F,up(C,H));c.strokeStyle='#754e40';c.lineWidth=2;c.beginPath();c.moveTo(...p);c.lineTo(...v);c.stroke()}
 // Door and windows on the visible wall
 let mid=[(D[0]+C[0])/2,(D[1]+C[1])/2];
 box(c,'#6b4932',mid[0]-7,mid[1]-31,14,29);box(c,'#a56d3d',mid[0]-5,mid[1]-28,10,25);box(c,'#edc56b',mid[0]+2,mid[1]-14,3,3);
 for(let q of [.2,.8]){let xx=D[0]+(C[0]-D[0])*q,yy=D[1]+(C[1]-D[1])*q;box(c,'#70523b',xx-6,yy-32,12,13);box(c,'#9ac4c1',xx-4,yy-30,8,9)}
}
function figure(c,x,y,color,label,hair='#69452e'){
 let [a,b]=project(x,y);box(c,'#637841',a-11,b-3,22,5);
 box(c,'#58402d',a-7,b-10,6,9);box(c,'#58402d',a+1,b-10,6,9);
 box(c,color,a-9,b-25,18,16);box(c,'#e7b582',a-12,b-23,4,11);box(c,'#e7b582',a+8,b-23,4,11);
 box(c,'#e7b582',a-8,b-38,16,15);box(c,hair,a-10,b-42,20,8);box(c,hair,a-10,b-35,4,9);
 box(c,'#384133',a-4,b-32,2,3);box(c,'#384133',a+3,b-32,2,3);
 if(label){c.font='bold 11px Tahoma';c.textAlign='center';c.strokeStyle='#364d34';c.lineWidth=3;c.strokeText(label,a,b-47);c.fillStyle='#fff0c7';c.fillText(label,a,b-47);}
}
const trees=[];
for(let y=0;y<22;y++)for(let x=0;x<28;x++){
 let edge=x<2||y===0||y>=15&&x<11||y<3&&x<12;
 if(edge&&(x*17+y*31)%5===0&&!blocked(x,y)&&!(x<10&&y>=2&&y<=6))trees.push([x,y]);
}
let ground;
function makeGround(){
 ground=document.createElement('canvas');ground.width=1700;ground.height=850;
 let c=ground.getContext('2d');c.translate(750,20);
 for(let s=0;s<49;s++)for(let x=0;x<28;x++){let y=s-x;if(y<0||y>=22)continue;
  let field=x>=2&&x<=9&&y>=2&&y<=6,sea=x>=25&&y>=13;
  let road=(x>=10&&x<=12&&y>=4&&y<=20)||(y>=5&&y<=6&&x>=11&&x<27)||(x>=19&&x<=20&&y>=6&&y<=20)||(y===13&&x>=12&&x<=25)||(y===18&&x>=8&&x<=22);
  let col=field?((x+y)%2?'#a97448':'#b17d50'):sea?'#5b9fa8':road?'#d2ad72':((x+y)%2?'#89b467':'#8db869');
  tile(c,x,y,col);let [a,b]=project(x,y);
  if(field){c.strokeStyle='#94603c';c.lineWidth=2;c.beginPath();c.moveTo(a-19,b-3);c.lineTo(a+12,b+12);c.stroke()}
  else if(sea){box(c,'#96c8bf',a-9,b,15,2)}
  else if(!road){let n=(x*23+y*41)%19;box(c,'#709b51',a-8+n%9,b-4,2,4);if(n%4===0)box(c,'#f2d382',a+7,b+2,3,3)}
 }
}
function renderWorld(c,state,id,x,y){
 if(!ground)makeGround();
 let [px,py]=project(x,y);camera.x=384-px;camera.y=285-py;
 c.fillStyle='#8bb568';c.fillRect(0,0,768,576);c.imageSmoothingEnabled=false;
 c.drawImage(ground,camera.x-750,camera.y-20);
 c.save();c.translate(camera.x,camera.y);
 let things=[];
 buildings.forEach(b=>things.push({z:b.x+b.y,draw:()=>house(c,b)}));
 trees.forEach(([a,b])=>things.push({z:a+b,draw:()=>tree(c,a,b)}));
 for(const [key,t] of Object.entries(state.farm.tiles)){
  let [a,b]=key.split(',').map(Number);things.push({z:a+b,draw:()=>{let [u,v]=project(a,b);if(t.water)tile(c,a,b,'#785338');for(let k=-1;k<=1;k++){box(c,'#46753d',u+k*9-1,v-10,3,12);box(c,t.water&&Date.now()-t.time>=10000?'#efb13e':'#91c75c',u+k*9-4,v-12,9,6)}}});
 }
 villagers.forEach(n=>things.push({z:n.x+n.y+.1,draw:()=>figure(c,n.x,n.y,n.color,Math.abs(n.x-x)+Math.abs(n.y-y)<=4?n.name:'')}));
 state.players.filter(p=>!p.self).forEach(p=>things.push({z:p.x+p.y+.2,draw:()=>figure(c,p.x,p.y,'#698ec3',p.name)}));
 if(id)things.push({z:x+y+.3,draw:()=>figure(c,x,y,'#df8055','أنت')});
 things.sort((a,b)=>a.z-b.z).forEach(t=>t.draw());c.restore();
 let mini=document.getElementById('minimap');
 if(mini&&!mini.hidden){let m=mini.getContext('2d'),sx=360/28,sy=260/22;box(m,'#88b467',0,0,360,260);box(m,'#a97448',2*sx,2*sy,8*sx,5*sy);buildings.forEach(b=>box(m,b.color,(b.x-b.w+1)*sx,(b.y-b.h+1)*sy,b.w*sx,b.h*sy));villagers.forEach(n=>box(m,'#fff0ae',n.x*sx,n.y*sy,4,4));box(m,'#e45138',x*sx,y*sy,7,7)}
}
document.addEventListener('DOMContentLoaded',()=>{document.getElementById('mapButton').onclick=()=>{let m=document.getElementById('minimap');m.hidden=!m.hidden}});
