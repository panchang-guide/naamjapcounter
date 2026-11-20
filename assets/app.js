(function(){
'use strict';
var DUMMY=document.createElement('div');
var $=function(s,r){return (r||document).querySelector(s)||DUMMY};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var HAS_COUNTER=!!document.getElementById('tapBtn');
var NS='http://www.w3.org/2000/svg';
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}

/* ---------- storage ---------- */
var KEY='njs_v1';
var S={
  mantra:'radha',counts:{},days:{},life:0,target:108,
  sound:true,malaBell:true,soundType:'bead',volume:0.75,
  vib:true,wake:false,autoNextMala:true,tapVoice:false,
  malaStyle:'rudraksha',theme:'dark',goal:108,
  custom:{deva:'',tr:'My mantra'},prad:[]
};
try{
  var raw=localStorage.getItem(KEY);
  if(raw){
    var o=JSON.parse(raw);
    for(var k in o) S[k]=o[k];
  }
}catch(e){}
if(!S.malaStyle) S.malaStyle='rudraksha';
if(!S.soundType) S.soundType='bead';
if(typeof S.volume!=='number') S.volume=0.75;
if(typeof S.malaBell!=='boolean') S.malaBell=true;
if(typeof S.autoNextMala!=='boolean') S.autoNextMala=true;
if(typeof S.tapVoice!=='boolean') S.tapVoice=false;
if(typeof S.wake!=='boolean') S.wake=false;

function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function ymd(d){var y=d.getFullYear(),m=('0'+(d.getMonth()+1)).slice(-2),dd=('0'+d.getDate()).slice(-2);return y+'-'+m+'-'+dd}
function today(){return ymd(new Date())}
function fmt(n){return Number(n).toLocaleString('en-IN')}

/* ---------- mantras with mantra-specific audio profiles ---------- */
var M=[
 {id:'radha',n:'Radha Naam',d:'राधे राधे',t:'Radhe Radhe',say:'राधे राधे',freq:144,rate:0.86,pitch:1.0,mean:'The beloved name of Shri Radha, queen of Vrindavan, dear to Krishna.',use:'Devotion, prem bhakti, daily naam japa.',slug:'radha-naam-jap-counter'},
 {id:'ram',n:'Ram Naam',d:'श्री राम जय राम जय जय राम',t:'Shri Ram Jai Ram Jai Jai Ram',say:'श्री राम जय राम जय जय राम',freq:130.8,rate:0.88,pitch:0.95,mean:'The taraka mantra praising Lord Ram, the ideal of dharma.',use:'Courage, steadiness, protection and peace.',slug:'ram-naam-jap-counter'},
 {id:'shiva',n:'Om Namah Shivaya',d:'ॐ नमः शिवाय',t:'Om Namah Shivaya',say:'ॐ नमः शिवाय',freq:136.1,rate:0.82,pitch:0.88,mean:'"I bow to Shiva, the auspicious one" – the panchakshari mantra.',use:'Inner calm, surrender, Monday and Shivaratri sadhana.',slug:'om-namah-shivaya-counter'},
 {id:'hare',n:'Hare Krishna',d:'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे । हरे राम हरे राम राम राम हरे हरे',t:'Hare Krishna Hare Krishna Krishna Krishna Hare Hare, Hare Rama Hare Rama Rama Rama Hare Hare',say:'हरे कृष्ण हरे कृष्ण, कृष्ण कृष्ण हरे हरे, हरे राम हरे राम, राम राम हरे हरे',freq:146.8,rate:0.92,pitch:0.98,mean:'The 16-name maha-mantra, calling upon Hari, Krishna and Rama.',use:'Kirtan, congregational chanting, joy.',slug:'hare-krishna-counter'},
 {id:'krishna',n:'Krishna Mantra',d:'ॐ नमो भगवते वासुदेवाय',t:'Om Namo Bhagavate Vasudevaya',say:'ॐ नमो भगवते वासुदेवाय',freq:144,rate:0.84,pitch:0.94,mean:'Bowing to Bhagavan Vasudeva, the dwelling-place of all beings.',use:'Bhakti, surrender, Vishnu-Krishna sadhana.'},
 {id:'ganesh',n:'Ganesh Mantra',d:'ॐ गं गणपतये नमः',t:'Om Gam Ganapataye Namaha',say:'ॐ गं गणपतये नमः',freq:123.5,rate:0.85,pitch:0.92,mean:'Salutations to Ganapati, remover of obstacles.',use:'New beginnings, studies, Wednesday practice.',slug:'om-gam-ganapataye-namaha-counter'},
 {id:'hanuman',n:'Hanuman Mantra',d:'ॐ हं हनुमते नमः',t:'Om Ham Hanumate Namah',say:'ॐ हं हनुमते नमः',freq:138.6,rate:0.86,pitch:0.90,mean:'Salutations to Hanuman, embodiment of strength and devotion.',use:'Courage, discipline, Tuesday and Saturday practice.',slug:'hanuman-mantra-counter'},
 {id:'gayatri',n:'Gayatri Mantra',d:'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्',t:'Om Bhur Bhuvah Svah Tat Savitur Varenyam Bhargo Devasya Dhimahi Dhiyo Yo Nah Prachodayat',say:'ॐ भूर्भुवः स्वः, तत्सवितुर्वरेण्यं, भर्गो देवस्य धीमहि, धियो यो नः प्रचोदयात्',freq:128,rate:0.82,pitch:0.95,mean:'A Rig Vedic prayer to the Sun-divinity for illumination of the intellect.',use:'Clarity, sandhya vandana at sunrise, noon and sunset.',slug:'gayatri-mantra-counter'},
 {id:'mrityunjaya',n:'Maha Mrityunjaya',d:'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय माऽमृतात् ॥',t:'Om Tryambakam Yajamahe Sugandhim Pushtivardhanam, Urvarukamiva Bandhanan Mrityor Mukshiya Maamritat',say:'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्, उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्',freq:136.1,rate:0.80,pitch:0.86,mean:'A prayer to the three-eyed Shiva for liberation from fear and bondage.',use:'Healing prayers, fearlessness, Shiva sadhana.',slug:'maha-mrityunjaya-mantra-counter'},
 {id:'om',n:'Om',d:'ॐ',t:'Om (Aum)',say:'ओम',freq:136.1,rate:0.70,pitch:0.82,mean:'The primordial sound, the seed of all mantras.',use:'Meditation, pranayama, beginning and ending practice.',slug:'om-mantra-counter'},
 {id:'mani',n:'Om Mani Padme Hum',d:'ॐ मणि पद्मे हूँ',t:'Om Mani Padme Hum',say:'ॐ मणि पद्मे हुम्',freq:132,rate:0.80,pitch:0.90,mean:'The six-syllable mantra of compassion associated with Avalokiteshvara in Tibetan Buddhism.',use:'Compassion practice, Buddhist mala and prayer-wheel traditions.',slug:'om-mani-padme-hum-counter'},
 {id:'wahe',n:'Waheguru',d:'ਵਾਹਿਗੁਰੂ • वाहेगुरु',t:'Waheguru',say:'वाहेगुरु',freq:110,rate:0.82,pitch:0.90,mean:'"Wonderful Lord" – the Sikh name for the Divine used in simran.',use:'Simran, gratitude and remembrance.',slug:'waheguru-simran-counter'},
 {id:'custom',n:'Custom ✎',d:'',t:'Your own name or mantra',say:'',freq:136.1,rate:0.88,pitch:0.95,mean:'Type any name or mantra you wish to chant.',use:'Any tradition, any name.'}
];
function mById(id){for(var i=0;i<M.length;i++)if(M[i].id===id)return M[i];return M[0]}

/* ---------- decorative svgs ---------- */
(function(){
  var a=$('#mandalaA'),b=$('#mandalaB'),i;
  if(a!==DUMMY){
    for(i=0;i<16;i++){var g=el('g',{transform:'rotate('+(i*22.5)+' 200 200)'},a);el('path',{d:'M200 60C226 100 226 140 200 170C174 140 174 100 200 60Z'},g)}
    el('circle',{cx:200,cy:200,r:185},a);
  }
  if(b!==DUMMY){
    for(i=0;i<12;i++){var g2=el('g',{transform:'rotate('+(i*30+15)+' 200 200)'},b);el('path',{d:'M200 26C212 52 212 76 200 96C188 76 188 52 200 26Z'},g2);el('circle',{cx:200,cy:16,r:5},g2)}
    el('circle',{cx:200,cy:200,r:105},b);el('circle',{cx:200,cy:200,r:140},b);
  }
  var mg=$('#malaImg');
  if(mg!==DUMMY){
    for(i=0;i<27;i++){var an=i/27*2*Math.PI;el('circle',{cx:120+86*Math.cos(an),cy:110+86*Math.sin(an),r:8,fill:i%3?'#c26a1d':'#e2933a'},mg)}
    el('circle',{cx:120,cy:196,r:13,fill:'#f6c453'},mg);
    el('path',{d:'M120 209v22',stroke:'#f6c453','stroke-width':4},mg);el('circle',{cx:120,cy:234,r:5,fill:'#e2476b'},mg);
  }
  var lt=$('#lotusImg');
  if(lt!==DUMMY){
    var cols=['#e2476b','#f0678a','#ff8aa5'];
    [-70,70,-40,40,0].forEach(function(r,idx){var gg=el('g',{transform:'translate(120 190) rotate('+r+')'},lt);el('path',{d:'M0 0C-34 -40 -26 -92 0 -128C26 -92 34 -40 0 0Z',fill:cols[idx%3],opacity:idx>3?1:.92},gg)});
    el('ellipse',{cx:120,cy:196,rx:62,ry:10,fill:'#2f7d4f',opacity:.8},lt);
  }
})();

/* Deferred petals for faster LCP & zero TBT impact */
(function(){
  var p=$('#petals');
  if(p===DUMMY||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function spawnPetals(){
    for(var i=0;i<12;i++){
      var s=document.createElement('span');
      s.style.left=Math.random()*100+'%';
      s.style.animationDuration=(15+Math.random()*15)+'s';
      s.style.animationDelay=(-Math.random()*20)+'s';
      s.style.transform='scale('+(.6+Math.random()*.8)+')';
      p.appendChild(s);
    }
  }
  if('requestIdleCallback' in window){requestIdleCallback(spawnPetals,{timeout:1500})}
  else{setTimeout(spawnPetals,900)}
})();

/* ---------- realistic 108-bead digital mala ---------- */
var MALA_STYLES={
  rudraksha:{
    label:'Rudraksha',hi:'रुद्राक्ष',
    u0:'#9b5732',u1:'#6a3316',u2:'#3c1908',
    l0:'#ffe09a',l1:'#e26c1d',l2:'#7a2909',
    m0:'#fff2bf',m1:'#f2aa30',m2:'#8e430b',
    tassel:'#d63c32',stroke:'#521f0a'
  },
  tulsi:{
    label:'Tulsi',hi:'तुलसी',
    u0:'#c9a26b',u1:'#96703d',u2:'#5c401c',
    l0:'#fff1c2',l1:'#e8a23c',l2:'#8f5915',
    m0:'#fff8db',m1:'#f6c453',m2:'#a66c19',
    tassel:'#e87a24',stroke:'#6d4d22'
  },
  chandan:{
    label:'Chandan',hi:'चंदन',
    u0:'#dfc08a',u1:'#ae8449',u2:'#6e4d23',
    l0:'#fff6d6',l1:'#f7bf4f',l2:'#b3731f',
    m0:'#fffbe8',m1:'#ffd269',m2:'#b5711a',
    tassel:'#d14528',stroke:'#845e2b'
  },
  sphatik:{
    label:'Sphatik',hi:'स्फटिक',
    u0:'#eef7ff',u1:'#a8c7e0',u2:'#698aa8',
    l0:'#ffffff',l1:'#c8ecff',l2:'#62a9df',
    m0:'#ffffff',m1:'#e2f4ff',m2:'#78b9eb',
    tassel:'#d8eaf8',stroke:'#7aa3c4'
  }
};

var beadsG=$('#beads'),beadEls=[],beadCoords=[],meruEl=null,activeHalo=null,tasselEls=[],PROGC=2*Math.PI*132;

function buildMalaDefs(){
  var svg=document.querySelector('svg.ring');
  if(!svg)return;
  var defs=svg.querySelector('defs');
  if(!defs){defs=el('defs',{});svg.insertBefore(defs,svg.firstChild)}
  Object.keys(MALA_STYLES).forEach(function(key){
    var st=MALA_STYLES[key];
    function mkGrad(id,c0,c1,c2){
      if(document.getElementById(id))return;
      var g=el('radialGradient',{id:id,cx:'32%',cy:'28%',r:'72%'},defs);
      el('stop',{offset:'0%','stop-color':c0},g);
      el('stop',{offset:'58%','stop-color':c1},g);
      el('stop',{offset:'100%','stop-color':c2},g);
    }
    mkGrad('g_'+key+'_u',st.u0,st.u1,st.u2);
    mkGrad('g_'+key+'_l',st.l0,st.l1,st.l2);
    mkGrad('g_'+key+'_m',st.m0,st.m1,st.m2);
  });
}

if(HAS_COUNTER&&beadsG!==DUMMY){
  buildMalaDefs();
  beadsG.innerHTML='';
  // Sacred silk cord underneath the 108 beads
  el('circle',{cx:200,cy:200,r:174,'class':'mala-cord'},beadsG);
  // Subtle decorative knot & tassel at Meru (top)
  var t1=el('path',{d:'M200 14 Q195 7 192 4 M200 14 Q205 7 208 4 M200 14 L200 3',fill:'none',stroke:'#d63c32','stroke-width':'2.2','stroke-linecap':'round'},beadsG);
  var t2=el('circle',{cx:200,cy:15,r:3.2,fill:'#f6c453'},beadsG);
  tasselEls.push(t1);
  // Active bead glowing halo
  activeHalo=el('circle',{cx:200,cy:26,r:9,'class':'bead-halo'},beadsG);
  // 108 individual realistic 3D beads around the circle
  for(var i=0;i<108;i++){
    var an=(-90+(i+1)*(360/109))*Math.PI/180;
    var bx=200+174*Math.cos(an),by=200+174*Math.sin(an);
    beadCoords.push({x:bx,y:by});
    var c=el('circle',{cx:bx.toFixed(2),cy:by.toFixed(2),r:'5.3','class':'bead','stroke-width':'0.55'},beadsG);
    beadEls.push(c);
  }
  // Ornate Guru / Meru Bead at 12 o'clock
  meruEl=el('circle',{cx:200,cy:26,r:'10.2','class':'meru-bead',stroke:'#fff2c4','stroke-width':'1.6'},beadsG);
}

function applyMalaStyle(styleKey){
  if(!MALA_STYLES[styleKey]) styleKey='rudraksha';
  S.malaStyle=styleKey;
  var st=MALA_STYLES[styleKey];
  var dial=document.querySelector('.dial');
  if(dial) dial.setAttribute('data-mala',styleKey);
  if(meruEl) meruEl.setAttribute('fill','url(#g_'+styleKey+'_m)');
  tasselEls.forEach(function(t){t.setAttribute('stroke',st.tassel)});
  beadEls.forEach(function(b){
    b.setAttribute('stroke',st.stroke);
    var isLit=b.classList.contains('lit');
    b.setAttribute('fill','url(#g_'+styleKey+(isLit?'_l)':'_u)'));
  });
  $$('[data-mala-opt]').forEach(function(btn){
    var on=btn.getAttribute('data-mala-opt')===styleKey;
    btn.classList.toggle('on',on);
    btn.setAttribute('aria-pressed',on?'true':'false');
  });
  var fMala=document.getElementById('focusMalaBtn');
  if(fMala) fMala.textContent='📿 '+(currentLang==='hi'?st.hi:st.label);
  save();
}

/* ---------- Focus Mode Floating HUD ---------- */
var focusHud=null;
function ensureFocusHud(){
  if(!HAS_COUNTER||focusHud) return;
  focusHud=document.createElement('div');
  focusHud.className='focus-hud';
  focusHud.id='focusHud';
  focusHud.innerHTML=
    '<div class="focus-stat-pill" id="focusStatPill">📿 Mala 0 • 0 / 108</div>'+
    '<div class="focus-actions">'+
      '<button type="button" class="small-btn" id="focusMalaBtn" aria-label="Switch mala design">📿 Rudraksha</button>'+
      '<button type="button" class="small-btn" id="focusSoundBtn" aria-label="Toggle sound">🔔</button>'+
      '<button type="button" class="small-btn primary-glow" id="focusExitHudBtn" aria-label="Exit focus mode">✕ Exit</button>'+
    '</div>';
  document.body.appendChild(focusHud);
  document.getElementById('focusExitHudBtn').onclick=function(e){e.stopPropagation();setFocusMode(false)};
  document.getElementById('focusSoundBtn').onclick=function(e){
    e.stopPropagation();
    S.sound=!S.sound;
    if(oS)oS.checked=S.sound;
    save();
    updateFocusHud();
    toast(S.sound?(currentLang==='hi'?'ध्वनि चालू':'Sound on'):(currentLang==='hi'?'ध्वनि बंद':'Sound muted'));
  };
  document.getElementById('focusMalaBtn').onclick=function(e){
    e.stopPropagation();
    var keys=Object.keys(MALA_STYLES);
    var next=keys[(keys.indexOf(S.malaStyle)+1)%keys.length];
    applyMalaStyle(next);
    toast('📿 '+(currentLang==='hi'?MALA_STYLES[next].hi:MALA_STYLES[next].label)+' Mala');
  };
  var tip=document.createElement('p');
  tip.className='focus-tip';
  tip.id='focusTip';
  tip.textContent='Tap anywhere on the screen to count • Press Esc to exit';
  var dialWrap=document.querySelector('.dial');
  if(dialWrap&&dialWrap.parentNode) dialWrap.parentNode.appendChild(tip);
}
function updateFocusHud(){
  var pill=document.getElementById('focusStatPill');
  if(pill){
    var c=cnt(),rounds=Math.floor(c/108),pos=c%108;
    pill.textContent=(currentLang==='hi'?'📿 माला ':'📿 Mala ')+fmt(rounds)+' • '+pos+' / 108';
  }
  var sb=document.getElementById('focusSoundBtn');
  if(sb) sb.textContent=S.sound?'🔔':'🔇';
  var fm=document.getElementById('focusMalaBtn');
  if(fm&&MALA_STYLES[S.malaStyle]) fm.textContent='📿 '+(currentLang==='hi'?MALA_STYLES[S.malaStyle].hi:MALA_STYLES[S.malaStyle].label);
  var eb=document.getElementById('focusExitHudBtn');
  if(eb) eb.textContent=currentLang==='hi'?'✕ बाहर निकलें':'✕ Exit';
  var tip=document.getElementById('focusTip');
  if(tip) tip.textContent=currentLang==='hi'?'गिनने के लिए स्क्रीन पर कहीं भी दबाएं • बाहर निकलने के लिए Esc दबाएं':'Tap anywhere on the screen to count • Press Esc to exit';
}

/* ---------- Screen reader live announcement ---------- */
function announceSR(msg){
  var sr=document.getElementById('srStatus');
  if(sr){sr.textContent='';setTimeout(function(){sr.textContent=msg},30)}
}

var chips=$('#chips');
if(chips!==DUMMY){
  M.forEach(function(m){
    var b=document.createElement('button');
    b.className='chip';b.textContent=m.n;b.dataset.id=m.id;b.setAttribute('role','tab');
    b.onclick=function(){setMantra(m.id,true)};
    chips.appendChild(b);
  });
}

function cnt(){return S.counts[S.mantra]||0}
function tgt(){return S.target>0?S.target:108}
var lastLit=-1,malaPaused=false;

function render(){
  if(!HAS_COUNTER) return;
  var c=cnt(),pos=c%108,rounds=Math.floor(c/108),lit=(pos===0&&c>0)?108:pos;
  $('#num').textContent=fmt(c);
  $('#sRounds').textContent=fmt(rounds);
  $('#sPos').textContent=pos;
  var td=S.days[today()]||0;
  $('#sToday').textContent=fmt(td);
  $('#sLife').textContent=fmt(S.life);

  var stKey=S.malaStyle||'rudraksha';
  beadEls.forEach(function(b,i){
    var isLit=i<lit;
    b.classList.toggle('lit',isLit);
    b.setAttribute('fill','url(#g_'+stKey+(isLit?'_l)':'_u)'));
  });

  if(lit>0&&beadCoords[lit-1]){
    var pt=beadCoords[lit-1];
    if(activeHalo){
      activeHalo.setAttribute('cx',pt.x.toFixed(2));
      activeHalo.setAttribute('cy',pt.y.toFixed(2));
      activeHalo.classList.add('show');
    }
    if(lit!==lastLit&&lit>lastLit){
      var bd=beadEls[lit-1];
      if(bd){bd.classList.add('pop');setTimeout(function(){bd.classList.remove('pop')},260)}
    }
  } else if(activeHalo){
    activeHalo.classList.remove('show');
  }
  lastLit=lit;

  $('#prog').style.strokeDashoffset=PROGC*(1-lit/108);
  var pct=Math.min(100,c/tgt()*100);
  $('#targetBar').style.width=pct+'%';
  $('#targetTxt').textContent=fmt(c)+' / '+fmt(tgt())+(c>=tgt()?(currentLang==='hi'?'  ✅ संकल्प पूर्ण':'  ✅ sankalp complete'):'');
  var gp=Math.min(100,td/Math.max(1,S.goal)*100);
  $('#goalBar').style.width=gp+'%';
  $('#goalTxt').textContent=currentLang==='hi'
    ?(fmt(td)+' / '+fmt(S.goal)+' आज का जाप'+(td>=S.goal?' – लक्ष्य पूर्ण 🙏':''))
    :(fmt(td)+' of '+fmt(S.goal)+' chants today'+(td>=S.goal?' – goal reached 🙏':''));
  drawWeek();
  updateFocusHud();
}

function drawWeek(){
  var w=$('#week');if(w===DUMMY)return;
  w.innerHTML='';var max=1,days=[],i,d;
  for(i=6;i>=0;i--){d=new Date();d.setDate(d.getDate()-i);days.push({k:ymd(d),l:['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()]})}
  days.forEach(function(x){x.v=S.days[x.k]||0;if(x.v>max)max=x.v});
  days.forEach(function(x){
    var c=document.createElement('div');
    var bar=document.createElement('i');
    bar.style.height=Math.max(4,x.v/max*110)+'px';
    bar.title=x.v+' chants';
    c.appendChild(bar);
    var t=document.createElement('span');t.textContent=x.l;
    c.insertBefore(document.createTextNode(x.v?fmt(x.v):''),bar);
    c.appendChild(t);w.appendChild(c);
  });
  var streak=0;d=new Date();if(!(S.days[ymd(d)]>0))d.setDate(d.getDate()-1);
  while(S.days[ymd(d)]>0){streak++;d.setDate(d.getDate()-1)}
  $('#streakTxt').textContent=streak>0
    ?(currentLang==='hi'?'🔥 '+streak+' दिन की लगातार साधना!':'🔥 '+streak+'-day streak. Keep the flame alive!')
    :(currentLang==='hi'?'अपनी स्ट्रीक शुरू करने के लिए आज जाप करें।':'Chant today to begin your streak.');
}

function setMantra(id,scroll){
  S.mantra=id;var m=mById(id);
  $$('.chip').forEach(function(c){
    var on=c.dataset.id===id;
    c.classList.toggle('on',on);
    c.setAttribute('aria-selected',on?'true':'false');
    if(on&&scroll&&c.scrollIntoView){try{c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}catch(e){}}
  });
  var deva=id==='custom'?S.custom.deva:m.d,tr=id==='custom'?S.custom.tr:m.t;
  $('#mDeva').textContent=deva;$('#mDeva').setAttribute('lang','hi');$('#mTr').textContent=tr;
  $('#sub').textContent=currentLang==='hi'?'जाप के लिए दबाएं':'tap to chant';
  lastLit=-1;malaPaused=false;
  if(id==='custom'&&scroll){
    var v=prompt('Type your mantra or name to chant:',S.custom.tr==='My mantra'?'':S.custom.tr);
    if(v){S.custom={deva:'',tr:v};$('#mTr').textContent=v}
  }
  // If drone is currently playing, gently retune to mantra's sacred frequency
  if(droneActive){startDrone()}
  save();render();
}

/* ---------- Web Audio Engine: Custom Tap Sounds + Authentic Temple Bell ---------- */
var AC=null;
function ctx(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
  if(AC&&AC.state==='suspended') AC.resume();
  return AC;
}
function volScale(){return Math.max(0.05,Math.min(1,S.volume||0.75))}

function tone(f,dur,vol,type,t0){
  var a=ctx();if(!a)return;
  var o=a.createOscillator(),g=a.createGain();
  o.type=type||'sine';o.frequency.value=f;
  var t=a.currentTime+(t0||0);
  var v=Math.max(0.0002,vol*volScale());
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(v,t+0.008);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(a.destination);
  o.start(t);o.stop(t+dur+0.05);
}

function playWoodBead(){
  var a=ctx();if(!a)return;
  var t=a.currentTime,v=volScale();
  // Short filtered click + warm wooden resonance (realistic Tulsi/Rudraksha bead)
  var buf=a.createBuffer(1,Math.floor(a.sampleRate*0.028),a.sampleRate);
  var data=buf.getChannelData(0);
  for(var i=0;i<data.length;i++){data[i]=(Math.random()*2-1)*Math.exp(-i/(data.length*0.25))}
  var src=a.createBufferSource();src.buffer=buf;
  var flt=a.createBiquadFilter();flt.type='bandpass';flt.frequency.value=1450;flt.Q.value=2.4;
  var ng=a.createGain();ng.gain.setValueAtTime(0.16*v,t);ng.gain.exponentialRampToValueAtTime(0.0001,t+0.028);
  src.connect(flt);flt.connect(ng);ng.connect(a.destination);src.start(t);
  tone(340,0.065,0.075,'triangle',0);
  tone(680,0.04,0.03,'sine',0);
}

function tick(){
  if(!S.sound||S.soundType==='mute')return;
  var st=S.soundType||'bead';
  if(st==='bead'){playWoodBead()}
  else if(st==='chime'){tone(660,0.18,0.065,'sine',0);tone(1320,0.12,0.028,'sine',0.01)}
  else if(st==='bell'){tone(980,0.22,0.055,'sine',0);tone(2450,0.14,0.022,'triangle',0)}
  else if(st==='drop'){
    var a=ctx();if(!a)return;
    var o=a.createOscillator(),g=a.createGain(),t=a.currentTime;
    o.type='sine';o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(780,t+0.08);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.075*volScale(),t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+0.095);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+0.11);
  }
}

function bell(force){
  if(!force&&(!S.sound||!S.malaBell))return;
  // Rich Indian brass temple ghanta with natural harmonic + metallic partials
  var partials=[
    {f:432,d:3.2,v:0.16,ty:'sine'},
    {f:864,d:2.6,v:0.09,ty:'sine'},
    {f:1192,d:2.0,v:0.055,ty:'triangle'},
    {f:1728,d:1.6,v:0.035,ty:'sine'},
    {f:2380,d:1.1,v:0.02,ty:'sine'},
    {f:216,d:3.5,v:0.07,ty:'sine'}
  ];
  partials.forEach(function(p){tone(p.f,p.d,p.v,p.ty,0)});
}
function vib(p){if(S.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}

/* ---------- toast + burst + float ---------- */
var toastT;
function toast(m){
  var t=$('#toast');if(t===DUMMY)return;
  t.textContent=m;t.classList.add('show');
  clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show')},3000);
}
function burst(n){
  var em=['🪷','🌸','✨','🕉️','🌼'];
  if(!HAS_COUNTER||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var r=$('.tap').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(var i=0;i<n;i++){
    var s=document.createElement('span');s.className='burst';s.textContent=em[i%em.length];
    s.style.left=cx+'px';s.style.top=cy+'px';
    var a=Math.random()*Math.PI*2,d=90+Math.random()*190;
    s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');
    document.body.appendChild(s);
    (function(x){setTimeout(function(){x.remove()},1500)})(s);
  }
}
function spawnTapFloat(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var dial=document.querySelector('.dial');if(!dial)return;
  var sp=document.createElement('span');sp.className='tap-float';sp.textContent='+1';
  dial.appendChild(sp);setTimeout(function(){sp.remove()},760);
  dial.classList.remove('pulse');void dial.offsetWidth;dial.classList.add('pulse');
}

/* ---------- tap logic + Automatic Next Mala ---------- */
function tap(ev,fromLoop){
  if(malaPaused&&!S.autoNextMala&&!fromLoop){
    malaPaused=false;
    $('#sub').textContent=currentLang==='hi'?'जाप के लिए दबाएं':'tap to chant';
  }
  var c=(S.counts[S.mantra]||0)+1;
  S.counts[S.mantra]=c;
  var k=today();S.days[k]=(S.days[k]||0)+1;
  S.life++;
  tick();vib(14);spawnTapFloat();

  if(!fromLoop&&S.tapVoice){
    var mm=mById(S.mantra);
    speakMantra(S.mantra==='custom'?S.custom.tr:(mm.say||mm.d||mm.t),mm);
  }

  if(c%108===0){
    var rd=c/108;
    bell();vib([65,45,65,45,140]);
    if(meruEl){meruEl.classList.add('meru-glow');setTimeout(function(){meruEl.classList.remove('meru-glow')},1800)}
    burst(16);
    var msg=S.autoNextMala
      ?(currentLang==='hi'?'🙏 माला '+rd+' पूर्ण ('+fmt(c)+' जाप) • माला '+(rd+1)+' के लिए जारी रखें':'🙏 Mala '+rd+' complete ('+fmt(c)+' chants) • Ready for Mala '+(rd+1))
      :(currentLang==='hi'?'🙏 माला '+rd+' पूर्ण! अगली माला शुरू करने के लिए दबाएं':'🙏 Mala '+rd+' complete! Tap to begin next mala');
    toast(msg);announceSR(msg);
    if(!S.autoNextMala&&!fromLoop){
      malaPaused=true;
      $('#sub').textContent=currentLang==='hi'?'माला पूर्ण • आगे बढ़ाएं':'Mala done • Tap for next';
    }
  }
  if(c===S.target){
    bell();
    var smsg=currentLang==='hi'?'🪔 '+fmt(c)+' जाप का संकल्प पूर्ण हुआ!':'🪔 Sankalp of '+fmt(c)+' complete! Offer it with gratitude.';
    toast(smsg);announceSR(smsg);burst(24);
  }
  render();save();
}

var tb=$('#tapBtn');
if(tb!==DUMMY){
  tb.addEventListener('pointerdown',function(e){
    var r=tb.getBoundingClientRect(),d=Math.max(r.width,r.height)*.4,s=document.createElement('span');
    s.className='ripple';s.style.width=s.style.height=d+'px';
    s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';
    tb.appendChild(s);setTimeout(function(){s.remove()},650);
    ctx();if(S.wake&&!wl)requestWakeLock(true);
    tap();e.preventDefault();
  });
  tb.addEventListener('keydown',function(e){e.stopPropagation()});
}

document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    if(document.body.classList.contains('focus')){setFocusMode(false);return}
    closeNavMenu();
    return;
  }
  if(!HAS_COUNTER)return;
  var tn=(e.target.tagName||'').toLowerCase();
  if(tn==='input'||tn==='select'||tn==='textarea'||tn==='a'||tn==='summary'||(tn==='button'&&e.target!==tb))return;
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();ctx();tap()}
  else if(e.code==='Backspace'){e.preventDefault();undo()}
});

function undo(){
  var c=cnt();if(c<=0)return;
  S.counts[S.mantra]=c-1;
  var k=today();if(S.days[k]>0)S.days[k]--;
  if(S.life>0)S.life--;
  lastLit=-1;malaPaused=false;
  render();save();
}
$('#undoBtn').onclick=undo;
$('#resetBtn').onclick=function(){
  if(cnt()===0)return;
  var q=currentLang==='hi'?'क्या इस मंत्र की गिनती रीसेट करें? आपका दैनिक और आजीवन रिकॉर्ड सुरक्षित रहेगा।':'Reset the count for this mantra? Your daily history and lifetime total are kept.';
  if(confirm(q)){S.counts[S.mantra]=0;lastLit=-1;malaPaused=false;render();save()}
};
$('#shareBtn').onclick=function(){
  var m=mById(S.mantra),t='I chanted '+fmt(cnt())+' '+(S.mantra==='custom'?S.custom.tr:m.n)+' today on Naam Japa Counter 🙏 '+location.href;
  if(navigator.share){navigator.share({title:'Naam Japa Counter',text:t}).catch(function(){})}
  else if(navigator.clipboard){navigator.clipboard.writeText(t).then(function(){toast(currentLang==='hi'?'क्लिपबोर्ड पर कॉपी हो गया':'Copied to clipboard')})}
  else{prompt('Copy:',t)}
};
var quickSetBtn=document.getElementById('settingsJumpBtn');
if(quickSetBtn){
  quickSetBtn.onclick=function(){
    var sb=document.getElementById('settingsPanel');
    if(sb){sb.scrollIntoView({behavior:'smooth',block:'center'});sb.style.boxShadow='0 0 0 2px var(--gold)';setTimeout(function(){sb.style.boxShadow=''},1200)}
  };
}

/* ---------- target ---------- */
var tsel=$('#target'),tcus=$('#customTarget');
if(tsel!==DUMMY){
  (function(){
    var found=false;
    $$('option',tsel).forEach(function(o){if(o.value==S.target)found=true});
    if(!found&&S.target){tsel.value='custom';tcus.style.display='';tcus.value=S.target}
    else tsel.value=String(S.target);
  })();
  tsel.onchange=function(){
    if(tsel.value==='custom'){tcus.style.display='';tcus.focus()}
    else{tcus.style.display='none';S.target=+tsel.value;render();save()}
  };
  tcus.oninput=function(){var v=parseInt(tcus.value,10);if(v>0){S.target=v;render();save()}};
}

/* ---------- Wake Lock (Keep Screen Awake) ---------- */
var wl=null,keepAliveNode=null;
function updateWakeUI(active){
  var pill=document.getElementById('wakePill');
  if(pill){
    pill.classList.toggle('on',!!active);
    pill.textContent=currentLang==='hi'?'सक्रिय':'Active';
  }
}
function startSilentKeepAlive(){
  try{
    var a=ctx();if(!a||keepAliveNode)return;
    var o=a.createOscillator(),g=a.createGain();
    o.frequency.value=20;g.gain.value=0.00001;
    o.connect(g);g.connect(a.destination);o.start();
    keepAliveNode={o:o,g:g};
  }catch(e){}
}
function stopSilentKeepAlive(){
  if(keepAliveNode){try{keepAliveNode.o.stop()}catch(e){} keepAliveNode=null}
}
function requestWakeLock(silent){
  if('wakeLock' in navigator){
    navigator.wakeLock.request('screen').then(function(l){
      wl=l;updateWakeUI(true);
      l.addEventListener('release',function(){wl=null;if(!S.wake)updateWakeUI(false)});
    }).catch(function(){
      startSilentKeepAlive();updateWakeUI(true);
      if(!silent) toast(currentLang==='hi'?'स्क्रीन चालू रखने का मोड सक्रिय है':'Keep screen awake active');
    });
  } else {
    startSilentKeepAlive();updateWakeUI(true);
    if(!silent) toast(currentLang==='hi'?'स्क्रीन चालू रखने का बैकअप मोड सक्रिय है':'Keep screen awake fallback active');
  }
}
function releaseWakeLock(){
  if(wl){try{wl.release()}catch(e){} wl=null}
  stopSilentKeepAlive();updateWakeUI(false);
}
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='visible'&&(S.wake||loopActive||document.body.classList.contains('focus'))){
    requestWakeLock(true);
  }
});

