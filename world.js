const camera={x:0,y:0};
const villagers=[
 {x:13,y:4,name:'نورة',line:'صباح الخير! أزرع الزهور قرب بيتي.'},
 {x:16,y:6,name:'سالم',line:'المحاصيل تحتاج سقيًا قبل الحصاد.'},
 {x:12,y:9,name:'ليلى',line:'أهلًا بك في قريتنا الهادئة!'}
];
const buildings=[{x:13,y:1,w:3,h:3,c:'#b4573e'},{x:15,y:7,w:3,h:3,c:'#527c92'},{x:12,y:10,w:3,h:3,c:'#af7950'}];
function blocked(x,y){return buildings.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)||villagers.some(n=>n.x===x&&n.y===y)||(x<2&&y>=9&&y<=11);}
function box(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function poly(c,color,pts){c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function tree(c,x,y){
 box(c,'#638249',x-24,y+20,52,9);box(c,'#795237',x-5,y-1,10,26);
 poly(c,'#356f42',[[x-29,y-4],[x-21,y-28],[x-7,y-37],[x+13,y-33],[x+29,y-13],[x+26,y+4],[x-18,y+9]]);
 poly(c,'#4f8e48',[[x-25,y-13],[x-15,y-30],[x+5,y-34],[x+22,y-18],[x+16,y-3],[x-12,y]]);
 box(c,'#76a953',x-13,y-27,13,6);box(c,'#89b65e',x-18,y-18,9,5);
}
function house(c,b){
 const x=b.x*64,y=b.y*64,w=b.w*64,h=b.h*64;
 box(c,'#647d47',x+3,y+h-12,w-3,13);
 box(c,'#70503b',x+13,y+66,w-26,h-74);
 box(c,'#e2bd80',x+18,y+70,w-36,h-84);
 box(c,'#c49862',x+18,y+h-32,w-36,15);
 for(let k=0;k<3;k++)box(c,'#c9a16b',x+19,y+95+k*20,w-38,2);
 poly(c,'#603d31',[[x+1,y+80],[x+w/2,y+2],[x+w-1,y+80]]);
 poly(c,b.c,[[x+8,y+70],[x+w/2,y+9],[x+w-8,y+70]]);
 for(let k=1;k<5;k++){let yy=y+12+k*12,span=(yy-y-9)/(61)*(w/2-8);box(c,'#805040',x+w/2-span,yy,span*2,3)}
 box(c,'#65452e',x+w/2-17,y+h-66,34,51);box(c,'#a56a3c',x+w/2-12,y+h-62,24,45);box(c,'#f5ce72',x+w/2+6,y+h-40,4,4);
 for(const dx of [29,w-61]){box(c,'#765039',x+dx,y+h-70,32,29);box(c,'#8dc2c3',x+dx+4,y+h-66,24,21);box(c,'#765039',x+dx+14,y+h-66,3,21)}
}
let scenery;
function makeScenery(){
 const s=document.createElement('canvas');s.width=1152;s.height=832;const c=s.getContext('2d');
 for(let j=0;j<13;j++)for(let i=0;i<18;i++){
  let a=i*64,b=j*64,field=i>=2&&i<=9&&j>=2&&j<=6;
  let road=(j===5&&i>=10)||(i===12&&j>=4)||(j===9&&i>=12)||(j===4&&i>=13)||(j===7&&i>=11&&i<=14);
  box(c,field?'#ac784b':road?'#d3ae72':((i+j)%2?'#88b464':'#8db869'),a,b,64,64);
  let seed=(i*97+j*43+13)%101;
  if(field){for(let n=0;n<4;n++){box(c,'#98633e',a+3,b+7+n*15,58,3);box(c,'#bb8758',a+8,b+10+n*15,42,2)}}
  else if(road){box(c,'#bd995e',a+seed%38,b+seed%43,8,3);box(c,'#e2c28b',a+39,b+19,6,3)}
  else{for(let n=0;n<4;n++){let xx=a+((seed*7+n*19)%58),yy=b+((seed*3+n*13)%57);box(c,'#709b50',xx,yy,3,7);box(c,'#a2c977',xx+3,yy+2,3,4)}if(seed%3===0){box(c,'#f3d679',a+30,b+32,5,5);box(c,'#f0a6a0',a+34,b+35,4,4)}}
 }
 // Pond and shore
 poly(c,'#bba270',[[0,590],[85,575],[126,617],[120,730],[45,765],[0,748]]);
 poly(c,'#569da5',[[0,600],[78,589],[113,622],[107,721],[42,749],[0,737]]);
 for(let k=0;k<7;k++)box(c,'#91c7bd',12+(k*23)%75,610+k*17,18,3);
 for(const [i,j] of [[0,0],[1,0],[3,0],[7,0],[10,0],[11,1],[16,0],[17,1],[17,4],[0,3],[0,6],[1,8],[3,9],[5,10],[7,11],[9,10],[10,12],[16,11],[17,12]])tree(c,i*64+32,j*64+32);
 buildings.forEach(b=>house(c,b));
 // Farm fence
 for(let i=2;i<=9;i++){let a=i*64;for(const yy of [119,451]){box(c,'#765235',a,yy+5,64,6);box(c,'#a57a48',a+4,yy-4,8,22);box(c,'#d1a66b',a+3,yy-6,10,5)}}
 scenery=s;
}
function figure(c,px,py,color,label,hair='#69452e'){
 let a=px*64+32,b=py*64+32;
 box(c,'#587340',a-17,b+20,34,5);box(c,'#654631',a-11,b+10,9,12);box(c,'#654631',a+3,b+10,9,12);
 box(c,color,a-14,b-6,28,22);box(c,'#e8b47e',a-17,b-3,5,13);box(c,'#e8b47e',a+12,b-3,5,13);
 box(c,'#e8b47e',a-12,b-24,24,19);box(c,hair,a-15,b-29,30,9);box(c,hair,a-14,b-21,5,11);
 box(c,'#354133',a-6,b-16,3,4);box(c,'#354133',a+5,b-16,3,4);
 c.font='bold 12px Tahoma';c.textAlign='center';c.strokeStyle='#354b34';c.lineWidth=3;c.strokeText(label,a,b-34);c.fillStyle='#fff0c7';c.fillText(label,a,b-34);
}
function renderWorld(c,state,id,x,y){
 if(!scenery)makeScenery();
 camera.x=Math.max(0,Math.min(6,x-5));camera.y=Math.max(0,Math.min(4,y-4));
 c.imageSmoothingEnabled=false;c.drawImage(scenery,camera.x*64,camera.y*64,768,576,0,0,768,576);
 c.save();c.translate(-camera.x*64,-camera.y*64);
 for(const [key,t] of Object.entries(state.farm.tiles)){
  let [i,j]=key.split(',').map(Number),a=i*64,b=j*64;
  if(t.water)box(c,'#76553a',a+5,b+5,54,54);
  let grown=t.water&&Date.now()-t.time>=10000;
  for(let n=0;n<3;n++){let xx=a+14+n*17;box(c,'#47763d',xx,b+24,5,24);box(c,grown?'#efad39':'#8dc653',xx-5,b+19,15,10);if(grown)box(c,'#ffcf63',xx-3,b+29,12,10)}
 }
 villagers.forEach((n,i)=>figure(c,n.x,n.y,['#c06965','#587da7','#a47baf'][i],n.name,['#68412e','#423427','#774b32'][i]));
 state.players.filter(p=>!p.self).forEach(p=>figure(c,p.x,p.y,'#7298c7',p.name));
 if(id)figure(c,x,y,'#df8055','أنت');
 c.restore();
 const mini=document.getElementById('minimap');
 if(mini&&!mini.hidden){const m=mini.getContext('2d');m.drawImage(scenery,0,0,360,260);villagers.forEach(n=>box(m,'#fff1af',n.x*20+6,n.y*20+6,8,8));box(m,'#e75e41',x*20+5,y*20+5,10,10);state.players.filter(p=>!p.self).forEach(p=>box(m,'#487fca',p.x*20+6,p.y*20+6,8,8))}
}
document.addEventListener('DOMContentLoaded',()=>{document.getElementById('mapButton').onclick=()=>{let m=document.getElementById('minimap');m.hidden=!m.hidden}});
