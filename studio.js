(()=>{
const host=document.querySelector("#try-it");
const root=host.attachShadow({mode:"open"});
root.innerHTML=`<link rel="stylesheet" href="studio-panel.css"><div class="studio">
<button id="language">中文</button>
<div class="inner"><div class="intro"><div><small id="kicker"></small><h2 class="headline"></h2></div><p id="lead"></p></div>
<div class="work">
<section id="scene"><div class="stagebar"><span id="badge"></span><button id="reset"></button></div>
<div id="board">
<div id="puzzle" hidden><div id="tray"><div id="left" class="strip"></div><div id="middle"></div><div id="right" class="strip"></div></div></div>
<div id="kit" hidden><div id="tiles"></div></div>
<div id="brand" hidden><canvas width="1400" height="1040" id="render" aria-label="Branded button and box concept"></canvas></div>
</div><div id="hint" role="status"></div></section>
<aside><div id="config"></div><div id="footer"><div id="summary"></div><a class="primary" target="_blank" rel="noopener" id="quote"></a><a class="more" id="more" target="_blank" rel="noopener"></a></div></aside>
</div><div class="note"><span id="disclaimer"></span><span>ZELPETO &nbsp; / &nbsp; PLAY STUDIO</span></div></div>
</div>`;
const wrap=root.querySelector(".studio");
new IntersectionObserver(([entry])=>document.body.classList.toggle("try-active",entry.isIntersecting),{rootMargin:"0px 0px -4% 0px"}).observe(host);
const $=id=>root.getElementById(id),tabs=['puzzle','kit','brand'],images=["assets/puzzle-toys/sliding-blue.webp","assets/puzzle-toys/sliding-pink.webp"];
let zh=false,page,boardColor=0,found=new Set(),moves=0;
const T=(a,b)=>zh?a:b,btn=(id,txt,cl='minor')=>'<button id="'+id+'" class="'+cl+'">'+txt+'</button>',label=txt=>'<div class="label">'+txt+'</div>';
const paw='<svg viewBox="0 0 100 92" aria-hidden="true"><ellipse cx="15" cy="40" rx="11" ry="15" transform="rotate(-30 15 40)"/><ellipse cx="37" cy="20" rx="11" ry="16" transform="rotate(-10 37 20)"/><ellipse cx="63" cy="20" rx="11" ry="16" transform="rotate(10 63 20)"/><ellipse cx="85" cy="40" rx="11" ry="15" transform="rotate(30 85 40)"/><path d="M20 73Q21 62 37 46Q49 34 63 46Q79 62 80 73Q80 90 61 85Q50 81 39 85Q19 90 20 73"/></svg>';
function choices(id,arr,index,cb,cl='choices'){
 const root=$(id);root.className=cl;root.replaceChildren();arr.forEach((v,i)=>{let b=document.createElement('button');b.type='button';let name=Array.isArray(v)?T(v[0],v[1]):v;b.title=name;b.setAttribute('aria-label',name);if(cl==='choices')b.textContent=name;else b.style.setProperty('--tone',v[2]);b.setAttribute('aria-pressed',i===index);b.onclick=()=>{for(let el of root.children)el.setAttribute('aria-pressed',el===b);cb(i)};root.append(b)})
}
function summary(txt,product,msg){
 $('summary').textContent=txt;let u=new URL('https://zelpeto.com/inquiry.html');u.searchParams.set('product',product);u.searchParams.set('detail_configuration',msg);u.searchParams.set('inquiry_type',page==='brand'?'OEM / private-label project':'Wholesale quote');u.hash='contact-form';$('quote').href=u.href
}
const hint=(s,win=false)=>{$('hint').textContent=s;$('hint').classList.toggle('won',win)};
function start(){$('quote').hidden=false;$('quote').style.display='flex';
 page=host.dataset.studio;const i=tabs.indexOf(page);
 wrap.lang=zh?'zh':'en';wrap.className='studio '+page+'mode';$('language').textContent=T('English','中文');

 for(let k of tabs)$(k).hidden=k!==page;
 $('kicker').textContent=T('互动体验','Interactive demo');
 root.querySelector('.headline').textContent=T(['滑开机关，找到零食','拼出你的按钮板','让品牌出现在实物上'][i],['Find the hidden treats','Build a button board','Make it your own'][i]);
 $('lead').textContent=T(['沿凹槽拖开爪印盖，找出七块小骨头。轻点盖子也能打开。','选择按钮颜色和词语，点空位添加。拖动已放好的按钮可以移动或交换位置。','输入品牌名或上传标志，实时预览按钮和零售包装的搭配。图片仅在本机处理。'][i],['Slide the paw covers along their tracks to uncover seven treats. Tap a cover to move it.','Pick a color and a word. Tap an empty space to add a pad, then drag to move or swap.','Type a name or upload artwork to see your button and box together. Images stay on this device.'][i]);
 $('reset').textContent='↺  '+T('重置','Reset');$('quote').textContent=T('带着配置去询价  →','Request a quote  →');$('more').textContent=T('查看官网产品页 ↗','View full collection ↗');$('more').href='https://zelpeto.com/'+['puzzle-toys','pet-buttons','oem'][i]+'.html';
 $('disclaimer').textContent=T('互动示意图 · 结构、尺寸和印刷效果以确认样品为准。询价需在官网另行提交。','Concept preview. Confirm specifications and artwork on a sample. Review your inquiry before sending.');
 [puzzleUI,kitUI,brandUI][i]()
}
$('language').onclick=()=>{zh=!zh;start()};
function puzzleUI(){
 $('config').innerHTML='<h2>'+T('滑盖寻食玩具','Sliding puzzle toy')+'</h2><p>'+T('左右两侧上下滑，中间三排左右滑。','Move the sides vertically and the center covers horizontally.')+'</p><div class="between"><strong id="score"></strong><span id="moves"></span></div><div class="meter" id="meter"></div>'+label(T('底盘颜色','Tray color'))+'<div id="traycolors"></div><div class="sub photo"><img id="real" alt="Sliding puzzle toy"><div><strong>'+T('官网实物图','Catalog photo')+'</strong>'+T('参考原款配色，演示简化了内部滑轨。','The demo uses simplified tracks.')+'</div></div>'+btn('tip',T('提示下一步','Show a hint'),'minor wide');
 choices('traycolors',[['海盐蓝','Blue'],['蜜桃粉','Pink']],boardColor,i=>{boardColor=i;paintTray()});
 function paintTray(){let t=$('tray');t.style.setProperty('--base',boardColor?'#f39eae':'#8cb7e2');t.style.setProperty('--edge',boardColor?'#d17581':'#537daf');$('real').src=images[boardColor];summary(T('滑盖款 · '+(boardColor?'蜜桃粉':'海盐蓝'),'Sliding puzzle · '+(boardColor?'Pink':'Blue')),'Puzzle Toys','Sliding Puzzle Toy / Preferred color: '+(boardColor?'Pink':'Blue'))}
 function score(){
 let n=found.size;$('score').textContent=T('已找到 ','Found ')+n+' / 7';$('badge').textContent=T('寻食挑战','Treat hunt')+'   ·   '+n+'/7';$('moves').textContent=moves+T(' 次移动',' moves');$('meter').innerHTML='<i class="found"></i>'.repeat(n)+'<i></i>'.repeat(7-n);
 hint(n===7?T('全部找到啦！点「再玩一次」重新挑战。','All seven found! Play again for another round.'):T('拖动或轻点爪印盖，还有 '+(7-n)+' 个藏食位。','Slide or tap a paw. '+(7-n)+' treats left.'),n===7);$('tip').textContent=n===7?T('再玩一次','Play again'):T('提示下一步','Show a hint')
 }
 let id=0;for(let [side,num] of [['left',2],['middle',3],['right',2]]){
 $(side).replaceChildren();for(let j=0;j<num;j++){
 let k=id++,vertical=side!=='middle',rev=(k%2===1),track=document.createElement('div');track.className='track'+(rev?' flip':'');track.innerHTML='<div class="well"><div class="treat"></div></div><button>'+paw+'</button>';$(side).append(track);
 let b=track.querySelector('button'),drag=null,ignore=0;
 function move(v){b.style[vertical?'top':'left']=(3+(vertical?39:48)*(rev?1-v:v))+'%'}
 function render(){let open=found.has(k);move(+open);track.classList.toggle('open',open);b.setAttribute('aria-pressed',open);b.setAttribute('aria-label',T('滑盖 ','Cover ')+(k+1))}
 function commit(open){if(open!==found.has(k)){moves++;if(open)found.add(k);else found.delete(k)}render();score()}
 b.onclick=e=>{if(!e.detail||performance.now()>ignore)commit(!found.has(k))};
 b.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;drag={x:e.clientX,y:e.clientY,p:+found.has(k),id:e.pointerId};b.setPointerCapture(e.pointerId);b.classList.add('drag')};
 b.onpointermove=e=>{if(!drag)return;let d=(vertical?e.clientY-drag.y:e.clientX-drag.x)*(rev?-1:1);drag.d=d;drag.val=Math.max(0,Math.min(1,drag.p+d/(vertical?track.offsetHeight*.39:track.offsetWidth*.48)));move(drag.val)};
 b.onpointerup=e=>{if(!drag)return;b.classList.remove('drag');ignore=performance.now()+360;commit(Math.abs(drag.d||0)<5?!drag.p:drag.val>.5);drag=null};
 b.onpointercancel=()=>{drag=null;b.classList.remove('drag');render()};render()
 }}
 $('reset').onclick=()=>{moves=0;found.clear();puzzleUI()};
 $('tip').onclick=()=>{let el=root.querySelector('.track:not(.open) button');if(!el)return $('reset').click();el.focus({preventScroll:true});el.animate([{outline:'4px solid #fff'},{outline:'5px solid #b94613'},{outline:'4px solid #fff'}],{duration:800,iterations:2});hint(el.closest('#middle')?T('试着左右滑动高亮的盖子','Slide the highlighted cover sideways'):T('试着上下滑动高亮的盖子','Slide the highlighted cover up or down'))};paintTray();score()
}
const tones=[['蓝色','Blue','#378de3'],['橙色','Orange','#f58c36'],['紫色','Purple','#9466cd'],['粉色','Pink','#f18aab'],['青色','Teal','#37bcb3'],['黄色','Yellow','#f2bd32']],mats=[tones[0],tones[1],tones[2],tones[3],['绿色','Green','#83be4f'],tones[5],['红色','Red','#ea524c']];
const preset=()=>({6:[0,0,'PLAY'],7:[1,5,'FOOD'],8:[2,2,'WATER'],12:[3,3,'LOVE']});
let cells=preset(),past=[],color=0,mat=0,word='',mode=0;
function kitUI(){
 $('config').innerHTML='<h2>'+T('小号按钮与拼接垫','Small buttons & mats')+'</h2><p>'+T('仅演示适配拼接垫的小号款。','Only small buttons fit these modular mats.')+'</p>'+label(T('按钮颜色 · 可拖到拼接板','Button color · drag onto board'))+'<div id="buttons"></div>'+label(T('拼接垫颜色','Mat color'))+'<div id="matcolors"></div><label for="word" class="label">'+T('提示词（最多 6 个字符）','Cue word (up to 6 characters)')+'</label><input type="text" id="word" maxlength="6" placeholder="PLAY / FOOD / WATER"><div style="height:14px"></div><div id="tools"></div><div class="between">'+btn('undo',T('↶ 撤销','↶ Undo'))+btn('empty',T('清空拼接板','Clear board'),'mini')+'</div>';
 $('word').value=word;$('word').oninput=e=>{word=e.target.value.trim()};let tiles=$('tiles');
 function remember(){past.push(JSON.stringify(cells));if(past.length>60)past.shift()}
 function apply(i){if(mode&&!cells[i])return;remember();if(mode)delete cells[i];else cells[i]=[color,mat,word];paint()}
 function pointer(el,index,palette){
 let drag,ghost,over,ignore=0;
 el.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||(!palette&&(!cells[index]||mode)))return;el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 el.onpointermove=e=>{if(!drag)return;if(!ghost&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7)return;if(!ghost){ghost=document.createElement('div');ghost.className='ghost';ghost.style.setProperty('--tone',tones[palette?index:cells[index][0]][2]);wrap.append(ghost);el.classList.add('picked')}
 ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';over?.classList.remove('over');over=root.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');over?.classList.add('over')};
 function clear(){ghost?.remove();over?.classList.remove('over');el.classList.remove('picked');drag=ghost=over=null}
 el.onpointercancel=clear;el.onpointerup=()=>{if(!drag)return;let j=over?Number(over.dataset.i):-1,active=!!ghost;clear();if(!active)return;ignore=performance.now()+450;if(j<0||(!palette&&j===index))return;
 if(palette){$('buttons').children[index].click();apply(j)}else{remember();let prev=cells[j];cells[j]=cells[index];if(prev)cells[index]=prev;else delete cells[index];paint()}};
 el.addEventListener('click',e=>{if(e.detail&&performance.now()<ignore){e.stopImmediatePropagation();e.preventDefault()}},true)
 }
 function tool(i){mode=i;Array.from($('tools').children).forEach((e,j)=>e.setAttribute('aria-pressed',i===j));paint()}
 choices('tools',[['放置 / 替换','Place / edit'],['移除','Remove']],mode,tool);
 choices('buttons',tones,color,i=>{color=i;tool(0)},'traybuttons');Array.from($('buttons').children).forEach((b,i)=>pointer(b,i,true));
 choices('matcolors',mats,mat,i=>{mat=i;tool(0)},'colors');
 function paint(){
 let list=Object.entries(cells);tiles.replaceChildren();for(let i=0;i<17;i++){
 let row=i<4?0:i<9?1:i<13?2:3,col=i-[0,4,9,13][row],b=document.createElement('button'),c=cells[i];b.className='cell '+(c?'filled':'empty');b.dataset.i=i;
 b.style.left=(50+(col-(row%2?2:1.5))*18.1)+'%';b.style.top=(50+(row-1.5)*25.7)+'%';
 b.setAttribute('aria-label',T('位置 ','Slot ')+(i+1)+(c?' '+tones[c[0]][zh?0:1]+' '+c[2]:T(' 空位',' empty')));
 if(c){b.style.setProperty('--tone',tones[c[0]][2]);b.style.setProperty('--mat',mats[c[1]][2]);b.innerHTML='<span class="cap"><em></em></span>';let em=b.querySelector('em');if(c[2]){em.textContent=c[2];if(/[^\x00-\x7F]/.test(c[2])||c[2].length>5)em.style.fontSize='1.46cqw'}else em.innerHTML=paw}else b.textContent='+';b.onclick=()=>apply(i);pointer(b,i,false);tiles.append(b)}
 $('undo').disabled=!past.length;$('empty').disabled=!list.length;
 $('badge').textContent=T('自由拼接','Free layout')+' · '+list.length+'/17';hint(mode?T('点按已有按钮移除，放错了可以撤销。','Tap a button to remove it. Undo to restore.'):T('点空位添加，点已有按钮替换，拖动可交换。','Tap to place or replace. Drag to move or swap.'));
 let spec=list.map(([i,c])=>'Slot '+(+i+1)+': '+tones[c[0]][1]+' button / '+mats[c[1]][1]+' mat'+(c[2]?' / '+c[2]:'')).join('\n');
 summary(T(list.length+' 个小号按钮 · '+list.length+' 块拼接垫',list.length+' small buttons · '+list.length+' mats'),'Small recording buttons','Interlocking mat kit, '+list.length+' sets. Rows: 1-4, 5-9, 10-13, 14-17.\n'+spec);$('quote').hidden=!list.length;$('quote').style.display=list.length?'flex':'none'
 }
 $('undo').onclick=()=>{if(past.length){cells=JSON.parse(past.pop());paint()}};$('empty').onclick=()=>{remember();cells={};paint()};$('reset').onclick=()=>{remember();cells=preset();color=mat=mode=0;word='';kitUI()};paint()
}