/* ---------- Enhanced Settings Panel Bindings ---------- */
var oS=$('#optSound'),oV=$('#optVib'),oW=$('#optWake');
var oBell=$('#optMalaBell'),oAutoNext=$('#optAutoNext'),oTapVoice=$('#optTapVoice');
var selSound=$('#soundType'),rngVol=$('#soundVol'),volVal=$('#soundVolTxt'),btnTestBell=$('#testBellBtn');

if(oS!==DUMMY){oS.checked=!!S.sound;oS.onchange=function(){S.sound=oS.checked;save();updateFocusHud();if(S.sound)tick()}}
if(oV!==DUMMY){oV.checked=!!S.vib;oV.onchange=function(){S.vib=oV.checked;save();vib(30)}}
if(oW!==DUMMY){
  oW.checked=!!S.wake;
  oW.onchange=function(){
    S.wake=oW.checked;save();
    if(S.wake) requestWakeLock(false);
    else releaseWakeLock();
  };
  if(S.wake) requestWakeLock(true);
}
if(oBell!==DUMMY){oBell.checked=!!S.malaBell;oBell.onchange=function(){S.malaBell=oBell.checked;save();if(S.malaBell)bell(true)}}
if(oAutoNext!==DUMMY){oAutoNext.checked=!!S.autoNextMala;oAutoNext.onchange=function(){S.autoNextMala=oAutoNext.checked;malaPaused=false;save()}}
if(oTapVoice!==DUMMY){oTapVoice.checked=!!S.tapVoice;oTapVoice.onchange=function(){S.tapVoice=oTapVoice.checked;save()}}
if(selSound!==DUMMY){
  selSound.value=S.soundType||'bead';
  selSound.onchange=function(){S.soundType=selSound.value;S.sound=(selSound.value!=='mute');if(oS!==DUMMY)oS.checked=S.sound;save();tick()};
}
if(rngVol!==DUMMY){
  rngVol.value=Math.round((S.volume||0.75)*100);
  if(volVal!==DUMMY) volVal.textContent=rngVol.value+'%';
  rngVol.oninput=function(){
    S.volume=Math.max(0.1,Math.min(1,+rngVol.value/100));
    if(volVal!==DUMMY) volVal.textContent=rngVol.value+'%';
    if(droneNodes&&droneNodes.gain&&AC){try{droneNodes.gain.gain.setTargetAtTime(0.09*volScale(),AC.currentTime,0.1)}catch(e){}}
    save();
  };
}
if(btnTestBell!==DUMMY){btnTestBell.onclick=function(){ctx();bell(true)}}

