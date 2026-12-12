'use strict';
const $=s=>document.querySelector(s);
const lang=$('.lang');
document.addEventListener('click',e=>{ if (!lang.contains(e.target))lang.open=false });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&lang.open){lang.open=false;lang.querySelector('summary').focus()} });
const copyButton=$('#copy'),mail=$('.address a'),result=$('#result');
if(navigator.clipboard && window.isSecureContext){
  copyButton.hidden=false;
  copyButton.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(mail.textContent);
      copyButton.classList.add('done');
      result.textContent=copyButton.dataset.success;
      setTimeout(()=>{copyButton.classList.remove('done');result.textContent=''},2000)
    } catch {
      const selection=getSelection(),range=document.createRange();
      range.selectNodeContents(mail);selection.removeAllRanges();selection.addRange(range)
    }
  }
}
const search=$('#query');
if(search){
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/(command|cmd)/g,'⌘').replace(/shift/g,'⇧').replace(/(option|alt)/g,'⌥').replace(/ctrl/g,'⌃').replace(/[+\s]/g,'');
  const topics=[...document.querySelectorAll('.topic')];
  const searchable=topics.map(t=>fold(t.textContent));
  const expand=$('.expand'),clear=$('#clear'),empty=$('#empty');
  const visible=()=>topics.filter(d=>!d.hidden);
  function sync(){
    const shown=visible();
    expand.hidden=!shown.length;
    expand.textContent=shown.every(d=>d.open)? expand.dataset.close:expand.dataset.open
  }
  function filter(){
    const s=fold(search.value);
    topics.forEach((topic,i)=>{
      topic.hidden=!!s&&!searchable[i].includes(s);
      topic.open=s?!topic.hidden:i===0
    });
    empty.hidden=visible().length>0;
    clear.hidden=!search.value;
    $('.find kbd').hidden=!clear.hidden;
    sync()
  }
  topics.forEach(t=>t.addEventListener('toggle',sync));
  expand.onclick=()=>{ const show=visible().some(d=>!d.open);visible().forEach(d=>d.open=show);sync() };
  clear.onclick=()=>{search.value='';filter();search.focus()};
  $('.find').hidden=false;
  search.oninput=filter;
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&document.activeElement!==search){e.preventDefault();search.focus()}
    if(e.key==='Escape'&&document.activeElement===search){e.preventDefault();clear.click()}
  });
  filter()
}
