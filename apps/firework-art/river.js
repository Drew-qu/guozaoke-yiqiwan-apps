// Repaint the static waterfront only when a different landscape is selected.
function makeRiver(canvas, rng) {
  const sky = document.createElement('canvas');
  const base = document.createElement('canvas');
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  for (const layer of [sky,base,canvas]) {
    layer.width = Math.round(840*ratio);
    layer.height = Math.round(500*ratio);
    layer.getContext('2d').scale(ratio,ratio);
  }
  const view = canvas.getContext('2d');
  const paint = base.getContext('2d');
  const scene = sky.getContext('2d');
  const tau = Math.PI*2;
  let name;
  function rect(x,y,w,h,c) { paint.fillStyle=c;paint.fillRect(x,y,w,h); }
  function dot(x,y,r,col) {
    paint.beginPath();paint.arc(x,y,r,0,tau);paint.fillStyle=col;paint.fill();
  }
  function line(a,b,c,d,col,width=1) {
    paint.beginPath();paint.moveTo(a,b);paint.lineTo(c,d);
    paint.strokeStyle=col;paint.lineWidth=width;paint.stroke();
  }
  function glow(x,y,r,c) {
    const grad = paint.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,grad);
  }
  function tower(x,y,floors) {
    rect(x-20,y-16*floors,40,floors*16,'#10112b');
    for(let i=0; i<floors;i++){
      const w=41-i*3, h=y-i*16-12;
      rect(x-w*.63,h,w*1.26,10,'#251833');
      for(let j=0;j<6;j++)rect(x-w*.52+j*w*.19,h+2,3,5,'#fba061');
      paint.beginPath();
      paint.moveTo(x-w,h-5);paint.quadraticCurveTo(x-w*.35,h+2,x,h-14);
      paint.quadraticCurveTo(x+w*.35,h+2,x+w,h-5);
      paint.lineTo(x+w*.77,h+1);paint.lineTo(x-w*.77,h+1);paint.closePath();
      paint.fillStyle='#0b0e27';paint.fill();paint.lineWidth=1;paint.strokeStyle='#f69b68';paint.stroke();
    }
    line(x,y-16*floors-8,x,y-16*floors-24,'#ffb56e',2);
    dot(x,y-16*floors-24,2,'#ffe7b6');
  }
  function bridge(){
    const ink='#0b0d24';
    rect(0,345,840,6,ink);rect(0,363,840,6,ink);
    for(let i=0;i<840;i+=16){
      line(i,351,i+8,363,'#361e37',2);line(i+8,363,i+16,351,'#351c35',2);
      dot(i,345,1.5,'#fff0a2');glow(i,346,6,'#ffb65b80');
    }
    for(let i=0;i<9;i++){
      const x=i*108+42;
      rect(x-5,366,10,31,ink);rect(x-9,368,18,5,ink);
      rect(x-9,390,18,5,ink);glow(x,377,22,'#ff813660');
      rect(x-5,369,2,20,'#ffad65');
      if (i===1||i===6){
        rect(x-10,302,20,62,ink);rect(x-14,306,28,6,ink);rect(x-7,296,14,8,ink);
        for(let k=0;k<3;k++)rect(x-7+k*6,315,2,20,'#e8ac7e');
        rect(x-13,306,26,1,'#ffd393');dot(x,295,2,'#ffba85');glow(x,300,14,'#ff6d3b77');
      }
    }
    rect(0,344,840,1,'#ffcf81');rect(0,365,840,1,'#fd9749');
    for(let i=0;i<840;i+=36){
      rect(i,332,1,13,'#172041');dot(i,332,1.5,'#fff9c1');glow(i,332,8,'#ff994bbb');
    }
  }
  function landscape(id) {
    name=id;
    const random=rng(1705);
    const colors={
      bridge:['#080e29','#142d61','#704375','#f59278'],
      sakura:['#160e30','#422250','#ac4c75','#ffa57b'],
      hankou:['#061b37','#163b70','#246896','#ffb36f'],
      aurora:['#071629','#073c52','#257b82','#b991b8']
    }[id];
    const g=paint.createLinearGradient(0,0,0,392);
    colors.forEach((color,i)=>g.addColorStop([0,.5,.85,1][i],color));
    rect(0,0,840,395,g);
    glow(134,125,210,'#8445bf40');glow(670,174,250,'#314fcc48');
    for(let i=0;i<650;i++){
      const x=random()*840,y=random()*320;
      dot(x,y,.2+random()*.75,'rgba(239,243,255,'+random()*.84+')');
    }
    for(let i=0;i<36;i++){
      const x=random()*840,y=65+random()*260;
      line(x-63,y,x+72,y-4,'#ffd2ef0c',random()*7);
    }
    glow(707,81,63,'#ffd99340');dot(707,81,22,'#fff0c1');dot(699,73,21,'#192556');
    for(let i=0;i<3;i++){
      paint.beginPath();paint.moveTo(0,395);
      for(let x=0;x<851;x+=6)paint.lineTo(x,308+i*31+Math.sin(x*.026+i)*8+Math.cos(i*2+x*.014)*14+random()*4);
      paint.lineTo(850,395);paint.closePath();paint.fillStyle=['#37396799','#282950','#131d3c'][i];paint.fill();
    }
    if(id==='bridge' || id==='hankou'){
      for(let i=0;i<90;i++){
        const x=random()*840,w=8+random()*23,h=13+random()*(id==='hankou'?115:77);
        rect(x,395-h,w,h,i%3===0?'#161d40':'#202348');
        if(i%4===0)rect(x+4,388-h,w-7,7,'#192342');
        if(i%6===0)rect(x+1,396-h,1,h-1,'#7884c1');
        for(let j=4;j<h-6;j+=6)for(let k=2;k<w-2;k+=5)if(random()<.38)
          rect(x+k,395-h+j,2,2,random()>.5?'#ffbe90':'#7cb4e6');
      }
    }
    if(id==='bridge')bridge();
    if(id==='hankou') {
      for(let x=0;x<840;x+=36){
        rect(x,358,38,37,'#251b36');rect(x,357,38,2,'#eba363');
        for(let k=4;k<36;k+=8){rect(x+k,364,4,8,'#ffa770');rect(x+k,380,4,7,'#ffc588');}
      }
      rect(494,305,34,90,'#462039');rect(491,304,40,4,'#ffbf6e');rect(501,288,20,16,'#151634');
      dot(511,323,10,'#ffd488');line(511,323,511,316,'#302236',2);line(511,323,516,325,'#302236',2);
    }
    if(id==='sakura'||id==='aurora') {
      tower(id==='sakura'?343:615,391,id==='sakura'?5:3);
      for(let i=0;i<135;i++) {
        const x=random()*840, y=393-random()*16;
        dot(x,y,random()*14+6,id==='sakura'?['#b24c7d','#f28fa6','#793467'][i%3]:'#183047');
      }
    }
    rect(0,392,840,3,'#0f142c');
    for(let i=0;i<80;i++){const x=random()*840;dot(x,390,random()*2,'#ffcf78');glow(x,390,7,'#ff9f6f77');}
  }

  function begin(id,time) {
    if (name!==id) landscape(id);
    scene.drawImage(base,0,0,840,500);
    if(id==='aurora'){
      for(let i=0;i<840;i+=3){
        const y=75+Math.sin(i*.014+time)*42+Math.sin(i*.025)*18;
        const g=scene.createLinearGradient(i,y,i,y+125);
        g.addColorStop(0,'#70ffbb00');g.addColorStop(.76,'#77ffcd60');g.addColorStop(1,'#6fe6ff00');
        scene.fillStyle=g;scene.fillRect(i,y,3,125);
      }
    }
    if(id==='bridge'){
      scene.fillStyle='#ffefce';
      for(let i=0;i<16;i++)scene.fillRect((time*40+12*i)%840,341,6,2);
    }
    return scene;
  }
  function finish(t) {
    view.drawImage(sky,0,0,840,500);
    view.fillStyle='#070e27';view.fillRect(0,395,840,105);
    for(let i=0;i<105;i+=2){
      const dx=Math.sin(i*1.74+t*3)*(2+i*.065)+3*Math.cos(i*.71-t*2);
      view.globalAlpha=.78-i*.004;
      view.drawImage(sky,0,(391-i*3.6)*ratio,sky.width,5*ratio,-14+dx,395+i,868,2);
    }
    view.globalAlpha=1;
    for(let j=0;j<68;j++){
      view.fillStyle=j%4?'#8daeed35':'#ffd6866b';
      view.fillRect((j*245)%834+Math.sin(j+t)*5,398+j*39%98,2+(j*7)%16,1);
    }
    const x=(t*8+234)%980-65;
    view.fillStyle='#0e1124';
    view.beginPath();view.moveTo(x-28,422);view.lineTo(x+31,422);
    view.lineTo(x+23,429);view.lineTo(x-20,429);view.fill();
    view.fillRect(x-17,414,29,9);view.fillRect(x-11,407,17,8);
    view.fillStyle='#ffd799';
    for(let i=0;i<6;i++)view.fillRect(x-15+i*5,416,3,3);
    for(let i=0;i<5;i++){view.globalAlpha=.42-i*.075;view.fillRect(x-12+Math.sin(t*4+i)*4,432+i*5,22-i*3,2);}
    view.globalAlpha=1;
  }
  return {begin,finish};
}