$$('[data-mala-opt]').forEach(function(btn){
  btn.onclick=function(){applyMalaStyle(btn.getAttribute('data-mala-opt'))};
});
$$('[data-theme-opt]').forEach(function(btn){
  btn.onclick=function(){S.theme=btn.getAttribute('data-theme-opt');applyTheme();save()};
});

if($('#goal')!==DUMMY){
  $('#goal').value=S.goal;
  $('#goal').oninput=function(){var v=parseInt(this.value,10);if(v>0){S.goal=v;render();save()}};
}

/* ---------- auto speed ---------- */
var aS=$('#autoSpeed');
if(aS!==DUMMY){
  aS.oninput=function(){$('#autoTxt').textContent=(+aS.value).toFixed(1)+' s / chant'};
}

/* ---------- Better Full-Screen Focus Mode ---------- */
function setFocusMode(on){
  if(!HAS_COUNTER)return;
  ensureFocusHud();
  document.body.classList.toggle('focus',!!on);
  var f=$('#focusBtn');
  if(f!==DUMMY){
    var t=T_DICT[currentLang]||T_DICT.en;
    f.textContent=on?t.btnFocusExit:t.btnFocus;
    f.setAttribute('aria-pressed',on?'true':'false');
  }
  updateFocusHud();
  if(on){
    window.scrollTo(0,0);
    requestWakeLock(true);
    var r=document.documentElement;
    if(r.requestFullscreen) r.requestFullscreen().catch(function(){});
  } else {
    if(!S.wake&&!loopActive) releaseWakeLock();
    if(document.fullscreenElement&&document.exitFullscreen) document.exitFullscreen().catch(function(){});
  }
}
$('#focusBtn').onclick=function(){setFocusMode(!document.body.classList.contains('focus'))};
document.addEventListener('fullscreenchange',function(){
  if(!document.fullscreenElement&&document.body.classList.contains('focus')) setFocusMode(false);
});

