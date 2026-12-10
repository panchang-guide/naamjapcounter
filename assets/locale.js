/* English source + static, local-only Hindi catalog. No translation requests are sent from this site. */
(function(){'use strict';
const table=window.NJS_HI||{},attrs=['alt','title','aria-label','placeholder'];
const excluded='script,style,noscript,svg,code,pre,textarea,template,[translate="no"],[data-blog-en],[data-only-lang]';
const normalize=s=>String(s).trim().replace(/\s+/g,' ');
const eligible=s=>/[A-Za-z]/.test(s)&&!(/^(https?:\/\/\S+|[\w.-]+@[\w.-]+|[A-Z0-9_-]{1,3}|\d+\s*(AM|PM))$/.test(s));
const originalTitle=document.title, records=[], titles=[];
const explicitHindi=/^\/hi(?:\/|\/index\.html)?$/.test(location.pathname);
let language='en';try{if(localStorage.getItem('njs_lang')==='hi')language='hi'}catch(e){}if(explicitHindi)language='hi';
function t(source,lang=language){const key=normalize(source);return lang==='hi'&&Object.prototype.hasOwnProperty.call(table,key)?table[key]:source;}
function capture(){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){
  const parent=node.parentElement;if(!parent||parent.closest(excluded))continue;
  const value=node.nodeValue,key=normalize(value);if(!eligible(key))continue;
  records.push({node,value,key});
 }
 for(const el of document.body.querySelectorAll('*')){
  if(el.closest(excluded))continue;
  for(const name of attrs){const value=el.getAttribute(name);if(value!==null&&eligible(normalize(value)))titles.push({el,name,value,key:normalize(value)});}
 }
}
capture();
function translatedValue(value,key){const leading=value.match(/^\s*/)[0],trailing=value.match(/\s*$/)[0];return leading+table[key]+trailing;}
function known(key){return Object.prototype.hasOwnProperty.call(table,key)&&typeof table[key]==='string'&&table[key].length>0;}
function apply(lang){
 language=lang==='hi'?'hi':'en';const hi=language==='hi';
 document.documentElement.lang=hi?'hi':'en-IN';document.body.classList.toggle('lang-hi',hi);
 let missing=new Set();
 for(const r of records){
  if(!r.node.isConnected)continue;
  if(hi&&!known(r.key)&&!r.node.parentElement.closest('[hidden]'))missing.add(r.key);
  // Only modify the original DOM nodes, never a user-provided text value or ledger.
  if(known(r.key))r.node.nodeValue=hi?translatedValue(r.value,r.key):r.value;
 }
 for(const r of titles){if(!r.el.isConnected)continue;if(known(r.key))r.el.setAttribute(r.name,hi?table[r.key]:r.value);}
 document.title=hi?t(originalTitle,'hi'):originalTitle;
 for(const el of document.querySelectorAll('[data-only-lang]'))el.hidden=el.dataset.onlyLang!==language;
 // Update preserved bilingual passages without removing inline links or element listeners.
 for(const el of document.querySelectorAll('[data-blog-en][data-blog-hi]')){
  const en=el.dataset.blogEn,local=el.dataset.blogHi;
  const value=hi?(local||t(en,'hi')):en;
  if(hi&&eligible(normalize(en))&&!local&&!known(normalize(en)))missing.add(normalize(en));
  if(el.textContent!==value)el.textContent=value;
 }
 for(const el of document.querySelectorAll('[data-blog-alt-en][data-blog-alt-hi]'))el.alt=hi?(el.dataset.blogAltHi||t(el.dataset.blogAltEn,'hi')):el.dataset.blogAltEn;
 const btn=document.getElementById('langBtn');if(btn){btn.textContent=hi?'English':'हिंदी';btn.setAttribute('aria-label',hi?'अंग्रेज़ी में बदलें':'Switch to Hindi');btn.setAttribute('lang',hi?'en':'hi');}
 let note=document.getElementById('njsLocaleNotice');
 if(hi&&missing.size){
  if(!note){note=document.createElement('p');note.id='njsLocaleNotice';note.className='locale-notice';note.setAttribute('role','status');note.setAttribute('lang','hi');note.setAttribute('translate','no');const main=document.querySelector('main');if(main){const counter=main.querySelector('#counter-sec');if(counter)counter.after(note);else main.prepend(note);}}
  note.textContent='इस पृष्ठ का कुछ हिंदी अनुवाद अभी बाकी है। शेष अंग्रेज़ी सामग्री के लिए ब्राउज़र का अनुवाद विकल्प उपयोग कर सकते हैं।';note.hidden=false;
 }else if(note)note.hidden=true;
 document.dispatchEvent(new CustomEvent('njs:language',{detail:{language,missing:missing.size}}));
 return missing.size;
}
function remember(lang){try{localStorage.setItem('njs_lang',lang)}catch(e){}}
// Explicit language links remember the choice before ordinary navigation.
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-select-language]');if(a)remember(a.dataset.selectLanguage==='hi'?'hi':'en');},true);
window.NJSLocale={apply,t,remember,get language(){return language;}};
})();