const inks=[['蓝','Blue','#408ddb'],['紫','Lilac','#9979df'],['橙','Orange','#ff7536'],['粉','Pink','#f589a6'],['黄','Yellow','#fabb21']];
const defaults=()=>({name:'Paw Club',ink:1,box:0,size:80});
let design=defaults();
function drawDesign(){
 const {name,ink,box,size,img}=design,c=$('render').getContext('2d'),tone=inks[ink][2],dark='#262532';
 c.setTransform(2,0,0,2,0,0);c.fillStyle='#faf2e7';c.fillRect(0,0,700,520);
 function oval(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function grad(x,y,x1,y1,...stops){let g=c.createLinearGradient(x,y,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
 function print(x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(size/100,size/100);
 if(img){let k=Math.min(w/img.width,h/img.height);c.drawImage(img,-img.width*k/2,-img.height*k/2,img.width*k,img.height*k)}
 else{c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.font='900 '+Math.min(w/3.8,h*.85)+'px Arial';c.fillText(name,0,0,w)}c.restore()
 }
 function button(x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 c.save();c.filter='blur(16px)';oval(12,92,167,92,'#49240c42');c.restore();
 let edge=grad(-170,0,170,0,'#121116','#47474c','#232329','#101019','#414047','#16161b');
 for(let i=75;i>=43;i-=2)oval(0,i,170,102,edge);
 oval(0,42,170,103,'#39383e');oval(0,41,158,97,'#121117');
 for(let i=36;i>=0;i-=2)oval(0,i,151+4*i/36,96,tone);
 oval(0,34,155,97,grad(0,75,0,132,'#0000','#2e14294a'));
 oval(0,0,151,97,tone);
 let sheen=c.createRadialGradient(-43,-44,3,0,0,152);['#ffffff80','#ffffff18','#ffffff00','#32143540'].forEach((s,i)=>sheen.addColorStop(i/3,s));
 oval(0,0,151,97,sheen);
 c.save();c.scale(1,.64);print(0,-4,240,133,ink===4?dark:'#fff');c.restore();c.restore()
 }
 c.save();c.filter='blur(24px)';oval(482,396,163,32,'#52392652');c.restore();
 c.save();c.translate(345,90);c.transform(1,.065,0,1,0,0);
 function poly(points,fill){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
 poly([[0,0],[50,-29],[295,-29],[245,0]],box?tone:'#fff');
 poly([[245,0],[295,-29],[295,284],[245,313]],box?tone:'#e1d7c7');
 poly([[245,0],[295,-29],[295,284],[245,313]],grad(244,0,295,0,'#341a1150','#43211a19'));
 c.fillStyle=box?tone:'#fffef9';c.fillRect(0,0,245,313);
 let textColor=box&&ink!==4?'white':dark;
 print(122,58,205,79,textColor);c.fillStyle=textColor;c.font='bold 12px Arial';c.textAlign='center';c.fillText('P E T   T A L K I N G   B U T T O N',122,111,208);
 c.beginPath();c.moveTo(0,251);c.bezierCurveTo(105,183,164,303,245,225);c.lineTo(245,313);c.lineTo(0,313);c.fillStyle=box?'#fffef9':tone;c.fill();
 button(123,175,.415);c.fillStyle=box?dark:ink===4?dark:'white';c.font='bold 11px Arial';c.fillText('RECORD   /   PRESS   /   PLAY',139,284);
 c.restore();button(210,285,1.04)
}
function brandUI(){
 const d=design;
 $('config').innerHTML='<h2>'+T('定制录音按钮','Custom talking button')+'</h2>'+label(T('品牌名或 Logo','Brand name or logo'))+'<div class="row"><input type="text" maxlength="24" aria-label="Brand" id="name">'+btn('choose',T('上传标志','Upload logo'),'minor upload')+'<input hidden type="file" id="upload" accept="image/png,image/jpeg,image/webp"></div><div class="fileinfo" id="info" role="status"></div>'+label(T('按钮颜色','Button color'))+'<div id="inks"></div>'+label(T('包装底色','Box finish'))+'<div id="boxes"></div><label class="between" for="size">Logo <output id="percent"></output></label><input style="width:100%;accent-color:#ea652e" type="range" min="30" max="100" id="size">'+btn('download',T('下载效果图 ↓','Save mockup ↓'),'minor wide');
 $('name').value=d.name;$('size').value=d.size;
 function refresh(){
 drawDesign();$('percent').textContent=d.size+'%';$('badge').textContent='OEM  /  '+inks[d.ink][1];
 hint(T('按钮和包装同步预览 · 仅供打样参考','Button & box concept · Final sample may vary'));
 $('name').disabled=!!d.img;$('choose').textContent=d.img?T('移除标志','Remove'):T('上传标志','Upload logo');
 $('info').textContent=d.img?d.file+T(' · 询价时请另附原图',' · Send artwork separately'):'PNG / JPG / WebP · ≤ 5 MB';
 let box=d.box?T('同色包装','Matching box'):T('米白包装','Ivory box');
 summary(T(inks[d.ink][0]+'色按钮',inks[d.ink][1]+' button')+' · '+box,'Small recording buttons','OEM button: '+inks[d.ink][1]+', '+(d.box?'matching':'ivory')+' box. Logo scale '+d.size+'%. '+(d.img?'Artwork supplied separately':'Text: '+d.name))
 }
 choices('inks',inks,d.ink,i=>{d.ink=i;refresh()},'colors');
 choices('boxes',[['米白','Ivory'],['随按钮配色','Matching']],d.box,i=>{d.box=i;refresh()});
 $('name').oninput=e=>{d.name=e.target.value;refresh()};$('size').oninput=e=>{d.size=+e.target.value;refresh()};
 $('choose').onclick=()=>{if(d.img){delete d.img;refresh()}else $('upload').click()};
 $('upload').onchange=async e=>{
 let input=e.target,f=input.files[0];if(!f)return;input.value='';let src;
 try{
 if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>5242880)throw Error();
 let im=new Image();im.src=src=URL.createObjectURL(f);await im.decode();if(im.width*im.height>16000000)throw Error();
 if(!input.isConnected)return;d.img=im;d.file=f.name;refresh()
 }catch{if(input.isConnected)$('info').textContent=T('请选择有效的 PNG、JPG 或 WebP，限 5 MB 和 1600 万像素。','Use a valid PNG, JPG or WebP up to 5 MB and 16 MP.')}
 finally{if(src)URL.revokeObjectURL(src)}
 };
 $('download').onclick=()=>{$('render').toBlob(blob=>{let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ZELPETO-OEM.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})};
 $('reset').onclick=()=>{design=defaults();brandUI()};refresh()
}
start();

})();