/* ---------- 5 Counter Themes ---------- */
function applyTheme(){
  var valid=['dark','light','vrindavan','forest','ivory'];
  if(valid.indexOf(S.theme)===-1) S.theme='dark';
  document.documentElement.setAttribute('data-theme',S.theme);
  var isLight=(S.theme==='light'||S.theme==='ivory');
  $('#themeBtn').textContent=isLight?'☀️':'🌙';
  $$('[data-theme-opt]').forEach(function(btn){
    var on=btn.getAttribute('data-theme-opt')===S.theme;
    btn.classList.toggle('on',on);
    btn.setAttribute('aria-pressed',on?'true':'false');
  });
}
$('#themeBtn').onclick=function(){
  S.theme=(S.theme==='dark'||S.theme==='vrindavan'||S.theme==='forest')?'light':'dark';
  applyTheme();save();
};
applyTheme();

/* ---------- tools ---------- */
function showTab(id){$$('.tab').forEach(function(t){t.classList.toggle('on',t.dataset.t===id)});$$('.tool').forEach(function(t){t.classList.toggle('on',t.id===id)})}
$$('.tab').forEach(function(t){t.onclick=function(){showTab(t.dataset.t)}});
$$('footer [data-tab]').forEach(function(a){a.addEventListener('click',function(){showTab(a.dataset.tab)})});
$$('footer [data-m]').forEach(function(a){a.addEventListener('click',function(){setMantra(a.dataset.m,false)})});

