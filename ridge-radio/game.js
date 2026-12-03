'use strict';
const root = document.getElementById('game');
const notice = document.getElementById('message');
const saveKey = 'ridge-frequency.online.v1.';
const icon = '<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="M4 26 13 12l5 8 4-6 10 13H4Z"/><path d="M18 10V7m-3 4a4 4 0 0 1 6 0m-9-3a8.5 8.5 0 0 1 12 0"/></svg>';
const slots = ['a','b'];
const $ = s => root.querySelector(s);
const button = (action,text,cls='',extra='') => '<button type="button" data-act="'+action+'" class="'+cls+'" '+extra+'>'+text+'</button>';
const station = '<div class="station">'+icon+'<span>霧見山巡測站<small>WUJIAN FIELD STATION</small></span></div>';
const fresh = () => ({version:1,loc:'hut',flags:{},marks:[],hyp:'',moves:0,visits:{hut:true},pat:[],ending:''});
function valid(v){
  if (!v || v.version!==1 || !Object.hasOwn(CASE.NAMES,v.loc) || !['','tower','creek'].includes(v.hyp) || !['','voices','bells'].includes(v.ending)) return false;
  if (!Array.isArray(v.marks)||v.marks.length>2||v.marks.some(m=>![3.2,15.2].includes(m)) || !Array.isArray(v.pat)||v.pat.length>2||v.pat.some(k=>![0,1].includes(k))) return false;
  if (!v.flags||typeof v.flags!=='object'||Object.entries(v.flags).some(([k,b])=>!CASE.FLAGS.includes(k)||b!==true)) return false;
  if (!v.visits||!v.visits[v.loc]||Object.entries(v.visits).some(([k,b])=>!Object.hasOwn(CASE.NAMES,k)||b!==true)) return false;
  return Number.isSafeInteger(v.moves)&&v.moves>=0 && (!['found','end'].includes(v.loc)||v.flags.rescued) && (v.loc!=='end'||!!v.ending);
}
function loadSlot(k){
  try {const e=JSON.parse(localStorage.getItem(saveKey+k));return e&&Number.isSafeInteger(e.n)&&valid(e.s)?e:null;} catch{return null;}
}
function newest(){return slots.map(loadSlot).filter(Boolean).sort((a,b)=>b.n-a.n)[0]||null;}
let record=newest(), s=record?.s||null, page='title', from='field', chosen=s?.hyp||'creek', channel=s?.flags.received?1:0, track='raw', head=0, toastTimer;
let prefs={volume:75,captions:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,muted:false};
try {const p=JSON.parse(localStorage.getItem(saveKey+'prefs'));if(p){for(const k of ['motion','muted','captions'])if(typeof p[k]==='boolean')prefs[k]=p[k];if(Number.isFinite(p.volume))prefs.volume=Math.min(100,Math.max(0,p.volume));}}catch{}
function save(){try{const n=Math.max(record?.n||0,newest()?.n||0)+1;record={n,s};localStorage.setItem(saveKey+slots[n%2],JSON.stringify(record));}catch{say('瀏覽器未能保存進度，本次值班仍可繼續。');}}
function prefSave(){try{localStorage.setItem(saveKey+'prefs',JSON.stringify(prefs));}catch{} applyVolume();}
function say(t){notice.textContent=t;clearTimeout(toastTimer);if(t)toastTimer=setTimeout(()=>{notice.textContent='';},5200);}
let tape=new Audio(), rain=new Audio(), fx=new Audio(), canPlay=false,playing=false, epoch=0,dragging=false;
function applyVolume(){for(const [player,mul] of [[tape,1],[rain,.23],[fx,.95]]){player.muted=prefs.muted||prefs.volume===0;player.volume=prefs.volume/100*mul;}}
applyVolume();
function soundOnGesture(){if(canPlay)return;canPlay=true;rain.loop=true;rain.src='media/rain.mp3';if(!prefs.muted&&prefs.volume>0)rain.play().catch(()=>{});}
function sample(id){fx.pause();fx.src='media/'+id+'.mp3';fx.play().catch(()=>{});}
function stopTape(){if(playing&&!tape.paused)head=tape.currentTime;epoch++;playing=false;tape.pause();}
function openPage(p){
  if(page==='radio'&&p!=='radio') stopTape();
  if(page!==p){fx.pause();say('');}
  page=p;render();window.scrollTo(0,0);
}
function title(){
  return '<section class="home" style="--photo:url(media/cover.webp)"><header class="bar bar-home">'+station+button('mute',prefs.muted?'音效　關':'音效　開','ghost','aria-pressed="'+!prefs.muted+'"')+'</header><div class="hero"><div class="kicker">CASE 01　／　最後一卷帶</div><h1>山屋收訊中</h1><div class="eng mono">RIDGE FREQUENCY</div><div class="goldline"></div><p class="quote">「山屋，收到嗎？我是阿澈。」</p><p>搭檔說他在溪邊。雨聲裡，還有另一個聲音。</p><div class="actions">'+
    (s?button('continue',s.loc==='end'?'查看結案紀錄':'繼續值班','primary')+button('restart','重新接案','ghost'):button('start','開始值班','primary'))+
    '</div><div class="subactions">'+button('settings','收訊設定','linkbtn')+button('credits','製作資訊','linkbtn')+'</div></div><footer class="homefooter">繁體中文配音與聽記　 ·　 自動儲存進度</footer></section>';
}
function bar(){const tabs=[['field','現場'],['radio','隨身機'],['map','工作圖'],['book','手記'],['settings','選單']];return '<header class="bar">'+station+'<nav class="tools" aria-label="巡測工具">'+tabs.map(([p,t])=>button(p,t,page===p?'active':'',page===p?'aria-current="page"':'')).join('')+'</nav></header>';}
function objective(){
  const f=s.flags;
  if(!f.received)return '接收外勤頻道上的來電';
  if(!f.interval)return '在第一段原帶標出兩道相同的鐘聲';
  if(!f.tower)return s.hyp==='tower'?'到三號索道塔，核對鐘架':'用工作圖比對聲源，再去現場核對';
  if(!f.reply)return '收聽塔旁的近距離回應';
  return '找出水聲在頭頂的位置，回敲呼號';
}
const mobileSpots={hut:[[66,43],[29,74],[79,16]],fork:[[23,48],[76,30],[48,76]],creek:[[68,40],[27,69]],tower:[[48,30],[79,12],[76,67],[21,74]],upper:[[71,31],[49,59],[23,79]],gallery:[[66,40],[26,74]]};
function field(){
  if(['found','end'].includes(s.loc))return story();
  const points=CASE.spots[s.loc].map(([x,y,a,t],i)=>{
    const m=mobileSpots[s.loc][i];
    return button('spot:'+a,'<b aria-hidden="true">◇</b>'+t,'hot','style="--x:'+((x+72)/12.8)+'%;--y:'+((y-90)/4.8)+'%;--mx:'+m[0]+'%;--my:'+m[1]+'%"');
  }).join('');
  return '<section class="scene" style="--photo:url(media/'+s.loc+'.webp)">'+bar()+'<div class="stage" aria-label="可調查的位置">'+points+'</div><section class="scenefoot"><div><div class="kicker">CASE 01　／　最後一卷帶</div><h1>'+CASE.NAMES[s.loc]+'</h1><p>'+CASE.BLURB[s.loc]+'</p></div><div class="goal"><div class="kicker">勤務目標</div><p>'+objective()+'</p></div></section></section>';
}
function story(){
 const end=s.loc==='end',voices=s.ending==='voices';
 const para=!end?'阿澈掀開濕透的外套，把乾燥的錄音機遞過來。「留了一格。你想錄什麼？」':voices?'「霧見山，收工。兩個人，都到了。」帶子轉完時，你們正好把兩只杯子擱上窗台。':'你把話筒轉向塔柱。那一聲黃銅長響落進磁帶，隔天拆下的鐘有了最後一次回音。';
 return '<section class="scene story" style="--photo:url(media/'+s.loc+'.webp)"><header class="bar bar-home">'+station+button('mute',prefs.muted?'音效　關':'音效　開','ghost')+'</header><div class="narrative"><div class="kicker">'+(end?'霧見山聲音檔案　／　CASE CLOSED':'05:42　／　引水廊內室')+'</div><h1>'+(end?'天亮後的最後一格':'兩個人，都在。')+'</h1><p>'+para+'</p>'+(end?'<p class="kicker">封套題名　／　'+(voices?'雙人點名':'拆鐘前夕')+'</p><p class="micro">走過 '+Object.keys(s.visits).length+' 處　 ·　手記 '+Object.keys(s.flags).length+' / 9 筆</p>':'')+'<div class="actions">'+(end?button('title','返回標題','primary'):button('archive:voices','收下兩人的報到聲','primary')+button('archive:bells','留下最後一聲塔鐘','ghost'))+'</div></div></section>';
}
function shell(label,name,content,home=false){return '<section class="terminal">'+(home?'<header class="bar">'+station+'</header>':bar())+'<article class="sheet"><div class="kicker">'+label+'</div><div class="sheethead"><h1>'+name+'</h1>'+button(page==='settings'?'resume':home?'title':'field',home?'返回':page==='settings'?'返回':'回到現場','ghost')+'</div>'+content+'</article></section>';}
const logRows=()=>track==='reply'?CASE.LOG2:CASE.LOG1;
const length=()=>track==='reply'?9:20;
const seconds=v=>Number(v).toFixed(1).padStart(4,'0');
function waveGraphic(){
 const vals=WAVES[track],dur=length();
 const shape=vals.map((v,i)=>'M'+(i*1000/(vals.length-1)).toFixed(2)+' '+(49-40*v).toFixed(1)+'v'+(80*v).toFixed(1)).join('');
 const grid=Array.from({length:21},(_,i)=>'M'+i*50+' 4v90').join('');
 const marks=(track==='reply'?[]:s.marks).map(m=>'<path d="M'+(m/dur*1000)+' 0v100" stroke="#f8b965" stroke-width="4"/>').join('');
 return '<div class="wavewrap"><svg aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="'+grid+'" stroke="#354b3c"/><path d="'+shape+'" stroke="#a5cfb5" stroke-width="2.1"/>'+marks+'<line id="cursor" x1="0" x2="0" y1="0" y2="100" stroke="#fff3d8" stroke-width="3"/></svg><input id="seek" aria-label="錄音游標，單位秒" type="range" min="0" max="'+dur+'" step=".1" value="'+head+'"></div><div class="scale mono"><span>0 s</span><span>'+dur/2+' s</span><span>'+dur+' s</span></div>';
}
function recorder(){
 const channels=['01　氣象','02　外勤','03　工務'].map((n,i)=>button('tune:'+i,n,'chosen','aria-pressed="'+(channel===i)+'"')).join('');
 let body='<div class="channels" aria-label="頻道">'+channels+'</div>';
 if(channel!==1||!s.flags.received){
   body+='<section class="panel"><h2>'+['雨量資料播送中','外勤錄音待接收','工務頻道靜默'][channel]+'</h2><p>值班簿寫著「收隊點名，轉 02 外勤」。</p></section>';
 }else{
  const reply=track==='reply';
  body+='<section class="panel"><div class="deckhead"><div class="selection">'+button('track:raw','一號・求救帶','chosen','aria-pressed="'+!reply+'"')+(s.flags.tower?button('track:reply','二號・近距離通話','chosen','aria-pressed="'+reply+'"'):'')+'</div><div class="mono clock" id="clock"></div></div>'+waveGraphic()+'<div class="controls">'+button('play','播放','primary','id="play"')+button('seek:-2','−2 秒')+button('seek:2','+2 秒')+button('rewind','回帶')+(!reply?button('filter',track==='filtered'?'降噪開啟':'開啟降噪','chosen','aria-pressed="'+(track==='filtered')+'"')+button('mark','放置標記　'+s.marks.length+' / 2'):'')+'</div>'+(prefs.captions?'<div id="cap" class="caption"></div>':'')+'</section><div class="rowhead"><h2 style="font-size:1.1rem">逐時聽記</h2>'+button('captions',prefs.captions?'收起聽記':'展開聽記','ghost')+'</div>'+
   (prefs.captions?'<p class="hint">點一行可把游標移到該時刻。'+(reply?'':'要留下線索，再按「放置標記」。')+'</p><div class="logs">'+logRows().map((r,i)=>button('line:'+i,'<time>'+seconds(r[0])+'</time><span>'+r[2]+'　'+r[3]+'</span>','log')).join('')+'</div>':'');
 }
 return shell('FIELD RECORDER　／　RX–02','隨身收訊機',body);
}
function mapGraphic(){
 const pts={hut:[92,245],fork:[195,175],creek:[320,247],tower:[415,99],upper:[491,58],gallery:[476,153]};
 let contour='';
 for(const [cx,cy] of [[40,30],[400,285],[499,59]])for(let r=12;r<210;r+=13){
  let points=[];for(let i=0;i<=80;i++){const a=i*Math.PI/40,v=r*(1+.07*Math.sin(3*a+r*.01)+.04*Math.sin(5*a));points.push((cx+v*Math.cos(a)).toFixed(1)+','+(cy+.65*v*Math.sin(a)).toFixed(1));}
  contour+='<polygon points="'+points.join(' ')+'" fill="none" stroke="#a5af8b" stroke-width="1"/>';
 }
 const nodes=Object.entries(pts).map(([id,[x,y]])=>'<g><circle cx="'+x+'" cy="'+y+'" r="5" fill="#3e5342"/>'+(s.loc===id?'<circle cx="'+x+'" cy="'+y+'" r="11" stroke="#376858" stroke-width="3" fill="none"/>':'')+(s.hyp===id?'<circle cx="'+x+'" cy="'+y+'" r="16" fill="none" stroke="#b28242" stroke-width="3"/>':'')+'<text x="'+(x-22)+'" y="'+(y-16)+'">'+({hut:'巡測山屋',fork:'岔路',creek:'石門溪',tower:'三號塔',upper:'上平台',gallery:'引水廊'}[id])+'</text></g>').join('');
 return '<svg class="map" role="img" aria-label="從山屋到岔路，左徑石門溪、右徑三號塔；塔柱連接上平台與引水廊" viewBox="0 0 560 320"><defs><pattern id="grid" width="36" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0h36" fill="none" stroke="#c6c7ac"/></pattern></defs><rect width="560" height="320" fill="url(#grid)"/>'+contour+'<path d="M245 -5 Q301 44 268 103 T296 185 Q335 220 322 241 T361 325" stroke="#80aaaa" fill="none" stroke-width="6"/><g fill="none" stroke-width="4"><path d="m92 245 50-18 53-52" stroke="#59634b"/><path d="m195 175 51 44 74 28" stroke="#517d85" stroke-dasharray="7 5"/><path d="m195 175 44-27 53 2 49-41 74-10" stroke="#a1663d" stroke-dasharray="7 5"/><path d="m491 58-76 41 61 54" stroke="#778366"/></g>'+nodes+'<text x="17" y="24" class="north">N ↑</text></svg>';
}
function mapPage(){const tw=chosen==='tower';return shell('SURVEY MAP　／　霧見山管理所','巡測工作圖','<div class="maplayout">'+mapGraphic()+'<section class="panel"><h2>設備聲紋索引</h2><div class="selection">'+button('card:creek','石門溪','chosen','aria-pressed="'+!tw+'"')+button('card:tower','三號塔','chosen','aria-pressed="'+tw+'"')+'</div><h2>'+(tw?'黃銅塔鐘　／　單響':'測流浮筒　／　雙響')+'</h2><p>'+(tw?'一記長鐘，每 12 秒一次。鐘架裝在三號塔柱旁。':'一對短響，每 8 秒一組。測流設備位在石門溪岸。')+'</p><div class="selection">'+button('pin',s.hyp===chosen?'已標為推定聲源':'標為推定聲源','primary')+'</div><p class="hint">目前標記　'+(CASE.NAMES[s.hyp]||'待判讀')+'</p></section></div><p class="hint">收起工作圖後，點現場路標前往核對。</p>');}
function book(){return shell('FIELD JOURNAL　／　現場證物','巡測手記','<div class="notes">'+(CASE.FLAGS.filter(f=>s.flags[f]).map(f=>'<section class="note"><h2>'+CASE.ITEMS[f][0]+'</h2><p>'+CASE.ITEMS[f][1]+'</p></section>').join('')||'<p>手記還是空的。桌上的無線電正在亮。</p>')+'</div>');}
function door(){return '<section class="scene story" style="--photo:url(media/gallery.webp)">'+bar()+'<div class="narrative"><div class="kicker">MAINTENANCE DOOR　／　引水廊</div><h1>維修門的另一邊</h1><p>門裡的人屏住呼吸，等你回應。依近距離通話裡的節奏，在門板上敲三下。</p><div class="pattern" aria-label="已敲節奏">'+[0,1,2].map(i=>s.pat[i]===1?'長':s.pat[i]===0?'短':'＿').join('　')+'</div><div class="actions">'+button('knock:0','短敲　·')+button('knock:1','長敲　—')+button('resetpat','重置節奏','ghost')+'</div></div></section>';}
function settings(){return shell('STATION SETTINGS','收訊設定','<div class="panel"><div class="inline"><label for="volume">總音量</label><input id="volume" class="range" type="range" min="0" max="100" value="'+prefs.volume+'"><output id="vol">'+prefs.volume+'%</output></div><div class="actions">'+button('mute',prefs.muted?'音效　關':'音效　開','chosen','aria-pressed="'+!prefs.muted+'"')+button('captions','逐時聽記　'+(prefs.captions?'開':'關'))+button('motion','場景視差　'+(prefs.motion?'開':'關'))+'</div></div><p>點選現場標籤移動或檢查物件。調查面板可用觸控、滑鼠或鍵盤操作。</p><p class="hint">R 隨身機　·　M 工作圖　·　J 手記　·　Esc 返回</p><p class="hint">進度自動保存在此裝置的這個瀏覽器。</p>'+(from!=='title'?button('title','存檔並回標題','ghost'):''),from==='title');}
function credits(){return shell('PRODUCTION NOTES','製作資訊','<div class="panel"><h2>〈最後一卷帶〉</h2><p>霧見山、人物與設備紀錄為故事創作。寫實風靜態場景以生成式圖像製作，國語配音以 MeloTTS 合成。雨聲、金屬共振與節奏敲擊逐層混音。</p><p><a class="plainlink" href="credits.txt" target="_blank" rel="noopener">完整製作與授權資訊</a></p></div>',true);}
function render(){const screens={title,field,radio:recorder,map:mapPage,book,door,settings,credits};root.innerHTML=screens[page]();tickUI();}
function tickUI(){
 if(page!=='radio'||!$('#clock'))return;
 $('#clock').textContent=seconds(head)+' / '+seconds(length())+' s';
 $('#play').textContent=playing?'暫停':'播放';
 const cx=Math.min(1000,Math.max(0,head/length()*1000));$('#cursor').setAttribute('x1',cx);$('#cursor').setAttribute('x2',cx);
 const seek=$('#seek');if(!dragging)seek.value=head;
 const cap=$('#cap');if(cap){const line=logRows().find(r=>head>=r[0]&&head<=r[1]);cap.textContent=line?line[2]+'　｜　'+line[3]:'〔雨聲與收訊底噪〕';}
}
function swapSource(){const url='media/'+track+'.mp3';if(tape.getAttribute('src')!==url){tape.src=url;tape.load();}}
function seekTo(t){head=Math.min(length(),Math.max(0,t));if(tape.getAttribute('src')==='media/'+track+'.mp3'&&tape.readyState>=1)try{tape.currentTime=head;}catch{}tickUI();}
function play(){
 const token=++epoch;if(head>=length()-.035)head=0;swapSource();const at=head;
 const begin=()=>{if(token!==epoch||page!=='radio')return;try{tape.currentTime=at;}catch{}};
 if(tape.readyState>=1)begin();else tape.addEventListener('loadedmetadata',begin,{once:true});
 playing=true;const result=tape.play();tickUI();
 result?.catch(e=>{if(token===epoch){playing=false;tickUI();if(e.name!=='AbortError')say('這次未能播放聲音，可再按播放或使用逐時聽記。');}});
}
tape.addEventListener('timeupdate',()=>{if(playing&&!dragging&&tape.readyState>=2){head=Math.min(length(),tape.currentTime);tickUI();}});
tape.addEventListener('ended',()=>{playing=false;head=length();tickUI();});
function evidence(id){s.flags[id]=true;save();render();say(CASE.ITEMS[id][1]);}
function spot(id){if(CASE.LINKS[s.loc].includes(id)){
 if(s.loc==='hut'&&!s.flags.received){say('先接起桌上的外勤來電，再決定往哪裡找人。');return;}
 s.loc=id;s.moves++;s.visits[id]=true;s.pat=[];fx.pause();save();openPage('field');return;
 }
 if(id==='radio')return openPage('radio');if(id==='door')return openPage('door');
 if(id==='bellsound'){
  sample('tower');
  if(!s.flags.interval)return say('先在隨身機裡標出兩道相同的鐘聲。');
  if(s.hyp!=='tower')return say('打開工作圖，把和這個間隔相符的設備標為聲源。');
  s.flags.tower=true;save();render();return say('鐘聲吻合。隨身機收到了新的近距離通話。');
 }
 if(id==='creeksound')sample('creek');const item={ledger:'ledger',coat:'upper',tag:'tag',creeksound:'creek'}[id];if(item)evidence(item);
}
function mark(){
 const m=[3.2,15.2].find(v=>Math.abs(v-head)<=1.150000001);
 if(m===undefined)return say('這裡是人聲或雨聲。尋找兩次相同的明亮長響，再放下標記。');
 if(s.marks.includes(m))return say('這一道鐘聲已留下標記。找另一道相同的聲音。');
 s.marks.push(m);s.marks.sort((a,b)=>a-b);if(s.marks.length===2)s.flags.interval=true;
 save();render();say(s.flags.interval?'兩道長響相隔 12 秒。打開工作圖，比對兩站的設備。':'已標記一道鐘聲。找出另一道相同的聲音。');
}
function knock(n){if(!s.flags.tower)return say('先在塔柱旁核對錄音與聲源。');if(!s.flags.reply)return say('先接收近距離通話，聽阿澈留下的回應方式。');
 sample(n?'longtap':'shorttap');s.pat.push(n);
 if(s.pat.length<3){save();render();return;}
 const ok=s.pat.join('')==='001';s.pat=[];
 if(ok){s.flags.rescued=true;s.loc='found';s.visits.found=true;save();openPage('field');sample('foundvoice');}
 else{save();render();say('門後沒有回應。可以重聽近距離通話，再敲一次。');}
}
function start(){s=fresh();chosen='creek';channel=0;track='raw';head=0;stopTape();save();openPage('field');}
function confirmNew(){if($('dialog'))return;root.insertAdjacentHTML('beforeend','<dialog aria-labelledby="newTitle"><h2 id="newTitle">重新開始這一案？</h2><p>新一輪值班會取代這個瀏覽器目前的案件進度。</p><div class="actions">'+button('cancel','保留進度','primary','autofocus')+button('new','重新接案')+'</div></dialog>');$('dialog').showModal();}
function handle(action){
 const [a,arg]=action.split(':');
 if(a==='mute'){prefs.muted=!prefs.muted;prefSave();if(!prefs.muted&&canPlay)rain.play().catch(()=>{});render();return;}
 if(a==='settings'){if(page==='settings')return;from=page;openPage('settings');return;}
 if(a==='resume'){openPage(from);return;}
 if(a==='captions'){prefs.captions=!prefs.captions;prefSave();render();return;}
 if(a==='motion'){prefs.motion=!prefs.motion;prefSave();render();return;}
 if(a==='start'||a==='new'){start();return;}if(a==='restart'){confirmNew();return;}if(a==='cancel'){$('dialog')?.close();$('dialog')?.remove();return;}
 if(a==='continue'){channel=s.flags.received?1:0;chosen=s.hyp||'creek';openPage('field');return;}
 if(a==='title'||a==='credits'){if(a==='title'&&s)save();openPage(a);return;}
 if(!s)return;
 if(['field','radio','map','book'].includes(a)){openPage(a===page&&a!=='field'?'field':a);return;}
 if(a==='spot'){spot(arg);return;}
 if(a==='tune'){stopTape();channel=Number(arg);const first=channel===1&&!s.flags.received;if(first){s.flags.received=true;track='raw';head=0;save();}render();if(first)play();return;}
 if(a==='track'){stopTape();track=arg;head=0;if(track==='reply'){s.flags.reply=true;save();}render();play();return;}
 if(a==='play'){if(playing){stopTape();tickUI();}else play();return;}
 if(a==='seek'){seekTo(head+Number(arg));return;}if(a==='rewind'){seekTo(0);return;}
 if(a==='line'){stopTape();seekTo(logRows()[Number(arg)][0]);return;}
 if(a==='filter'){const was=playing;stopTape();track=track==='raw'?'filtered':'raw';render();if(was)play();return;}
 if(a==='mark'){mark();return;}if(a==='card'){chosen=arg;render();return;}if(a==='pin'){s.hyp=chosen;save();render();say('工作圖已標記'+CASE.NAMES[chosen]+'。');return;}
 if(a==='resetpat'){s.pat=[];save();render();return;}if(a==='knock'){knock(Number(arg));return;}
 if(a==='archive'&&s.loc==='found'){s.ending=arg;s.loc='end';s.visits.end=true;save();openPage('field');sample(arg==='voices'?'endingvoice':'tower');}
}
root.addEventListener('click',e=>{const btn=e.target.closest('button[data-act]');if(!btn)return;soundOnGesture();const keyboard=e.detail===0;handle(btn.dataset.act);
 if(keyboard&&!btn.isConnected&&!$('dialog')){const replacement=[...root.querySelectorAll('button')].find(b=>b.dataset.act===btn.dataset.act)||root.querySelector('h1');if(replacement){if(replacement.tagName==='H1')replacement.tabIndex=-1;replacement.focus({preventScroll:true});}}
});
root.addEventListener('input',e=>{if(e.target.id==='seek')seekTo(Number(e.target.value));if(e.target.id==='volume'){prefs.volume=Number(e.target.value);$('#vol').textContent=prefs.volume+'%';prefSave();}});
root.addEventListener('pointerdown',e=>{if(e.target.id==='seek')dragging=true;});
window.addEventListener('pointerup',()=>{dragging=false;});window.addEventListener('pointercancel',()=>{dragging=false;});
root.addEventListener('pointermove',e=>{if(!prefs.motion||e.pointerType!=='mouse')return;const el=e.target.closest('.home,.scene');if(el)el.style.setProperty('--shift',((e.clientX/window.innerWidth-.5)*.75)+'%');});
root.addEventListener('close',e=>{if(e.target.tagName==='DIALOG')e.target.remove();},true);
document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||$('dialog'))return;const k=e.key.toLowerCase();
 if(k==='escape'){if(page==='settings')openPage(from);else if(page==='credits')openPage('title');else if(['radio','book','map','door'].includes(page))openPage('field');else if(page==='field'&&!['found','end'].includes(s?.loc))handle('settings');else return;e.preventDefault();}
 else if(['r','m','j'].includes(k)&&s&&!['found','end'].includes(s.loc)&&['field','radio','book','map','door'].includes(page)){handle({r:'radio',m:'map',j:'book'}[k]);e.preventDefault();}
});
render();
