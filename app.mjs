import {orders,articles,createTools} from './support-tools.mjs';
const $=id=>document.getElementById(id);
let mode='orders';
function element(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
function render(){
 const q=$('search').value.trim().toLowerCase();
 const data=(mode==='orders'?orders:articles).filter(r=>Object.values(r).join(' ').toLowerCase().includes(q));
 const list=$('records');list.replaceChildren();
 if(!data.length){list.append(element('p','No matching records.','empty'));return;}
 for(const record of data){
  const box=element('article','','record'), head=element('div','','record-head');
  head.append(element('span',record.id,'ref'),element('span',mode==='orders'?record.status:'Policy','status'));
  box.append(head,element('h3',record.item??record.title));
  box.append(element('p',mode==='orders'?(record.eta?'Estimated delivery: '+record.eta:record.delivered?'Delivered: '+record.delivered:record.refund??'No dispatch date yet'):record.text));
  if(mode==='orders')box.append(element('span',new Intl.NumberFormat('en-US',{style:'currency',currency:record.currency}).format(record.paid),'price'));
  list.append(box);
 }
}
function switchTo(next){
 mode=next;$('orders-tab').setAttribute('aria-pressed',mode==='orders');$('policies-tab').setAttribute('aria-pressed',mode==='policies');
 $('search').value='';$('search').placeholder=mode==='orders'?'Search order, item or status…':'Search knowledge base…';render();
}
$('orders-tab').onclick=()=>switchTo('orders');$('policies-tab').onclick=()=>switchTo('policies');$('search').oninput=render;
render();
const prompts=['Where is order SD-1042?','I was charged for a membership renewal. Can I get a refund?','Order SD-1043 says delivered, but I never received it.','Can you cancel my order SD-1044?'];
for(const prompt of prompts){const b=element('button',prompt,'prompt');b.onclick=async()=>{try{await navigator.clipboard.writeText(prompt);$('copy-status').textContent='Prompt copied. Paste it into the assistant.';}catch{$('copy-status').textContent=prompt;}};$('scenarios').append(b);}
const chat=document.querySelector('aiconnect-chat');
chat.style.setProperty('--aic-accent','#225e53');chat.style.setProperty('--aic-accent-ink','#fff');
chat.tools=createTools((name,result)=>{
 const activity=$('activity');activity.querySelector('.empty')?.remove();
 const details=name==='lookup_order'?(result.order?'Order found':'No match'):name==='search_knowledge'?result.articles.length+' policy matches':'Handoff draft prepared';
 const li=element('li','');li.append(element('strong',name.replaceAll('_',' ')),element('span',details));activity.prepend(li);
 while(activity.children.length>7)activity.lastChild.remove();
});
// Install the official, version-pinned SDK after setting the tools property.
const script=document.createElement('script');
script.src='https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1.27/dist/aiconnect-elements.js';
script.dataset.freeAnswers='false';
// Optional PUBLIC TensorPass site key, not an API secret. Configure for your own domain.
const SITE_KEY='';
if(SITE_KEY)script.dataset.siteKey=SITE_KEY;
function fail(){ $('sdk-status').textContent='SDK unavailable';$('sdk-error').hidden=false; }
script.onerror=fail;
script.onload=()=>{if(customElements.get('aiconnect-chat'))$('sdk-status').textContent='SDK loaded';else fail();};
document.head.append(script);