/* mantra calculator */
function fmtDur(sec){var h=Math.floor(sec/3600),m=Math.round((sec%3600)/60);if(m===60){h++;m=0}return (h?h+' h ':'')+m+' min'}
function calc(){
  if($('#cRounds')===DUMMY)return;
  var r=+$('#cRounds').value||0,b=+$('#cBeads').value||0,s=+$('#cSec').value||0,t=+$('#cTarget').value||0;
  var per=r*b,sec=per*s,days=per>0?Math.ceil(t/per):0,end=new Date();end.setDate(end.getDate()+days);
  $('#cOut').innerHTML='<p class="hint">Daily practice</p><div class="big">'+fmt(per)+' chants</div><p>⏱ About <strong>'+fmtDur(sec)+'</strong> per day ('+fmtDur(b*s)+' per round)</p><hr style="border:0;border-top:1px solid var(--card-b);margin:12px 0"><p class="hint">Sankalp of '+fmt(t)+' chants</p><div class="big">'+(per>0?fmt(days)+' days':'–')+'</div><p>'+(per>0?'📅 Finish around <strong>'+end.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})+'</strong> if you chant daily.':'Enter your daily malas.')+'</p>';
}
['cRounds','cBeads','cSec','cTarget'].forEach(function(i){if($('#'+i)!==DUMMY)$('#'+i).oninput=calc});calc();

/* Brahma muhurta */
function ymdIn(tz,add){var d=new Date(Date.now()+add*864e5);var p=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(d).split('-');return {y:+p[0],m:+p[1],d:+p[2]}}
function sunrise(lat,lon,tz,add){
  var rad=Math.PI/180,p=ymdIn(tz,add),jd0=Date.UTC(p.y,p.m-1,p.d,12)/864e5+2440587.5;
  var n=Math.ceil(jd0-2451545+0.0008),Js=n-lon/360,Mm=(357.5291+0.98560028*Js)%360;
  var C=1.9148*Math.sin(Mm*rad)+0.02*Math.sin(2*Mm*rad)+0.0003*Math.sin(3*Mm*rad);
  var lam=(Mm+C+180+102.9372)%360,Jt=2451545+Js+0.0053*Math.sin(Mm*rad)-0.0069*Math.sin(2*lam*rad);
  var sd=Math.sin(lam*rad)*Math.sin(23.4397*rad),cd=Math.cos(Math.asin(sd));
  var cw=(Math.sin(-0.833*rad)-Math.sin(lat*rad)*sd)/(Math.cos(lat*rad)*cd);
  if(cw>1||cw<-1)return null;
  var w0=Math.acos(cw)/rad,Jr=Jt-w0/360;return (Jr-2440587.5)*864e5;
}
var geo=null;
function bmRender(){
  if($('#bmCity')===DUMMY)return;
  var add=+$('#bmDay').value,man=$('#bmManual').value,sr,tz,label;
  var out=$('#bmOut');
  function f(ms){return new Date(ms).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:tz})}
  if(man){var parts=man.split(':'),d=new Date();d.setDate(d.getDate()+add);d.setHours(+parts[0],+parts[1],0,0);sr=d.getTime();tz=undefined;label='your sunrise'}
  else if(geo){tz=undefined;sr=sunrise(geo.lat,geo.lon,undefined,add);label='your location'}
  else{var c=$('#bmCity').value.split(',');tz='Asia/Kolkata';sr=sunrise(+c[0],+c[1],tz,add);label=$('#bmCity').options[$('#bmCity').selectedIndex].text}
  if(!sr){out.innerHTML='<p>Sunrise could not be calculated for this location. Please enter sunrise manually.</p>';return}
  var s=sr-96*6e4,e=sr-48*6e4;
  var dname=add?'Tomorrow':'Today';
  out.innerHTML='<p class="hint">'+dname+' – '+label+'</p><div class="big">'+f(s)+' – '+f(e)+'</div><p>🌅 Brahma Muhurta window</p><hr style="border:0;border-top:1px solid var(--card-b);margin:12px 0"><p>Sunrise: <strong>'+f(sr)+'</strong></p><p class="hint">Brahma Muhurta = 96 to 48 minutes before sunrise. Timings are calculated approximations; check a local panchang for exact religious observances.</p>';
}
$('#bmCity').onchange=function(){geo=null;bmRender()};$('#bmDay').onchange=bmRender;$('#bmManual').oninput=bmRender;
$('#bmGeo').onclick=function(){if(!navigator.geolocation){toast('Location is not supported');return}navigator.geolocation.getCurrentPosition(function(p){geo={lat:p.coords.latitude,lon:p.coords.longitude};$('#bmManual').value='';bmRender();toast('Using your location')},function(){toast('Location permission denied')})};
bmRender();

/* breathing */
var bT=null,bPh=0,bLeft=0,names=['Inhale','Hold','Exhale','Hold'];
function bStep(){var sec=+$('#bSec').value,br=$('#breath');
  if(bLeft<=0){bPh=(bPh+1)%4;bLeft=sec;br.style.transitionDuration=sec+'s';if(bPh===0)br.style.transform='scale(1.45)';if(bPh===2)br.style.transform='scale(.8)'}
  br.textContent=names[bPh]+' '+bLeft;$('#bInfo').textContent='Phase: '+names[bPh]+' ('+sec+' s each).';bLeft--;
}
$('#bBtn').onclick=function(){var br=$('#breath');if(bT){clearInterval(bT);bT=null;br.textContent='Ready';br.style.transform='scale(1)';this.textContent='▶ Start';return}
  bPh=3;bLeft=0;this.textContent='⏹ Stop';bStep();bT=setInterval(bStep,1000)};

/* cards */
function makeCells(id,key,quarter,persist,chart){
  var box=$('#'+id);var arr=chart?[]:(S.prad||[]);
  for(var i=1;i<=108;i++){(function(i){var c=document.createElement('button');c.className='cell'+(i%27===0?' q':'');c.textContent=i;c.setAttribute('aria-label',(chart?'Number ':'Pradakshina ')+i);
    if(!chart&&arr.indexOf(i)>-1)c.classList.add('on');
    c.onclick=function(){if(chart){$$('#'+id+' .cell').forEach(function(x,j){x.classList.toggle('on',j<i)});return}
      var idx=arr.indexOf(i);if(idx>-1){arr.splice(idx,1);c.classList.remove('on')}else{arr.push(i);c.classList.add('on')}S.prad=arr;save();pradTxt();if(arr.length===108){bell();toast('🛕 108 pradakshinas complete! Jai Shri Radhe');burst(18)}};
    box.appendChild(c)})(i)}
}
function pradTxt(){$('#pradTxt').textContent=(S.prad||[]).length+' / 108 pradakshinas marked'}
if($('#pradCells')!==DUMMY){makeCells('pradCells','prad',true,true,false);pradTxt()}
if($('#chartCells')!==DUMMY){makeCells('chartCells','chart',true,false,true);var cc=$$('#chartCells .cell');var dn=['०','१','२','३','४','५','६','७','८','९'];cc.forEach(function(c,i){var n=String(i+1),dv='';for(var q=0;q<n.length;q++)dv+=dn[+n[q]];c.title=dv})}
$('#pradReset').onclick=function(){if(confirm('Reset your pradakshina card?')){S.prad=[];$$('#pradCells .cell').forEach(function(c){c.classList.remove('on')});save();pradTxt()}};

/* mantra cards */
(function(){var box=$('#mantraCards');if(box===DUMMY)return;M.filter(function(m){return m.id!=='custom'}).forEach(function(m){var d=document.createElement('div');d.className='card mcard reveal';d.innerHTML='<h3>'+m.n+'</h3><div class="deva" lang="hi">'+m.d+'</div><p><em>'+m.t+'</em></p><p><strong>Meaning:</strong> '+m.mean+'</p><p><strong>Often chanted for:</strong> '+m.use+'</p>';var b=document.createElement('button');b.className='small-btn';b.textContent='Use in counter →';b.onclick=function(){setMantra(m.id,false);document.getElementById('counter-sec').scrollIntoView({behavior:'smooth'})};d.appendChild(b);if(m.slug){var l=document.createElement('a');l.href='/'+m.slug+'/';l.textContent='Full guide →';l.style.cssText='margin-left:12px;font-size:.88rem';d.appendChild(l)}box.appendChild(d)})})();

/* reveal + count-up */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
$$('.reveal').forEach(function(r){io.observe(r)});
$$('.count').forEach(function(c){var to=+c.dataset.to,i=0,st=Math.max(1,Math.round(to/40));var t=setInterval(function(){i+=st;if(i>=to){i=to;clearInterval(t)}c.textContent=i},28)});
$('#yr').textContent=new Date().getFullYear();

