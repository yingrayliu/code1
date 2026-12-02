
'use strict';
const $ = id => document.getElementById(id);
const main = $('main'), panel = $('panel');
const dataKey = 'chunguang-seventh-row-v1';
const art = ['booth','seats','edit','phone'];
const chapters = ['試片','找座位','兩個版本','最後一場'];
const venues = ['放映室','觀眾席','剪接桌','戲院大廳'];
const locations = ['PROJECTION BOOTH','AUDITORIUM','EDITING ROOM','CINEMA FOYER'];
const openSteps = [0,4,7,10];
const iconPaths={
 reel:'<circle cx="10.8" cy="10.8" r="8.1"/><circle cx="10.8" cy="6.3" r="1.55"/><circle cx="15" cy="10.1" r="1.55"/><circle cx="12" cy="15.2" r="1.55"/><circle cx="7" cy="13.1" r="1.55"/><circle cx="6.9" cy="8.6" r="1.25"/><path d="M12 19h5c2.5 0 3.6 1 4 2"/>',
 speaker:'<path d="M11 4 6 8H3v8h3l5 4zM15 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',mute:'<path d="M11 4 6 8H3v8h3l5 4zM16 9l5 6m0-6-5 6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.7 9.4a2.5 2.5 0 1 1 4.2 1.8c-1.4.9-2 1.5-2 3m.1 2.6h.02"/>',ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 7.5v2m0 2v2m0 2v1"/>',play:'<path d="m8 5 10 7-10 7z" fill="currentColor" stroke="none"/>',film:'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 4v16m10-16v16M3 8h4m-4 4h4m-4 4h4m10-8h4m-4 4h4m-4 4h4"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',book:'<path d="M4 5h12a3 3 0 0 1 3 3v12H6a3 3 0 0 1-3-3V6c0-.6.4-1 1-1zm0 12h15M7 5v12"/>',bulb:'<path d="M9 18h6m-5 3h4M8 13a6 6 0 1 1 8 0c-1 .7-1.4 1.8-1.4 3h-5.2c0-1.2-.4-2.3-1.4-3z"/>',branch:'<path d="M6 20v-3c0-4 12-5 12-10V3M6 4v8"/><circle cx="6" cy="3" r="1"/><circle cx="18" cy="3" r="1"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',headphone:'<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',check:'<path d="m4 12 5 5L20 6"/>'};
function icon(name,size=19){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||''}</svg>`}
document.querySelector('.mark').innerHTML=icon('reel',38);
$('help').innerHTML=icon('help');
const initial=()=>({started:false,step:0,far:0,frame:15,start:null,stop:null,shift:0,obs:[],seat:'',flipped:false,sources:[],order:[],dial:'',talk:[],cut:'',ticketBits:[],finding:'',permit:[],cleared:false,seen:[],sound:false,hints:{},remaining:90});
let state=initial(), storageOK=true;
try{const prev=JSON.parse(localStorage.getItem(dataKey));if(prev&&Number.isInteger(prev.step)&&prev.step>=0&&prev.step<=14)state={...initial(),...prev}}catch{}
function save(){try{localStorage.setItem(dataKey,JSON.stringify(state));storageOK=true}catch{storageOK=false}}
let home=true, feedback='', detail='', timer=0, focusReturn=null;
function ch(s){return s<4?0:s<7?1:s<10?2:3}
function btn(label,action,cls='primary',disabled=false){return `<button type="button" class="${cls}" data-act="${action}" ${disabled?'disabled':''}>${label}</button>`}
function msg(t){feedback=t;const n=$('feedback');if(n)n.textContent=t;else $('announce').textContent=t}
function modal(title,body,k='春光戲院'){focusReturn=document.activeElement;$('panel-body').innerHTML=`<div class="eyebrow">${k}</div><h2 id="modal-title">${title}</h2>${body}`;if(!panel.open)panel.showModal();panel.querySelector('.close').focus()}
function closeModal(){if(panel.open)panel.close()}
panel.addEventListener('close',()=>{if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true})});
panel.addEventListener('click',e=>{if(e.target===panel||e.target.closest('[data-close]'))closeModal()});
const notes=[
 [1,'原片試映','阿秀看著鏡頭說：「等一下，我還沒說可以。」鐵盒裡還有一份首映拷貝和一卷放映室錄音。'],
 [2,'九十秒的黑畫面','首映版在 07:12 進入黑畫面，到 08:42 恢復。膠片上的環境音一直在。'],
 [3,'兩條錄音','雨棚的三次撞擊同時出現在兩卷帶子裡。把場記帶向右移三秒，才聽清外婆問：「第七排呢？」'],
 [6,'第七排四號','圓燈在第六排，破椅背在第七排五號。破椅左邊的四號座，是那晚留給阿秀的位置。'],
 [7,'保留卡背面','「春姨，明晚開場後再看一眼。我坐老位子。要是沒坐，你就照咱們說的。」署名是秀。'],
 [9,'試映帶的約定','阿秀同意留下採訪，由她在首映當晚決定是否公開。舊訪談、首映拷貝、試映帶各有不同用途。'],
 [10,'門口的票根','票根的收件時戳、完整入場聯和親筆留言，一起說明阿秀當晚的選擇。'],
 [12,'今日的授權','阿秀同意公開今天留的新話，也同意完全匿名。二十四年前的訪談只准典藏。']
];
function notebook(){const unlocked=notes.filter(n=>n[0]<=state.far);modal('修復手記',unlocked.length?`<ul class="evidence-list">${unlocked.map(n=>`<li><b>${n[1]}</b><br>${n[2]}</li>`).join('')}</ul>`:'<p>找到新的物證後，線索會記在這裡。</p>','EVIDENCE LOG')}
function help(){modal('遊戲說明',`<p>點選物件調查戲院。拖曳滑桿可以移動膠片和錄音，兩旁的按鈕可逐格微調。鍵盤可用 Tab 選取控制項、Enter 操作，方向鍵調整滑桿。</p><p>所有聲音線索都有字幕或波形。右上角可開關環境音。卡關時，先翻「手記」，再看這一步的分層提示。</p><p>進度會存在目前裝置的瀏覽器。點左上角「春光戲院」可回片頭。</p>${state.started?btn('重新開始故事','confirm-reset','quiet'):''}`,'PLAYER GUIDE')}
$('help').onclick=help;$('home').onclick=()=>{home=true;render(true)};
let ctx,master,room;
function startAudio(){
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
 if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),arr=noise.getChannelData(0);let last=0;for(let i=0;i<arr.length;i++){last=(last+Math.random()*.12-.06)*.97;arr[i]=last}
 const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=850;src.connect(filter);filter.connect(master);src.start();
 room=ctx.createOscillator();const rg=ctx.createGain();rg.gain.value=.017;room.frequency.value=54;room.connect(rg);rg.connect(master);room.start()}
 ctx.resume().catch(()=>{});master.gain.setTargetAtTime(state.sound ? .38 : 0,ctx.currentTime,.2);return true
 }catch{return false}}
function tone(f=380,d=.1,delay=0){if(!state.sound||!ctx||ctx.state!=='running')return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.13,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
function soundUI(){const s=$('sound');s.innerHTML=icon(state.sound?'speaker':'mute')+`<span class="soundword">聲音${state.sound?'開':'關'}</span>`;s.setAttribute('aria-pressed',String(state.sound));s.setAttribute('aria-label',state.sound?'關閉聲音':'開啟聲音')}
$('sound').onclick=()=>{state.sound=!state.sound;if(!startAudio())state.sound=false;save();soundUI();tone(520,.13)};
function landing(){const active=state.started?ch(state.step):0;const done=state.step===14;return `<section class="hero" style="--bg:url('art/cover.webp')"><i class="frame tl"></i><i class="frame br"></i><div class="timecode"><i></i>35 MM &nbsp; / &nbsp; 24 FPS</div><div class="hero-content"><div class="category">互動式懸疑電影</div><h1>第七排空位</h1><div class="english" lang="en">The Empty Seat in Row Seven</div><p class="synopsis">二十四年前，一場首映消失了九十秒。<br>今晚，在戲院熄燈以前，找回外婆留下的答案。</p><div class="actions"><button class="ticket" data-act="play"><span class="tmain">${icon('ticket',21)}${state.started?(done?'查看片尾':'繼續調查'):'進入戲院'}</span><span class="stub">${icon('play',17)}</span></button>${state.started?btn('修復手記','notes','quiet'):''}</div><div class="hero-meta"><span>${icon('film')}四章故事</span><span>${icon('branch')}雙重結局</span><span>${icon('headphone')}支援靜音遊玩</span></div></div></section>
 <section class="reels"><div class="reel-head"><h2>${icon('film',22)}章節放映表</h2><span class="section-code">REEL INDEX &nbsp; / &nbsp; 04</span></div><div class="reel-list">${chapters.map((c,i)=>`<button class="reel ${i===active?'active':''}" ${i===active?'data-act="play"':i<active?`data-act="chapter-log-${i}"`:'disabled'} aria-label="${c}，${i<active?'查看調查紀錄':i===active?'進入章節':'尚未解鎖'}"><span class="reel-image" style="--img:url('art/${art[i]}.webp')">${i>active?icon('lock'):i<active?icon('check'):''}</span><span class="reel-body"><span class="reel-code">REEL 0${i+1}</span><span class="reel-title">${c}</span></span></button>`).join('')}</div><div class="site-foot"><span>春光戲院 · 最後一場</span><span>35MM FILM ARCHIVE</span></div></section>`}
const scene=[
 ['最後一晚','我八歲時坐在第七排，聽見後面有人罵外婆收了錢。她一輩子沒解釋。二十四年後，我拿著她的鑰匙回來，準備放春光戲院的最後一場電影。'],
 ['一段黑畫面','外婆的鉛筆字還在盒蓋上：「鐵窗、黑片、下班鈴。」我得先找出首映版究竟少了哪一段。'],
 ['雨棚下的聲音','機房的錄音比膠片提早收到了雨聲。把同一場雨放回同一個時刻，也許能聽懂黑暗裡那句話。'],
 ['她在等誰','雨點退下去，外婆的聲音從機器的嗡鳴裡浮出來。她在銀幕熄滅以前，已經決定了要怎麼放。'],
 ['照片裡的座位','我推開厚門。散場二十四年的觀眾席裡，有一張照片還夾在驗票員的手冊。照片背後貼著三張鉛筆描圖。'],
 ['找出那個空位','我站在散場後的走道，面向銀幕。照片裡的人都曾經在這裡。只有一張椅子的坐墊，沒有被人壓下去。'],
 ['留座的人','椅底黏著一個紙袋。外婆以前會把遺失的票根放在這裡。這次，裡面有一張對折的保留卡。'],
 ['膠片分了兩盒','外婆把剪接桌借給過工廠裡的女工。有人在桌腳刻了一朵小花。三份東西散在燈箱上，各自留下了不同的晚上。'],
 ['被打散的約定','試映的聲音曾被剪成四段。外婆沒寫順序，只在每段的接頭留了幾個字。'],
 ['她到過門口','試映帶的盒底有張票根。開場十九點，背面蓋著售票亭十八點五十七分的時戳。撕票聯還連著。'],
 ['打給現在的她','大廳的電話換過，舊號碼簿還在。牆上有一張今年的公益放映海報，落款畫著同一朵小花。'],
 ['電話那一頭','電話接起來之前，我想好了很多問句。她說「喂」的時候，我突然只記得自己八歲那年的座位。'],
 ['今晚怎麼放','外婆等過一次阿秀的回答。這次，輪到我等。我把原訪談收進典藏袋，只把她今天允許的東西放上剪接桌。'],
 ['銀幕暗下來','放映機開始轉動。我走下樓，找到第七排四號，坐在外婆等過的那個位置。'],
 ['散場以後','戲院的燈一盞一盞亮起。這一次，我留到了最後。']
];
function wrap(i,content){const c=ch(i);return `<div class="game"><div class="game-head"><span class="meta">REEL 0${c+1} / 04 &nbsp;·&nbsp; ${chapters[c]}</span><div class="aux">${btn(icon('book',16)+' 手記','notes','quiet')}${btn(icon('bulb',16)+' 提示','hint','quiet')}</div></div><div class="game-layout"><section class="bgscene" style="--bg:url('art/${i===13||i===14?'cover':art[c]}.webp')"><div class="scene-text"><div class="eyebrow">春光戲院 &nbsp; / &nbsp; ${venues[c]}</div><h1>${scene[i][0]}</h1><p>${scene[i][1]}</p><div class="line"></div><div class="loc">${locations[c]}</div></div></section><section class="instrument" aria-label="調查桌"><div class="eyebrow">${toolsEN[i]}</div>${content}<div id="feedback" class="notice" role="status">${feedback}</div></section></div><div class="game-foot"><span>${storageOK?'進度已儲存在此瀏覽器':'瀏覽器未允許儲存，請保持頁面開啟'}</span><div class="progress" aria-label="第 ${c+1} 卷">${chapters.map((_,j)=>`<i class="${j<=c?'on':''}"></i>`).join('')}</div></div></div>`}
const toolsEN=['ARCHIVE BOX','FILM INSPECTION','AUDIO SYNCHRONIZER','BOOTH TRANSCRIPT','CONTACT PRINT','SEATING PLAN','RESERVED SEAT','LIGHT TABLE','TAPE SPLICER','ADMISSION TICKET','SWITCHBOARD','TELEPHONE TRANSCRIPT','FINAL CUT','NOW SHOWING','END CREDITS'];
const heading=(t,p='')=>`<h2>${t}</h2>${p?`<p class="instructions">${p}</p>`:''}`;
const quote=(label,words)=>`<div class="quote"><span class="record">${label}</span>${words}</div>`;
const act=(s,a='next')=>`<div class="actions">${btn(s,a)}</div>`;
const paper=(tag,words)=>`<div class="paper"><span class="record">${tag}</span>${words}</div>`;
const clock=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
function frameLabel(n){return n<42?'阿秀的手停在鐵窗上':n<132?'黑畫面 · 雨聲持續':'工人從廠門走出 · 下班鈴'}
function film(){return heading('標記黑畫面的起訖','拖動膠片找出畫面變黑的第一秒，以及畫面恢復的第一秒。用 −、＋ 可逐秒微調。')+`<div id="monitor" class="monitor"><span id="caption"></span></div><div class="controls">${btn('−','frame-less','minor')}<input id="frame" class="slider" aria-label="膠片時間" type="range" min="0" max="170" value="${state.frame}">${btn('＋','frame-more','minor')}</div><div class="spread micro"><span>06:30</span><b id="time"></b><span>09:20</span></div><div class="actions">${btn('標記入點','mark-in','quiet')}${btn('標記出點','mark-out','quiet')}</div><div class="terminal">入點　<span id="inmark">${state.start===null?'--:--':clock(390+state.start)}</span>　出點　<span id="outmark">${state.stop===null?'--:--':clock(390+state.stop)}</span></div>${act('檢查片段','check-film')}`}
function updateFrame(){const n=state.frame;const m=$('monitor');if(!m)return;$('frame').value=n;$('time').textContent=clock(390+n);$('caption').textContent=frameLabel(n);$('frame').setAttribute('aria-valuetext',clock(390+n)+'，'+frameLabel(n));m.style.backgroundImage=n>=42&&n<132?'none':`linear-gradient(#19211755,#19211788),url('art/${n<42?'worker':'gate'}.webp')`;m.style.filter=n>=42&&n<132?'':'grayscale(.95) sepia(.32)'}
function previewRain(){for(const t of [3,7,12])tone(550,.085,.12+(t+3)*.12);for(const t of [0,4,9])tone(260,.13,.12+(t+state.shift+3)*.12)}
function sync(){return heading('對齊雨棚上的三聲撞擊','上軌是首映版，下軌是機房場記。移動下軌，讓三個突起落在相同的位置。')+`<div class="meter"><div class="micro">A · 首映版 ／ B · 場記帶</div><canvas id="waves" width="700" height="145" aria-label="首映版撞擊位於第 3、7、12 秒。"></canvas><div class="micro" id="hits"></div></div><div class="controls">${btn('−','shift-less','minor')}<input id="shift" class="slider" aria-label="場記帶偏移秒數" type="range" min="-3" max="6" value="${state.shift}">${btn('＋','shift-more','minor')}</div><div class="spread micro"><span>向左移</span><b id="shift-label"></b><span>向右移</span></div><div class="actions">${btn('監聽兩軌','listen','quiet')}${btn('鎖定同步點','check-sync')}</div>`}
function drawWaves(){const canvas=$('waves');if(!canvas)return;const g=canvas.getContext('2d');g.clearRect(0,0,700,145);const x=t=>21+(t+3)*32;g.strokeStyle='#304536';g.lineWidth=1;for(let t=-3;t<=17;t++){g.beginPath();g.moveTo(x(t),0);g.lineTo(x(t),145);g.stroke()}for(const [k,peaks] of [[0,[3,7,12]],[1,[0,4,9].map(t=>t+state.shift)]]){let base=34+k*69;g.fillStyle=k?'#eb9c80':'#b2c9aa';for(let j=0;j<700;j+=3){const t=(j-21)/32-3;const amp=2+1.8*Math.abs(Math.sin(j*.22))+peaks.reduce((v,p)=>v+Math.exp(-Math.pow((t-p)*3.1,2))*25,0)*(.65+.35*Math.abs(Math.sin(j*.9)));g.fillRect(j,base-amp,2,amp*2)}}$('hits').textContent=`A　3、7、12 秒　／　B　${[0,4,9].map(t=>t+state.shift).join('、')} 秒`;$('shift-label').textContent=(state.shift>=0?'+':'')+state.shift+' 秒';$('shift').value=state.shift}
const photoNotes=[['走道圓燈','圓燈的燈罩缺了一角。描圖旁寫著：「第六排的小月亮。」照片裡，空位在圓燈後面一排。'],['破椅背','空位右邊緊鄰一張破椅。修繕簿寫：「第七排五號，椅背斜裂，散場後再補。」'],['拍攝方向','門上的「出口」字樣讀得通。攝影師從最後一排朝銀幕拍，照片左邊也是面向銀幕時的左邊。']];
function photo(){return heading('檢查驗票員留下的照片','點照片上的圈記查看細節，翻到背面確認攝影師站在哪裡。')+`<div class="photo-print"><div class="photo-pins"><button class="pin pin-lamp" data-act="obs-0" aria-label="檢查走道圓燈">${state.obs.includes(0)?'✓':'＋'}</button><button class="pin pin-chair" data-act="obs-1" aria-label="檢查破椅的標記">${state.obs.includes(1)?'✓':'＋'}</button></div><div class="photo-foot"><span>首映夜 · 驗票員的相簿</span>${btn(state.obs.includes(2)?'✓ 拍攝方向':'翻看背面','obs-2','photo-back')}</div></div>${detail?quote('描圖與修繕註記',detail):''}${act('對照現場座位','to-seats')}`}
function seats(){return heading('找到留給她的位置','面向銀幕，由左到右編號。選一張椅子，翻看它的坐墊。')+`<div class="seats"><div class="screenline">銀　幕</div>${[6,7,8].map(r=>`<div class="seatrow"><span>${r}排</span>${[1,2,3,4,5,6].map(n=>`<button class="seat ${r===7&&n===5?'rip':''} ${state.seat===r+'-'+n?'sel':''}" data-act="seat-${r}-${n}" aria-label="第${r}排${n}號" aria-pressed="${state.seat===r+'-'+n}">${n}</button>`).join('')}</div>`).join('')}</div><div class="actions">${btn('重看描圖','photo-again','quiet')}${btn('翻看坐墊','check-seat')}</div>`}
const rolls=[['甲・鐵窗旁的女人','日光。阿秀面向鏡頭，衣袖上有白色粉筆灰。「等一下，我還沒說可以。」'],['乙・雨夜的戲院','首映夜放映拷貝。鐵窗和下班鈴之間，接入九十秒黑片。片尾有放映章。'],['丙・紙杯碰桌沿','首映前一天，還沒進觀眾。兩個人在談明晚要播哪一個版本。紙杯倒下時，兩人同時笑了。']];
function sources(){return heading('找到約定發生的那一卷','翻查三份材料，再選出可以還原「放映前約定」的那一份。')+rolls.map((v,i)=>btn((state.sources.includes(i)?'✓ ':'')+v[0],'roll-'+i,'artifact')).join('')+(detail?quote('檢視紀錄',detail):'')+`<div class="actions">${[0,1,2].map((_,i)=>btn(`採用${'甲乙丙'[i]}卷`,'pick-roll-'+i,'quiet')).join('')}</div>`}
const clips={cup:['紙杯','外婆：「杯子先放桌上。妳想讓大家聽那些話嗎？」'],word:['答覆','阿秀：「想。可是我明晚可能會改主意。」'],sign:['暗號','外婆：「那妳給我個暗號，我看見才換片。」'],seat:['座位','阿秀：「看第七排。我坐著，才放有我聲音的那卷。空著，就讓它黑。」']};
const order=['cup','word','sign','seat'];
function splicer(){return heading('把四段試映帶接回去','讀每一段，按對話先後點選。點已排入的片段可移除，再重新接帶。')+`<div class="deck">${['sign','cup','seat','word'].map(k=>btn(`<b>${clips[k][0]}</b><span class="fragment">${clips[k][1]}</span>`,'clip-'+k,'choice',state.order.includes(k))).join('')}</div><div class="sequence">${state.order.length?state.order.map((k,i)=>btn(`${i+1} · ${clips[k][0]} ×`,'remove-'+k,'slot')).join(''):'<span class="slot">接片槽空白</span>'}</div>${act('播放接好的錄音','check-order')}`}
const talks=[['妳那天去了哪裡？','「售票亭。妳外婆給我的票太大張了，我夾在零錢包裡，邊都折了。我看見工友帶小孩來，突然明白，一旦放了，我女兒走去哪裡都會被問起。我把票塞回亭子底下，走回家。」'],['妳為什麼一直留著原片？','「有一天我女兒要是想聽，我想親口陪她看。春姨跟我說，留著和拿出去放，是兩件我可以分開決定的事。她沒跟我討過一句解釋。」'],['今晚，妳希望怎麼放？','「舊的先收著。如果需要，我今天可以重新說一句。要是想讓大家安靜坐一會兒，也好。兩種我都願意，別拿二十四年前的我替今天的我說話。」']];
function call(){return heading('撥合作社分機','海報留著剪線組的總機速撥。今天是星期四，阿秀輪晚班。')+paper('合作社電話簿 ／ 速撥三碼','週二晚 · 剪線組　<b>271</b><br>週四早 · 剪線組　<b>172</b><br>週四晚 · 剪線組　<b>217</b>')+`<div class="display" aria-live="polite">${state.dial.padEnd(3,'·')}</div><div class="phone">${['1','2','3','4','5','6','7','8','9','退格','0','清除'].map(x=>btn(x,'dial-'+x,'key')).join('')}</div>${act('撥出電話','call')}`}
function conversation(){return heading('把時間還給阿秀','從你最想問的事情開始。聽完她對今晚放映的想法，再回剪接桌。')+talks.map((v,i)=>btn((state.talk.includes(i)?'✓ ':'')+v[0],'talk-'+i,'choice')).join('')+(detail?quote('阿秀 ／ 電話逐字稿',detail):'')+act('結束通話','hang')}
const endings={voice:['她自己的聲音','黑畫面結束後，音箱傳出今天剛錄好的聲音：「那天我有走到門口。是我自己沒有進去。」觀眾認出了她。這一次，是她自己挑了被聽見的時候。','散場後，阿秀傳來訊息：「剛剛我女兒坐在我旁邊，我們一起聽完了。」我把日期寫在新片盒上。裡面裝的是今天。'],quiet:['留白的名字','開始前，我向台下說：「我以前以為她剪走了一個人的聲音。今天我才知道，是我一直沒聽見她在等。」我沒有說那個人的名字。銀幕亮起時，沒有人催。','散場後，我在保留卡背面加了一行小字：「今晚有人坐了。」我把卡放回第七排四號的椅底，關上最後一盞燈。']};
const ticketClues=[
 ['票面的時間','售票亭的方印是 18:57。印框缺了一角，和當晚交班簿上的章一模一樣。戲院十九點開場。'],
 ['兩聯的齒孔','入場要撕下右邊的小聯。這張的齒孔完整，兩聯上的流水號也相同。'],
 ['背面的鉛筆字','「春姨，我走到這裡了。妳幫我留的位子，就讓它空著吧。那卷先別丟，等我女兒長大。」最後一筆拖成了小花。']
];
function ticketEvidence(){return heading('她為什麼沒有坐下？','翻查票上的三處痕跡，再選出能寫進修復手記的推論。')+paper('春光戲院 ／ 首映招待券','<strong>第七排　四號</strong>　｜　入場聯<br>甲字 0147　 ·　首場 19:00')+`<div class="tabset">${ticketClues.map((t,i)=>btn((state.ticketBits.includes(i)?'✓ ':'')+t[0],'ticket-bit-'+i,'quiet')).join('')}</div>`+(detail?quote('物證檢視',detail):'')+`<div class="mt">${['她進了場，只是後來換了座位。','她到過售票亭，親自決定不入場。','她想進場，卻被戲院擋在外面。'].map((t,i)=>btn(t,'finding-'+i,'choice '+(state.finding===String(i)?'sel':''))).join('')}</div>`+act('寫下結論，去找阿秀','conclude')}
const permits=['原訪談可在大銀幕公開','今天錄下的新話可以播放','可在匿名的情況下放映','可公開女兒的名字和照片'];
function permission(){return heading('填寫放映授權單','先勾選阿秀親自同意的兩個項目，再簽收片盒。')+quote('電話筆記','「舊的先收著。如果需要，我今天可以重新說一句。要是想讓大家安靜坐一會兒，也好。」')+permits.map((t,i)=>btn((state.permit.includes(i)?'☑　':'☐　')+t,'permit-'+i,'choice '+(state.permit.includes(i)?'sel':''))).join('')+act('核對授權，打開剪接桌','check-permit')}
function cut(){return heading('決定最後一場的片尾','原訪談已封存。你可以播放阿秀今天的新錄音，或由你上台致詞，保留她的名字。')+`<div class="terminal">放映順序　首映拷貝 ／ 九十秒黑片 ／ 片尾</div>`+btn('<b>接上今天的錄音</b><small>讓觀眾聽見她親口說的那句話。</small>','cut-voice','choice '+(state.cut==='voice'?'sel':''))+btn('<b>匿名放映，由我致詞</b><small>把舊訪談和她的名字都留在典藏袋。</small>','cut-quiet','choice '+(state.cut==='quiet'?'sel':''))+act('裝片，開始放映','project')}
function content(i){switch(i){
case 0:return heading('打開外婆的鐵盒','工廠關門那年，工人拍了一部關於欠薪的紀錄片。首映時，阿秀正要開口，銀幕黑了九十秒。今晚我本來打算，把那段證詞補回去。')+paper('春光戲院 ／ 最後放映交接','「燈泡在第二格。雨大時，記得聽屋頂。<br>還有，那捲片子要自己看完。」<br>—— 外婆')+quote('原片試映 · 第一格字幕','阿秀望著鏡頭：「等一下，我還沒說可以。」')+act('穿入首映拷貝');
case 1:return film();case 2:return sync();
case 3:return heading('從黑片底下聽見')+quote('19:07:12 ／ 機房場記','外婆：「第七排呢？」<br>驗票員：「人還沒坐。」<br>外婆：「好。就放這卷。」')+`<p class="prose">她的手沒碰過停機鈕。她低頭看向觀眾席，那個小小的窗口，正好對著我記憶裡的第七排。</p>`+btn('翻閱重映節目單','program','text-button')+act('推門進入觀眾席');
case 4:return photo();case 5:return seats();
case 6:return heading('一張保留卡','紙卡兩面都有字。把它翻過來。')+paper(state.flipped?'保留卡 ／ 背面':'春光戲院 ／ 手寫保留卡',state.flipped?'「春姨，明晚開場後再看一眼。我坐老位子。要是沒坐，你就照咱們說的。」<br>—— 秀':'<strong>第七排　四號</strong><br>首映日，開場後仍請保留。')+`<div class="actions">${btn('翻面','flip','quiet')}${btn('帶著卡去剪接桌','to-edit','primary',!state.flipped)}</div>`;
case 7:return sources();case 8:return splicer();
case 9:return ticketEvidence();
case 10:return call();case 11:return conversation();case 12:return state.cleared?cut():permission();
case 13:return heading('留在第七排','你可以陪她坐完九十秒，也可以直接看放映後的故事。')+`<div class="projection"><span class="clock" id="count">${clock(state.remaining)}</span><p id="project-caption"></p></div>${act('看放映後的故事','finish')}`;
case 14:{const e=endings[state.cut]||endings.quiet;return heading(e[0])+quote('片尾 ／ '+(state.cut==='voice'?'新錄音':'匿名放映'),e[1])+`<p class="prose">${e[2]}</p><div class="ending-title">全劇終</div><div class="read">已看過 ${state.seen.length} / 2 個結局</div><div class="actions">${btn('回剪接桌選另一個片尾','alternate')}${btn('回戲院首頁','home','quiet')}</div>`}
}}
const hints=[
 ['打開鐵盒後，把首映拷貝穿過放映機。'],['慢慢移動膠片。入點是第一次看見黑畫面的秒數，出點是重新看見工廠的第一秒。','在 07:12 標記入點，在 08:42 標記出點。用 − 和 ＋ 精準微調。'],['上、下兩軌都是同一次雨聲。看第一個撞擊在兩軌各落在第幾秒。','把 B 軌向右移到 +3 秒，再鎖定同步點。'],['外婆問的是座位。往觀眾席走。'],['依次打開圓燈、破椅背、拍攝方向三張描圖。'],['先用圓燈決定排數，再用破椅背確認號碼。照片是從觀眾後方拍攝。','坐墊位於第七排五號左側。翻看第七排四號。'],['把保留卡翻面，讀完阿秀的落款。'],['兩人一起出聲，而且劇院還沒進觀眾，才可能是討論首映的試映紀錄。','查看丙卷，再採用丙卷。'],['從外婆問要不要公開開始。接著是阿秀擔心改變主意，最後兩人才約定暗號。','依序接入紙杯、答覆、暗號、座位。'],['戳記只能證明她去過。入場聯說明票沒有使用，最後讀她自己的字，才能判斷原因。','檢查三處痕跡後，選「她到過售票亭，親自決定不入場」。'],['找週四晚班的剪線組速撥碼。','輸入 217，再按撥出電話。'],['聽她講那一晚，最後問清楚今天的放映意願。三個問題都可以問。'],['她同意使用今天說的新話，也願意匿名放映。當年的原訪談只准典藏。','授權單只勾第二、第三項。兩個片尾都符合她的意願，選好後再裝片。'],['可以等倒數結束，也能直接按下方按鈕看片尾。'],['回剪接桌後，可以選擇另外一個結局。']
];
function hint(){const i=state.step,idx=state.hints[i]||0,arr=hints[i];state.hints[i]=Math.min(idx+1,arr.length-1);save();modal('這一步的線索',`<p>${arr[idx]}</p>${idx<arr.length-1?btn('再看一點','hint','quiet'):''}`,`HINT ${idx+1} / ${arr.length}`)}
function clearTimer(){clearInterval(timer);timer=0}
function projected(){if(!$('count'))return;$('count').textContent=clock(state.remaining);$('project-caption').textContent=state.remaining>65?'放映機在身後轉著。':state.remaining>35?'右邊有人輕輕收起了傘。':'最後一排的咳嗽也安靜下來。'}
function render(scroll=false){clearTimer();soundUI();main.innerHTML=home?landing():wrap(state.step,content(state.step));if(!home){updateFrame();drawWaves();if(state.step===13){projected();timer=setInterval(()=>{if(document.hidden||panel.open)return;state.remaining=Math.max(0,state.remaining-1);save();projected();if(!state.remaining)finish()},1000)}}if(scroll)window.scrollTo(0,0)}
function go(i){state.step=i;state.far=Math.max(i,state.far);feedback='';detail='';save();render(true);const h=main.querySelector('.instrument h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function finish(){if(!state.seen.includes(state.cut))state.seen.push(state.cut);go(14)}
function unique(list,value){if(!list.includes(value))list.push(value)}
function showDetail(list,index,text){unique(list,index);detail=text;feedback='';save();render()}
function nudge(action){if(action.startsWith('frame-')){state.frame=Math.max(0,Math.min(170,state.frame+(action.endsWith('more')?1:-1)));updateFrame()}else{state.shift=Math.max(-3,Math.min(6,state.shift+(action.endsWith('more')?1:-1)));drawWaves()}save()}
function action(a){
 if(a==='play'){home=false;state.started=true;if(state.sound)startAudio();save();render(true);return}
 if(a==='home'){home=true;render(true);return}
 if(a==='notes'){notebook();return}
 if(a==='hint'){hint();return}
 if(a==='confirm-reset'){modal('重新開始故事？','<p>這個瀏覽器的進度、手記與已看過的結局會清除。</p><div class="actions">'+btn('保留目前進度','dismiss','quiet')+btn('清除並重新開始','reset')+'</div>');return}
 if(a==='dismiss'){closeModal();return}
 if(a==='reset'){const s=state.sound;state=initial();state.sound=s;state.started=true;home=false;closeModal();go(0);return}
 if(a.startsWith('chapter-log-')){const c=Number(a.split('-').pop());const take=notes.filter(n=>ch(Math.max(0,n[0]-1))===c&&n[0]<=state.far);modal(chapters[c],take.map(n=>quote(n[1],n[2])).join(''),`REEL 0${c+1} ／ 調查紀錄`);return}
 tone(290,.045);
 if(a==='next'){go(state.step+1);return}
 if(/^(frame|shift)-(less|more)$/.test(a)){nudge(a);return}
 if(a==='mark-in'||a==='mark-out'){const incoming=a==='mark-in';state[incoming?'start':'stop']=state.frame;$(incoming?'inmark':'outmark').textContent=clock(390+state.frame);save();msg((incoming?'入點':'出點')+'已標記。');return}
 if(a==='check-film'){if(state.start===null||state.stop===null)return msg('先為片段標記一個入點和一個出點。');if(state.start!==42)return msg('入點還差一點。請找從鐵窗變成黑畫面的第一秒。');if(state.stop!==132)return msg('出點還差一點。請找離開黑畫面、重新看見工廠的第一秒。');go(2);return}
 if(a==='listen'){previewRain();msg(`首映版撞擊在 3、7、12 秒。場記帶目前在 ${[0,4,9].map(t=>t+state.shift).join('、')} 秒。`);return}
 if(a==='check-sync'){if(state.shift!==3)return msg('兩軌的尖峰還沒有重合。比較第一下撞擊的時間。');go(3);return}
 if(a.startsWith('obs-')){const i=+a.slice(4);showDetail(state.obs,i,photoNotes[i][1]);return}
 if(a==='to-seats'){if(state.obs.length<3)return msg('還有描圖沒看過。把方位和椅背標記都帶上。');go(5);return}
 if(a==='photo-again'){modal('驗票員的描圖',photoNotes.map(v=>quote(v[0],v[1])).join(''),'CONTACT PRINT');return}
 if(a.startsWith('seat-')){state.seat=a.slice(5);save();feedback='';render();return}
 if(a==='check-seat'){if(state.seat!=='7-4')return msg(state.seat?'椅底只有灰塵。再核對空位與破椅背的左右關係。':'先選一張要檢查的椅子。');go(6);return}
 if(a==='flip'){state.flipped=!state.flipped;save();render();return}
 if(a==='to-edit'){if(state.flipped)go(7);return}
 if(a.startsWith('roll-')){const i=+a.slice(5);showDetail(state.sources,i,rolls[i][1]);return}
 if(a.startsWith('pick-roll-')){const i=+a.slice(10);if(!state.sources.includes(i))return msg('先點開這份材料，聽一聽裡面留下什麼。');if(i!==2)return msg(i===0?'這是工廠的原訪談。要找的是首映前兩人討論放哪一版的錄音。':'這是公開首映的拷貝。約定發生在首映以前。');go(8);return}
 if(a.startsWith('clip-')){unique(state.order,a.slice(5));save();feedback='';render();return}
 if(a.startsWith('remove-')){state.order=state.order.filter(k=>k!==a.slice(7));save();feedback='';render();return}
 if(a==='check-order'){if(state.order.join()!==order.join())return msg(state.order.length<4?'還有片段沒接上。':'這兩句接不順。先問是否願意，再談改主意時要用的暗號。點選下方片段可以移除。');go(9);return}
 if(a==='program'){modal('春光戲院重映節目單',paper('片名 ／ 輪到我們下班','拍攝者：春安成衣廠夜班工人<br>首映年份：二〇〇二年')+'<p>工廠歇業後，十六名女工一起把出勤卡、領薪袋和廠門封條拍成紀錄片。片子拍完兩年後，她們陸續領回積欠的薪水。</p><p>工友秀蘭留在節目單上的話：「別只記得我們討過錢，也記得我們會拍電影。」</p>','PROGRAMME');return}
 if(a.startsWith('ticket-bit-')){const i=+a.slice(11);showDetail(state.ticketBits,i,ticketClues[i][1]);return}
 if(a.startsWith('finding-')){state.finding=a.slice(8);save();feedback='';render();return}
 if(a==='conclude'){if(state.ticketBits.length<3)return msg('還有票上的痕跡沒看過。每一處只說明事情的一部分。');if(state.finding!=='1')return msg('讓時間、入場聯和留言都能支持同一個推論。');go(10);return}
 if(a.startsWith('permit-')){const i=+a.slice(7);state.permit=state.permit.includes(i)?state.permit.filter(n=>n!==i):[...state.permit,i];save();feedback='';render();return}
 if(a==='check-permit'){if(state.permit.length!==2||!state.permit.includes(1)||!state.permit.includes(2))return msg('再讀一次電話筆記。只勾她親自同意公開的兩項。');state.cleared=true;feedback='';save();render();return}
 if(a.startsWith('dial-')){const k=a.slice(5);state.dial=k==='退格'?state.dial.slice(0,-1):k==='清除'?'':state.dial.length<3?state.dial+k:state.dial;save();feedback='';render();return}
 if(a==='call'){if(state.dial!=='217'){const brief=state.dial.length!==3;state.dial='';save();render();return msg(brief?'請輸入三碼分機。':'這班沒有人接。再看看今天是星期幾、她輪哪一班。')}go(11);return}
 if(a.startsWith('talk-')){const i=+a.slice(5);showDetail(state.talk,i,talks[i][1]);return}
 if(a==='hang'){if(!state.talk.includes(2)||state.talk.length<2)return msg('至少聽她談一件過去的事，再問她今晚願意怎麼放。');go(12);return}
 if(a.startsWith('cut-')){state.cut=a.slice(4);save();feedback='';render();return}
 if(a==='project'){if(!state.cut)return msg('先選一個你想放映的片尾。');state.remaining=90;go(13);return}
 if(a==='finish'){finish();return}
 if(a==='alternate'){state.cut='';state.cleared=true;go(12)}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)action(b.dataset.act)});
document.addEventListener('input',e=>{if(e.target.id==='frame'){state.frame=Number(e.target.value);updateFrame();save()}if(e.target.id==='shift'){state.shift=Number(e.target.value);drawWaves();save()}});
document.addEventListener('visibilitychange',()=>{if(ctx&&master)master.gain.setTargetAtTime(!document.hidden&&state.sound ? .38 : 0,ctx.currentTime,.18)});
render();