/* init from hash or page mantra */
var pre=document.body.getAttribute('data-mantra'),h=location.hash.replace('#','');
var init=M.some(function(m){return m.id===pre})?pre:(M.some(function(m){return m.id===h})?h:S.mantra);
if(HAS_COUNTER){applyMalaStyle(S.malaStyle)}
if(HAS_COUNTER||$('#mantraCards')!==DUMMY){setMantra(init,false)}

/* ---------- Improved Navigation Menu (Backdrop, Accordion, Active Page) ---------- */
var mb=document.getElementById('menuBtn'),nv=document.getElementById('mainNav');
var navBg=document.createElement('div');navBg.className='nav-backdrop';document.body.appendChild(navBg);
function closeNavMenu(){
  if(nv&&nv.classList.contains('open')){
    nv.classList.remove('open');
    if(mb)mb.setAttribute('aria-expanded','false');
    navBg.classList.remove('show');
  }
  $$('.dd.open').forEach(function(d){d.classList.remove('open');var bt=d.querySelector('button');if(bt)bt.setAttribute('aria-expanded','false')});
}
navBg.addEventListener('click',closeNavMenu);
if(mb&&nv){
  mb.addEventListener('click',function(){
    var o=nv.classList.toggle('open');
    mb.setAttribute('aria-expanded',o?'true':'false');
    navBg.classList.toggle('show',o);
  });
}
$$('.dd>button').forEach(function(b){
  b.addEventListener('click',function(e){
    e.stopPropagation();
    var p=b.parentNode,wasOpen=p.classList.contains('open');
    $$('.dd.open').forEach(function(other){
      if(other!==p){other.classList.remove('open');var ob=other.querySelector('button');if(ob)ob.setAttribute('aria-expanded','false')}
    });
    p.classList.toggle('open',!wasOpen);
    b.setAttribute('aria-expanded',(!wasOpen)?'true':'false');
  });
});
document.addEventListener('click',function(e){
  if(!e.target.closest('header.nav')) $$('.dd.open').forEach(function(d){d.classList.remove('open');var bt=d.querySelector('button');if(bt)bt.setAttribute('aria-expanded','false')});
});
// Highlight active page in navbar
(function(){
  var cur=location.pathname.replace(/index\.html$/,'');
  $$('header nav a').forEach(function(a){
    var href=a.getAttribute('href');
    if(href&&href===cur) a.setAttribute('aria-current','page');
  });
})();

/* repeat writer (likhit japa sheet) */
$$('.repbox').forEach(function(box){
  var txt=box.getAttribute('data-text'),n=+box.getAttribute('data-n')||108,g=box.querySelector('.repgrid'),i;
  for(i=1;i<=n;i++){var s=document.createElement('span');s.innerHTML='<b>'+i+'</b>';s.appendChild(document.createTextNode(txt));g.appendChild(s)}
  var cp=box.querySelector('[data-act=copy]'),pr=box.querySelector('[data-act=print]');
  if(cp)cp.onclick=function(){var all=[];for(var k=0;k<n;k++)all.push(txt);var t=all.join(' ');if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Copied '+n+' times')});else prompt('Copy:',t)};
  if(pr)pr.onclick=function(){window.print()};
});

/* Brahma muhurta city table */
var bt=document.getElementById('bmTable');
if(bt){
  var rows=$$('tbody tr',bt),dd=document.getElementById('bmDate');
  function fillTable(){
    var p=ymdIn('Asia/Kolkata',1);
    if(dd)dd.textContent=new Date(Date.UTC(p.y,p.m-1,p.d)).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
    rows.forEach(function(r){
      var la=+r.getAttribute('data-lat'),lo=+r.getAttribute('data-lon'),sr=sunrise(la,lo,'Asia/Kolkata',1);
      if(!sr)return;
      function f(ms){return new Date(ms).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'})}
      var c=r.children;c[1].textContent=f(sr-96*6e4);c[2].textContent=f(sr-48*6e4);c[3].textContent=f(sr);
    });
  }
  fillTable();
}

/* ---------- Service Worker & Offline Experience ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:'){
  window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});
}
var offBar=document.createElement('div');
offBar.className='offline-bar';offBar.setAttribute('role','status');
offBar.textContent='📴 Offline mode • Counts save locally';
document.body.appendChild(offBar);
function syncOnlineUI(){
  var off=!navigator.onLine;
  offBar.classList.toggle('show',off);
  offBar.textContent=currentLang==='hi'?'📴 ऑफ़लाइन मोड • गिनती सुरक्षित सेव हो रही है':'📴 Offline mode • Counts save locally';
}
window.addEventListener('offline',function(){syncOnlineUI();toast(currentLang==='hi'?'📴 आप ऑफ़लाइन हैं — जप काउंटर बिना इंटरनेट के चलता रहेगा':'📴 Offline — Japa Counter keeps working & saving locally')});
window.addEventListener('online',function(){syncOnlineUI();toast(currentLang==='hi'?'🌐 इंटरनेट पुनः जुड़ गया है':'🌐 Back online')});
syncOnlineUI();

/* Full-screen tap for Zen chanting */
document.addEventListener('pointerdown',function(e){
  if(!HAS_COUNTER)return;
  if(e.target.closest('button, a, input, select, textarea, label, .chips, .menu, nav, footer, .controls, .stat, .focus-hud')) return;
  if(document.body.classList.contains('focus')||e.target.closest('.dial')){
    ctx();tap();
  }
});

/* ---------- Mantra-Specific Audio Chanting Loop & Tanpura Drone ---------- */
var droneActive=false,droneNodes=null,loopActive=false,loopTimer=null,loopCount=0,loopMax=108,sessionSeconds=0,sessionTimer=null;
var cachedVoices=[];
function loadVoices(){
  if('speechSynthesis' in window){try{cachedVoices=window.speechSynthesis.getVoices()||[]}catch(e){}}
}
loadVoices();
if('speechSynthesis' in window&&window.speechSynthesis.onvoiceschanged!==undefined){
  window.speechSynthesis.onvoiceschanged=loadVoices;
}
function pickIndianVoice(){
  if(!cachedVoices.length) loadVoices();
  var v=null;
  for(var i=0;i<cachedVoices.length;i++){if(/hi[-_]IN/i.test(cachedVoices[i].lang)){v=cachedVoices[i];break}}
  if(!v){for(var j=0;j<cachedVoices.length;j++){if(/en[-_]IN/i.test(cachedVoices[j].lang)){v=cachedVoices[j];break}}}
  return v;
}

function startDrone(){
  var a=ctx();if(!a)return;
  stopDrone(true);
  try{
    var m=mById(S.mantra);
    var baseF=m.freq||136.1;
    var osc1=a.createOscillator(),osc2=a.createOscillator(),osc3=a.createOscillator();
    var masterGain=a.createGain(),filter=a.createBiquadFilter();
    osc1.type='sine';osc1.frequency.setValueAtTime(baseF,a.currentTime);
    osc2.type='sine';osc2.frequency.setValueAtTime(baseF*1.5,a.currentTime); // Pancham (5th)
    osc3.type='triangle';osc3.frequency.setValueAtTime(baseF*0.5,a.currentTime); // Kharaja (Lower octave)
    filter.type='lowpass';filter.frequency.setValueAtTime(420,a.currentTime);
    masterGain.gain.setValueAtTime(0.001,a.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.09*volScale(),a.currentTime+2.0);
    osc1.connect(filter);osc2.connect(filter);osc3.connect(filter);
    filter.connect(masterGain);masterGain.connect(a.destination);
    osc1.start();osc2.start();osc3.start();
    droneNodes={osc1:osc1,osc2:osc2,osc3:osc3,gain:masterGain};
    droneActive=true;
    updateAudioUI();
  }catch(e){}
}

function stopDrone(immediate){
  if(droneNodes){
    var dn=droneNodes;droneNodes=null;
    try{
      var a=ctx();
      if(!immediate&&a&&dn.gain){
        dn.gain.gain.setValueAtTime(Math.max(0.0002,dn.gain.gain.value),a.currentTime);
        dn.gain.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+0.9);
        setTimeout(function(){try{dn.osc1.stop();dn.osc2.stop();dn.osc3.stop()}catch(e){}},1000);
      } else {
        dn.osc1.stop();dn.osc2.stop();dn.osc3.stop();
      }
    }catch(e){}
  }
  droneActive=false;
  updateAudioUI();
}

function speakMantra(text,mantraObj){
  if(!('speechSynthesis' in window)||!text)return;
  try{
    window.speechSynthesis.cancel();
    var ut=new SpeechSynthesisUtterance(text);
    var v=pickIndianVoice();
    if(v) ut.voice=v;
    ut.lang=(v&&v.lang)?v.lang:'hi-IN';
    ut.rate=(mantraObj&&mantraObj.rate)?mantraObj.rate:0.86;
    ut.pitch=(mantraObj&&mantraObj.pitch)?mantraObj.pitch:0.95;
    ut.volume=volScale();
    window.speechSynthesis.speak(ut);
  }catch(e){}
}

window.toggleChantLoop=function(){
  if(loopActive){stopChantLoop()}
  else{var modeSelect=document.getElementById('audioLoopMode');startChantLoop(modeSelect?modeSelect.value:'108')}
};
window.toggleDroneOnly=function(){
  if(droneActive&&!loopActive){stopDrone()}else{startDrone()}
  updateAudioUI();
};

function startChantLoop(mode){
  ctx();stopChantLoop();
  loopActive=true;loopCount=0;
  if(mode==='108')loopMax=108;
  else if(mode==='540')loopMax=540;
  else if(mode==='1008')loopMax=1008;
  else loopMax=999999;

  requestWakeLock(true);
  var tanpuraCheck=document.getElementById('optTanpura');
  if(!tanpuraCheck||tanpuraCheck.checked) startDrone();

  sessionSeconds=0;
  if(sessionTimer)clearInterval(sessionTimer);
  sessionTimer=setInterval(function(){
    sessionSeconds++;
    var m=Math.floor(sessionSeconds/60),s=sessionSeconds%60;
    var elT=document.getElementById('audioSessionTime');
    if(elT) elT.textContent=(m<10?'0':'')+m+':'+(s<10?'0':'')+s;
  },1000);

  function loopTick(){
    if(!loopActive)return;
    tap(null,true);
    loopCount++;
    var voiceCheck=document.getElementById('optChantVoice');
    if(voiceCheck&&voiceCheck.checked){
      var m=mById(S.mantra);
      var chantPhrase=(S.mantra==='custom'?S.custom.tr:(m.say||m.d||m.t));
      speakMantra(chantPhrase,m);
    }
    updateAudioUI();
    if(loopCount>=loopMax){
      stopChantLoop();
      toast(currentLang==='hi'?'🙏 '+fmt(loopMax)+' मंत्र लूप पूर्ण हुआ!':'🙏 Guided '+fmt(loopMax)+' chant loop complete!');
      return;
    }
    var speed=(aS&&+aS.value)?+aS.value:3.0;
    loopTimer=setTimeout(loopTick,speed*1000);
  }
  loopTick();
  updateAudioUI();
}

function stopChantLoop(){
  loopActive=false;
  if(loopTimer){clearTimeout(loopTimer);loopTimer=null}
  if(sessionTimer){clearInterval(sessionTimer);sessionTimer=null}
  if('speechSynthesis' in window){try{window.speechSynthesis.cancel()}catch(e){}}
  stopDrone();
  if(!S.wake&&!document.body.classList.contains('focus')) releaseWakeLock();
  updateAudioUI();
}

function updateAudioUI(){
  var t=T_DICT[currentLang]||T_DICT.en;
  var btn=document.getElementById('chantLoopBtn');
  var eq=document.getElementById('audioEq');
  var status=document.getElementById('audioLoopStatus');
  var dBtn=document.getElementById('ambientDroneBtn');
  if(btn){btn.textContent=loopActive?t.btnLoopStop:t.btnLoopStart;btn.classList.toggle('active',loopActive)}
  if(dBtn){dBtn.textContent=(droneActive&&!loopActive)?t.btnDroneStop:t.btnDroneOnly}
  if(eq){eq.classList.toggle('playing',loopActive||droneActive)}
  if(status){
    if(loopActive){status.textContent=(currentLang==='hi'?'लूप चालू • ':'Loop running • ')+loopCount+' / '+(loopMax>10000?'∞':loopMax)}
    else if(droneActive){status.textContent=currentLang==='hi'?'ॐ तानपुरा ध्वनि चालू है':'Meditative Om drone active'}
    else{status.textContent=t.audioReady}
  }
}

/* ---------- Multi-Language Toggle (Default: English) ---------- */
var currentLang='en';
var PAGE_HI=(document.documentElement.getAttribute('lang')==='hi');
try{var savedLang=localStorage.getItem('njs_lang');if(savedLang==='hi'||savedLang==='en')currentLang=savedLang}catch(e){}
if(PAGE_HI)currentLang='hi';

var T_DICT={
  hi:{
    langBtn:'A / अ English',subTap:'जाप के लिए दबाएं',
    sRounds:'पूरी हुई मालाएं',sPos:'इस माला में गिने गए',sToday:'आज का कुल जाप',sLife:'आजीवन कुल जाप',
    pTarget:'🎯 संकल्प (माला लक्ष्य)',pSettings:'⚙️ सेटिंग्स व माला डिज़ाइन',pAudio:'🎧 ऑडियो जाप लूप व ध्यान',pGoal:'📅 दैनिक लक्ष्य व स्ट्रीक',
    swSound:'🔔 ध्वनि',swBell:'🛕 १०८ माला घंटी',swVib:'📳 कंपन',swWake:'💡 स्क्रीन चालू रखें',
    swAutoNext:'♾️ अगली माला स्वतः',swTapVoice:'🗣️ हर टैप पर मंत्र',
    swVoice:'🎙️ मंत्र ध्वनि',swDrone:'🪕 ॐ तानपुरा',
    btnUndo:'↶ पूर्ववत',btnReset:'⟲ रीसेट',btnFocus:'⛶ ध्यान मोड',btnFocusExit:'✕ ध्यान मोड बंद',btnShare:'📤 शेयर',btnSettings:'⚙️ सेटिंग्स',
    btnLoopStart:'▶ १०८ जाप लूप शुरू करें',btnLoopStop:'⏹ जाप लूप रोकें',
    btnDroneOnly:'🪕 केवल ॐ ध्वनि',btnDroneStop:'⏹ ॐ ध्वनि रोकें',audioReady:'ऑडियो लूप तैयार है',
    lblMala:'माला डिज़ाइन',lblTheme:'थीम चुनें',lblSound:'गिनती की ध्वनि व वॉल्यूम',lblOpts:'अन्य विकल्प',btnTestBell:'🔔 घंटी सुनें',
    tabCalc:'🧮 मंत्र कैलकुलेटर',tabBm:'🌅 ब्रह्म मुहूर्त समय',tabBreath:'🌬️ प्राणायाम (श्वास)',tabPrad:'🛕 १०८ परिक्रमा कार्ड',tab108:'🔢 १ से १०८ गिनती'
  },
  en:{
    langBtn:'अ / A हिंदी',subTap:'tap to chant',
    sRounds:'Rounds of 108',sPos:'In this round',sToday:'Today (all)',sLife:'Lifetime',
    pTarget:'🎯 Sankalp (target)',pSettings:'⚙️ Settings & Mala Design',pAudio:'🎧 Audio Chanting Loop & Auto Japa',pGoal:'📅 Daily goal & streak',
    swSound:'🔔 Sound',swBell:'🛕 108 Temple Bell',swVib:'📳 Vibration',swWake:'💡 Keep screen awake',
    swAutoNext:'♾️ Auto next mala',swTapVoice:'🗣️ Voice on tap',
    swVoice:'🎙️ Mantra voice',swDrone:'🪕 Om drone',
    btnUndo:'↶ Undo',btnReset:'⟲ Reset',btnFocus:'⛶ Focus mode',btnFocusExit:'✕ Exit focus',btnShare:'📤 Share',btnSettings:'⚙️ Settings',
    btnLoopStart:'▶ Start 108 Chant Loop',btnLoopStop:'⏹ Stop Chant Loop',
    btnDroneOnly:'🪕 Om drone only',btnDroneStop:'⏹ Stop Drone',audioReady:'Audio loop ready',
    lblMala:'Mala Design',lblTheme:'Counter Theme',lblSound:'Counting Sound & Volume',lblOpts:'Preferences',btnTestBell:'🔔 Test Bell',
    tabCalc:'🧮 Mantra Calculator',tabBm:'🌅 Brahma Muhurta',tabBreath:'🌬️ Sama Vritti Pranayama',tabPrad:'🛕 108 Pradakshina Card',tab108:'🔢 1 to 108 Counting'
  }
};

var EXTRA_HI={
  opt:{'27':'२७ – पाव माला','54':'५४ – आधी माला','108':'१०८ – एक पूरी माला','216':'२१६ – दो माला','540':'५४० – पाँच माला','1008':'१००८ – दस माला','custom':'अपनी संख्या…'},
  loop:{'108':'१०८ जाप (१ माला)','540':'५४० जाप (५ माला)','1008':'१००८ जाप (१० माला)','infinite':'लगातार जाप लूप'},
  snd:{'bead':'लकड़ी के मनके की ध्वनि','chime':'मधुर घंटी (Chime)','bell':'छोटी मंदिर घंटी','drop':'जल बूंद (Soft Drop)','mute':'मौन (Silent)'},
  goal:'दैनिक लक्ष्य (जाप)',
  priv:'🔒 आपकी गिनती सिर्फ़ आपके इस डिवाइस के ब्राउज़र में सेव होती है। कोई खाता या सर्वर नहीं।',
  audio:'लगातार १०८ जाप का लूप और ध्यान के लिए ॐ ध्वनि। जाप के समय स्क्रीन चालू रहती है।'
};

function applyExtra(lang){
  var hi=(lang==='hi');
  function sv(el,key,val){if(!el)return;if(el.getAttribute('data-en-'+key)===null)el.setAttribute('data-en-'+key,el.textContent);el.textContent=hi?val:el.getAttribute('data-en-'+key)}
  $$('#target option').forEach(function(o){var v=EXTRA_HI.opt[o.value];if(v)sv(o,'o',v)});
  $$('#audioLoopMode option').forEach(function(o){var v=EXTRA_HI.loop[o.value];if(v)sv(o,'o',v)});
  $$('#soundType option').forEach(function(o){var v=EXTRA_HI.snd[o.value];if(v)sv(o,'s',v)});
  $$('label.hint').forEach(function(l){if(l.getAttribute('for')==='goal')sv(l,'g',EXTRA_HI.goal)});
  $$('.hint').forEach(function(h){
    var t0=h.getAttribute('data-en-h')||h.textContent;
    if(t0.indexOf('Your counts are saved only')!==-1) sv(h,'h',EXTRA_HI.priv);
    else if(t0.indexOf('Continuous 108-chant loop')!==-1) sv(h,'h',EXTRA_HI.audio);
  });
}

function setLabelText(inputId,text){
  var inp=document.getElementById(inputId);
  if(!inp||!inp.parentNode)return;
  var lbl=inp.parentNode;
  var pill=lbl.querySelector('.wake-pill');
  lbl.innerHTML='';
  lbl.appendChild(inp);
  lbl.appendChild(document.createTextNode(' '+text));
  if(pill){lbl.appendChild(document.createTextNode(' '));lbl.appendChild(pill)}
}

var SITE_HI_EXACT={
  'Naam Japa Counter':'नाम जप काउंटर','Counters ▾':'काउंटर ▾','Mantras ▾':'मंत्र ▾','Tools ▾':'उपकरण ▾','Guides ▾':'गाइड ▾',
  'Blog':'ब्लॉग','Contact':'संपर्क','Contact Us':'संपर्क करें','About Us':'हमारे बारे में','Privacy Policy':'गोपनीयता नीति','Terms & Conditions':'नियम व शर्तें',
  'Company':'जानकारी','Mantras':'मंत्र','Tools':'उपकरण','Guides':'गाइड',
  'Japa Counter Online':'ऑनलाइन जप काउंटर','Mantra Counter Online':'ऑनलाइन मंत्र काउंटर','Mala Counter / Digital Mala':'डिजिटल माला काउंटर',
  'Chanting Counter Online':'ऑनलाइन जाप काउंटर','108 Japa Counter Online':'१०८ जप काउंटर ऑनलाइन','Naam Japa Counter App':'नाम जप काउंटर ऐप',
  'Radha Naam Japa Counter':'राधा नाम जप काउंटर','Ram Naam Japa Counter':'राम नाम जप काउंटर','Om Namah Shivaya Counter':'ॐ नमः शिवाय काउंटर',
  'Hare Krishna Counter':'हरे कृष्ण काउंटर','Hare Krishna Maha Mantra Counter':'हरे कृष्ण महामंत्र काउंटर','Om Gam Ganapataye Namaha':'ॐ गं गणपतये नमः',
  'Hanuman Mantra Counter':'हनुमान मंत्र काउंटर','Hanuman Mantra Chanting Counter':'हनुमान मंत्र जाप काउंटर','Gayatri Mantra Counter':'गायत्री मंत्र काउंटर',
  'Gayatri Mantra Counter Online':'गायत्री मंत्र काउंटर ऑनलाइन','Maha Mrityunjaya Counter':'महामृत्युंजय मंत्र काउंटर','Om Mantra Counter':'ॐ मंत्र काउंटर',
  'Om Mani Padme Hum':'ॐ मणि पद्मे हुम्','Waheguru Simran Counter':'वाहेगुरु सिमरन काउंटर','Brahma Muhurta Time Tomorrow':'कल का ब्रह्म मुहूर्त समय',
  'Brahma Muhurta Calculator':'ब्रह्म मुहूर्त कैलकुलेटर','Mantra Calculator':'मंत्र कैलकुलेटर','Mantra & Sankalp Calculator':'मंत्र व संकल्प कैलकुलेटर',
  'Sama Vritti Pranayama':'सम वृत्ति प्राणायाम','Sama Vritti Pranayama Timer':'सम वृत्ति प्राणायाम टाइमर','108 Pradakshina Card':'१०८ प्रदक्षिणा कार्ड',
  '108 Pradakshina Counter':'१०८ प्रदक्षिणा काउंटर','1 to 108 Counting Chart':'१ से १०८ गिनती चार्ट','How To Do Naam Japa':'नाम जप कैसे करें',
  'Japa Mala: 108 Beads Meaning':'१०८ मनकों की माला का महत्व','Radha Rani Ke Naam':'राधा रानी के नाम','Free Online Naam Japa Counter':'निःशुल्क ऑनलाइन नाम जप काउंटर',
  'Naam Japa Counter – 108 Mala Counter':'नाम जप काउंटर – १०८ माला काउंटर','🪔 Free • No login • Works offline • Mobile ready':'🪔 निःशुल्क • बिना लॉगिन • ऑफ़लाइन चलता है • मोबाइल के लिए',
  '🙏 Start Japa Now':'🙏 अभी जाप शुरू करें','📖 How to do naam japa':'📖 नाम जप कैसे करें','beads in one round':'एक माला में मनके','ready mantras':'तैयार मंत्र','sadhana tools':'साधना उपकरण',
  'Mantra Calculator, Brahma Muhurta Time & More':'मंत्र कैलकुलेटर, ब्रह्म मुहूर्त समय व अन्य उपकरण','What Is a Naam Japa Counter?':'नाम जप काउंटर क्या है?',
  'How to Use the Online Naam Japa Counter':'ऑनलाइन नाम जप काउंटर का उपयोग कैसे करें','Understanding the 108 Japa Mala':'१०८ जप माला को समझें',
  'Why Is Japa Often Counted 108 Times?':'जाप अक्सर १०८ बार क्यों गिना जाता है?','What Can You Count With a Naam Japa Counter?':'नाम जप काउंटर से आप क्या गिन सकते हैं?',
  'Why Use a Digital Naam Japa Counter?':'डिजिटल नाम जप काउंटर क्यों उपयोग करें?','Digital Japa Counter vs Traditional Mala':'डिजिटल जप काउंटर बनाम पारंपरिक माला',
  'Tips for Maintaining a Regular Naam Japa Practice':'नियमित नाम जप अभ्यास के लिए सुझाव','Frequently Asked Questions':'अक्सर पूछे जाने वाले प्रश्न',
  'Frequently asked questions':'अक्सर पूछे जाने वाले प्रश्न','FAQs':'अक्सर पूछे जाने वाले प्रश्न','Begin Your Naam Japa Practice':'अपना नाम जप अभ्यास शुरू करें',
  'More Spiritual Tools':'अन्य आध्यात्मिक उपकरण','Festival Guides, Vrat Dates & Japa Plans':'त्योहार गाइड, व्रत तिथियाँ और जप योजनाएं',
  'Beloved Names Of Shri Radha':'श्री राधा रानी के प्रिय नाम','Keep exploring':'और देखें','Calculate':'गणना करें','Print':'प्रिंट करें','Copy':'कॉपी करें','Start':'शुरू करें','Stop':'रोकें','Reset':'रीसेट करें'
};

function applySiteLanguage(lang){
  var hi=(lang==='hi');
  document.documentElement.setAttribute('lang',hi?'hi':'en');
  document.body.classList.toggle('lang-hi',hi);
  var selectors=['header nav a','header nav button','footer a','footer .fh','.hero .badge','.hero h1','.hero .cta-row a','.hero-stats span','.pagehero h1','section h2','section h3','.btn'];
  document.querySelectorAll(selectors.join(',')).forEach(function(el){
    if(el.id==='langBtn'||el.id==='themeBtn'||el.id==='menuBtn'||el.id==='undoBtn'||el.id==='resetBtn'||el.id==='focusBtn'||el.id==='shareBtn'||el.id==='chantLoopBtn'||el.id==='ambientDroneBtn'||el.id==='settingsJumpBtn'||el.id==='testBellBtn')return;
    if(el.children.length>0)return;
    var orig=el.getAttribute('data-en-ui');
    if(orig===null){orig=el.textContent.trim();if(SITE_HI_EXACT[orig])el.setAttribute('data-en-ui',orig);else return}
    el.textContent=hi?(SITE_HI_EXACT[orig]||orig):orig;
  });
}

function applyLanguage(lang){
  currentLang=lang;
  try{localStorage.setItem('njs_lang',lang)}catch(e){}
  var t=T_DICT[lang]||T_DICT.en;

  var lb=document.getElementById('langBtn');if(lb)lb.textContent=t.langBtn;
  var sub=document.getElementById('sub');if(sub&&!loopActive&&!malaPaused)sub.textContent=t.subTap;
  var u=document.getElementById('undoBtn');if(u)u.textContent=t.btnUndo;
  var r=document.getElementById('resetBtn');if(r)r.textContent=t.btnReset;
  var f=document.getElementById('focusBtn');if(f)f.textContent=document.body.classList.contains('focus')?t.btnFocusExit:t.btnFocus;
  var sh=document.getElementById('shareBtn');if(sh)sh.textContent=t.btnShare;
  var sj=document.getElementById('settingsJumpBtn');if(sj)sj.textContent=t.btnSettings;
  var tbB=document.getElementById('testBellBtn');if(tbB)tbB.textContent=t.btnTestBell;

  var rSpan=document.querySelector('#sRounds + span');if(rSpan)rSpan.textContent=t.sRounds;
  var pSpan=document.querySelector('#sPos + span');if(pSpan)pSpan.textContent=t.sPos;
  var tSpan=document.querySelector('#sToday + span');if(tSpan)tSpan.textContent=t.sToday;
  var lSpan=document.querySelector('#sLife + span');if(lSpan)lSpan.textContent=t.sLife;

  setLabelText('optSound',t.swSound);
  setLabelText('optMalaBell',t.swBell);
  setLabelText('optVib',t.swVib);
  setLabelText('optWake',t.swWake);
  setLabelText('optAutoNext',t.swAutoNext);
  setLabelText('optTapVoice',t.swTapVoice);
  setLabelText('optChantVoice',t.swVoice);
  setLabelText('optTanpura',t.swDrone);

  var lm=document.getElementById('lblMala');if(lm)lm.textContent=t.lblMala;
  var lt=document.getElementById('lblTheme');if(lt)lt.textContent=t.lblTheme;
  var ls=document.getElementById('lblSound');if(ls)ls.textContent=t.lblSound;
  var lo=document.getElementById('lblOpts');if(lo)lo.textContent=t.lblOpts;

  $$('.panel-title').forEach(function(pt){
    var txt=pt.textContent;
    if(txt.indexOf('Sankalp')!==-1||txt.indexOf('संकल्प')!==-1) pt.textContent=t.pTarget;
    else if(txt.indexOf('Settings')!==-1||txt.indexOf('सेटिंग्स')!==-1) pt.textContent=t.pSettings;
    else if(txt.indexOf('Audio')!==-1||txt.indexOf('ऑडियो')!==-1) pt.textContent=t.pAudio;
    else if(txt.indexOf('Daily goal')!==-1||txt.indexOf('दैनिक लक्ष्य')!==-1) pt.textContent=t.pGoal;
  });

  applyExtra(lang);
  applySiteLanguage(lang);
  updateAudioUI();
  syncOnlineUI();
  if(HAS_COUNTER) render();

  $$('.tab').forEach(function(tb){
    var dt=tb.getAttribute('data-t');
    if(dt==='t-calc')tb.textContent=t.tabCalc;
    else if(dt==='t-bm')tb.textContent=t.tabBm;
    else if(dt==='t-breath')tb.textContent=t.tabBreath;
    else if(dt==='t-prad')tb.textContent=t.tabPrad;
    else if(dt==='t-108')tb.textContent=t.tab108;
  });
}

document.addEventListener('click',function(e){
  var b=e.target.closest('#langBtn');
  if(b){
    var next=(currentLang==='en')?'hi':'en';
    applyLanguage(next);
    toast(next==='hi'?'भाषा बदलकर हिंदी कर दी गई है 🙏':'Switched to English');
  }
});

setTimeout(function(){applyLanguage(currentLang)},10);
})();
