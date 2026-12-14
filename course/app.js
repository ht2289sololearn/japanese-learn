{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{const v=localStorage.getItem('jp-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem('jp-'+k,JSON.stringify(v))}catch(e){}};
const KJ=/([㐀-鿿々〆〇ヶ]+)\[([^\]]+)\]/g;
const R=s=>s.replace(KJ,'<ruby>$1<rt>$2</rt></ruby>');
const K=s=>s.replace(KJ,'$2');
const J=h=>h.replace(/\{\{(.+?)\}\}/g,(m,x)=>`<span class="jp" lang="ja">${R(x)}</span>`);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/></svg>';
const sayBtn=(t,l)=>`<button type="button" class="say" data-say="${esc(t)}" aria-label="${esc(l||'播放發音')}">${SPK}</button>`;

/* ---------- 提示訊息 ---------- */
let tt;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}

/* ---------- 語音 ---------- */
let rate=load('rate',1), warned=false;
function voice(){try{return speechSynthesis.getVoices().find(v=>/^ja/i.test(v.lang))}catch(e){return null}}
function say(t,queue){
 try{
  const s=window.speechSynthesis; if(!s) throw 0;
  if(!queue) s.cancel();
  const u=new SpeechSynthesisUtterance(t); u.lang='ja-JP'; u.rate=rate;
  const v=voice(); if(v) u.voice=v;
  else if(!warned && s.getVoices().length){warned=true;toast('這台裝置沒有日語語音，發音可能不準。可在系統設定加入「日本語」語音。')}
  s.speak(u);
 }catch(e){toast('這個瀏覽器不支援語音播放')}
}
function setRate(r){rate=r;save('rate',r);$('#r-slow').setAttribute('aria-pressed',r<1);$('#r-norm').setAttribute('aria-pressed',r>=1)}
$('#r-slow').onclick=()=>{setRate(.7);say('ゆっくり')};
$('#r-norm').onclick=()=>{setRate(1);say('ふつう')};
setRate(rate);
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b){e.preventDefault();say(b.dataset.say)}});

/* ---------- 假名工具 ---------- */
const toKata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60));
const CONS=['','k','s','t','n','h','m','y','r','w','n'];
const BASIC=[];
KANA_ROWS.forEach((row,ri)=>row.k.forEach((k,ci)=>{if(k)BASIC.push({h:k[0],k:toKata(k[0]),ro:k[1],zy:k[2],ho:k[3],ko:k[4],hm:k[5],km:k[6],he:k[7],ke:k[8],note:row.n+'：'+row.note,ri,ci})}));
const DAKU=[];DAKU_ROWS.forEach(r=>r.k.forEach(k=>DAKU.push({h:k[0],k:toKata(k[0]),ro:k[1]})));
const YOON=[];YOON_ROWS.forEach(r=>['ゃ','ゅ','ょ'].forEach((s,i)=>YOON.push({h:r[0]+s,k:toKata(r[0]+s),ro:r[2][i]})));

/* 練習紀錄：{字:[對,錯]} */
let ST=load('stats',{});
const lvl=c=>{const s=ST[c];if(!s)return 0;const n=s[0]+s[1];if(n<2)return 0;const a=s[0]/n;return a>=.85&&s[0]>=3?3:a<.6?1:2};

/* ---------- 五十音表 ---------- */
let ks=load('ks','h'), ksel=0;
function kanaGrid(){
 const g=$('#kgrid');
 let h='<div></div>'+['a','i','u','e','o'].map(v=>`<div class="ch">${v}</div>`).join('');
 KANA_ROWS.forEach((row,ri)=>{
  h+=`<div class="rl">${CONS[ri]||'–'}</div>`;
  row.k.forEach((k,ci)=>{
   if(!k){h+='<div class="blank" aria-hidden="true"></div>';return}
   const i=BASIC.findIndex(b=>b.ri===ri&&b.ci===ci), b=BASIC[i];
   const main=ks==='k'?b.k:b.h, key=ks==='k'?b.k:b.h, l=lvl(key);
   h+=`<button type="button" class="kc" data-ki="${i}" aria-pressed="${i===ksel}" aria-label="${esc(main+' '+b.ro)}">${l?`<i class="m${l}"></i>`:''}<b lang="ja">${main}</b>${ks==='b'?`<span class="k2">${b.k}</span>`:''}<small>${b.ro}</small></button>`;
  });
 });
 g.innerHTML=h;
 g.classList.toggle('hide-r',!$('#showR').checked);
}
function kanaDet(open){
 const b=BASIC[ksel], d=$('#kdet');
 const [ht,hr,hm]=b.he.split('|'), [kt,kr,km]=b.ke.split('|');
 const hEx=ht!==hr&&hr?`<span lang="ja"><ruby>${esc(ht)}<rt>${esc(hr)}</rt></ruby></span>`:`<span lang="ja">${esc(ht)}</span>`;
 d.innerHTML=`<button type="button" class="x" id="kx-close" aria-label="關閉">×</button>
 <div class="big"><b lang="ja">${b.h}</b><b lang="ja" class="alt">${b.k}</b></div>
 <div class="body">
  <div style="display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap">
   <div><span class="ro">${b.ro}</span>　<span style="color:var(--mute)">注音近似：${b.zy}</span></div>
   <div style="display:flex;gap:6px">${sayBtn(b.h,'播放 '+b.h)}<button type="button" class="btn" id="kprev" aria-label="上一個">‹</button><button type="button" class="btn" id="knext" aria-label="下一個">›</button></div>
  </div>
  <dl>
   <dt>平假名</dt><dd>來自「${b.ho}」。${b.hm}</dd>
   <dt>片假名</dt><dd>來自「${b.ko}」。${b.km}</dd>
   <dt>例字</dt><dd>${hEx}（${esc(hm)}）${sayBtn(hr||ht)}<br><span lang="ja">${esc(kt)}</span>（${esc(km)}）${kt.length>1?sayBtn(kt):''}</dd>
   <dt>發音</dt><dd>${b.note}</dd>
  </dl>
 </div>`;
 $('#kprev').onclick=()=>pickK((ksel+BASIC.length-1)%BASIC.length,true);
 $('#knext').onclick=()=>pickK((ksel+1)%BASIC.length,true);
 $('#kx-close').onclick=()=>d.classList.remove('open');
 if(open)d.classList.add('open');
}
function pickK(i,speak){ksel=i;$$('#kgrid .kc').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.ki===i));kanaDet(true);if(speak)say(BASIC[i].h)}
$('#kgrid').addEventListener('click',e=>{const c=e.target.closest('.kc');if(c)pickK(+c.dataset.ki,true)});
$$('[data-ks]').forEach(b=>b.onclick=()=>{ks=b.dataset.ks;save('ks',ks);$$('[data-ks]').forEach(x=>x.setAttribute('aria-pressed',x===b));kanaGrid()});
$$('[data-ks]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.ks===ks));
$('#showR').onchange=kanaGrid;

const cell=(main,sub,ro,sayT)=>`<button type="button" class="kc" data-say="${esc(sayT||main)}"><b lang="ja">${main}</b><span class="k2">${sub}</span><small>${ro}</small></button>`;
function kanaExtras(){
 $('#daku').innerHTML=DAKU_ROWS.map(r=>`<div class="rowname">${r.n}　<span style="font-weight:400">由${r.from}變來</span></div><div class="mini">${r.k.map(k=>cell(k[0],toKata(k[0]),k[1])).join('')}</div>`).join('')+
  `<div class="tip" style="margin-top:16px">ぢ和じ、づ和ず發音相同。一般都寫じ、ず；ぢ、づ只出現在少數詞，例如 {{鼻血[はなぢ]}}（鼻血）、{{続[つづ]く}}（繼續）。</div>`;
 $('#daku').innerHTML=J($('#daku').innerHTML);
 $('#yoon').innerHTML=YOON_ROWS.map((r,i)=>`<div class="rowname">${r[0]} ＋ ゃ・ゅ・ょ</div><div class="mini">${YOON.slice(i*3,i*3+3).map(y=>cell(y.h,y.k,y.ro)).join('')}</div>`).join('');
 $('#kx').innerHTML=KATA_EXTRA.map(x=>`<button type="button" class="kc" data-say="${esc(x[2])}" aria-label="${esc(x[0]+' '+x[1]+' '+x[2])}"><b lang="ja">${x[0]}</b><small>${x[1]}</small><span class="k2" style="font-size:13px">${x[2]}・${x[3]}</span></button>`).join('');
 $('#kp').innerHTML=KATA_PAIRS.map(p=>`<div class="pair"><span class="kf" lang="ja">${p[0]}　${p[1]}</span><p>${p[2]}</p></div>`).join('');
}

/* ---------- 練習 ---------- */
const WORDS=[];
Object.entries(WORD_CATS).forEach(([c,txt])=>txt.split('\n').forEach(l=>{const [t,r,m]=l.split('|');if(t)WORDS.push({t,r:r||t,m,c})}));
const VLIST=VERBS.split('\n').map(l=>{const [t,r,m,g]=l.split('|');return{t,r,m,g:+g}});
VLIST.forEach(v=>WORDS.push({t:v.t,r:v.r,m:v.m.replace(/（.*?）/,''),c:'動詞'}));

const QSETS={
 h:{n:'平假名',items:()=>BASIC.map(b=>({q:b.h,a:b.ro}))},
 k:{n:'片假名',items:()=>BASIC.map(b=>({q:b.k,a:b.ro}))},
 d:{n:'濁音・半濁音',items:()=>DAKU.map(b=>({q:b.h,a:b.ro}))},
 y:{n:'拗音',items:()=>YOON.map(b=>({q:b.h,a:b.ro}))},
 dk:{n:'片假名濁音・拗音',items:()=>DAKU.concat(YOON).map(b=>({q:b.k,a:b.ro}))},
 w:{n:'單字',items:()=>WORDS.map(w=>({q:w.t,r:w.r,s:w.r.split('／')[0],a:w.m,word:1}))}
};
const QMODES={kana:[['r','看字選讀音'],['c','看讀音選字'],['t','打字輸入']],word:[['jz','日→中'],['zj','中→日']]};
let qs=load('qs','h'), qm=load('qm','r'), cur=null, last=null, sess={n:0,ok:0,str:0}, answered=false;
const clean=a=>a.replace('o（wo）','o / wo');
const ALT={shi:['si'],chi:['ti'],tsu:['tu'],fu:['hu'],ji:['zi','di'],zu:['du'],n:['nn'],sha:['sya'],shu:['syu'],sho:['syo'],cha:['tya','cya'],chu:['tyu','cyu'],cho:['tyo','cyo'],ja:['zya','jya'],ju:['zyu','jyu'],jo:['zyo','jyo'],'o（wo）':['o','wo']};
function pool(){return QSETS[qs].items()}
function pick(){
 const p=pool();let tot=0;
 const ws=p.map(it=>{const s=ST[it.q]||[0,0];const w=it.q===last?0:Math.max(.25,1+s[1]*2-s[0]*.3);tot+=w;return w});
 let x=Math.random()*tot;for(let i=0;i<p.length;i++){x-=ws[i];if(x<=0)return p[i]}
 return p[0];
}
function qRender(){
 const isW=qs==='w';
 if(isW&&!['jz','zj'].includes(qm))qm='jz';
 if(!isW&&!['r','c','t'].includes(qm))qm='r';
 $('#qset').innerHTML=Object.entries(QSETS).map(([k,v])=>`<button type="button" class="chip" data-qs="${k}" aria-pressed="${k===qs}">${v.n}</button>`).join('');
 $('#qmode').innerHTML=QMODES[isW?'word':'kana'].map(([k,v])=>`<button type="button" class="chip" data-qm="${k}" aria-pressed="${k===qm}">${v}</button>`).join('');
 cur=pick();last=cur.q;answered=false;
 const p=pool(), q=$('#qq'), a=$('#qa');$('#qfb').textContent='';$('#qfb').className='fb';
 if(isW){
  const ds=shuffle(p.filter(x=>x.a!==cur.a&&x.q!==cur.q)).slice(0,3);
  const opts=shuffle([cur,...ds]);
  if(qm==='jz'){
   q.innerHTML=`<b class="long" lang="ja">${esc(cur.q)}</b><span class="hint" lang="ja">${esc(cur.r!==cur.q?cur.r:'')}</span>${sayBtn(cur.s)}`;
   a.innerHTML=`<div class="opts">${opts.map(o=>`<button type="button" data-ans="${esc(o.q)}" style="font-size:18px">${esc(o.a)}</button>`).join('')}</div>`;
  }else{
   q.innerHTML=`<b class="long">${esc(cur.a)}</b><span class="hint">選出正確的日文</span>`;
   a.innerHTML=`<div class="opts">${opts.map(o=>`<button type="button" class="jpo" data-ans="${esc(o.q)}" lang="ja" style="font-size:20px">${esc(o.q)}</button>`).join('')}</div>`;
  }
 }else if(qm==='t'){
  q.innerHTML=`<b lang="ja">${cur.q}</b><span class="hint">輸入羅馬字，按 Enter</span>`;
  a.innerHTML=`<form class="typer" id="qform"><input type="text" id="qin" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="羅馬字答案"><button class="btn pri" type="submit">確定</button></form>`;
  $('#qform').onsubmit=e=>{e.preventDefault();if(answered){qRender();return}const v=$('#qin').value.trim().toLowerCase();const ok=v===cur.a||(ALT[cur.a]||[]).includes(v)||v===cur.a.split('（')[0];grade(ok,null)};
  setTimeout(()=>{const i=$('#qin');if(i)i.focus({preventScroll:true})},30);
 }else{
  const ds=shuffle(p.filter(x=>x.a!==cur.a)).filter((x,i,arr)=>arr.findIndex(y=>y.a===x.a)===i).slice(0,3);
  const opts=shuffle([cur,...ds]);
  if(qm==='r'){
   q.innerHTML=`<b lang="ja">${cur.q}</b><span class="hint">這個字怎麼唸？</span>`;
   a.innerHTML=`<div class="opts">${opts.map(o=>`<button type="button" data-ans="${esc(o.q)}">${clean(o.a)}</button>`).join('')}</div>`;
  }else{
   q.innerHTML=`<b class="long">${clean(cur.a)}</b><span class="hint">選出對應的假名</span>${sayBtn(cur.q)}`;
   a.innerHTML=`<div class="opts">${opts.map(o=>`<button type="button" class="jpo" data-ans="${esc(o.q)}" lang="ja" style="font-size:30px">${o.q}</button>`).join('')}</div>`;
  }
 }
 qStats();
}
function grade(ok,btn){
 if(answered)return;answered=true;
 const s=ST[cur.q]||[0,0];s[ok?0:1]++;ST[cur.q]=s;save('stats',ST);
 sess.n++;if(ok){sess.ok++;sess.str++}else sess.str=0;
 const fb=$('#qfb');fb.className='fb '+(ok?'good':'wrong');
 const ans=cur.word?`${cur.q}（${cur.r}）＝${cur.a}`:`${cur.q} ＝ ${clean(cur.a)}`;
 fb.innerHTML=(ok?'答對了！':'正確答案：')+esc(ans)+(ok?'':'　<button type="button" class="btn" id="qnext">下一題</button>');
 $$('#qa [data-ans]').forEach(b=>{b.disabled=true;if(b.dataset.ans===cur.q)b.classList.add('good')});
 if(btn&&!ok)btn.classList.add('wrong');
 say(cur.word?cur.s:cur.q);
 if(ok)setTimeout(()=>{if(answered&&location.hash.slice(1)==='quiz')qRender()},1100);
 else{const n=$('#qnext');if(n){n.onclick=qRender;n.focus({preventScroll:true})}}
 qStats();
}
function qStats(){
 $('#s-n').textContent=sess.n;$('#s-p').textContent=sess.n?Math.round(sess.ok/sess.n*100)+'%':'–';$('#s-s').textContent=sess.str;
 const m=(arr,lab)=>{const n=arr.filter(c=>lvl(c)===3).length;return `<div style="margin-bottom:10px;font-size:15px">${lab}：${n} / ${arr.length}<div class="bar"><i style="width:${n/arr.length*100}%"></i></div></div>`};
 $('#mast').innerHTML=m(BASIC.map(b=>b.h),'平假名')+m(BASIC.map(b=>b.k),'片假名');
 const w=Object.entries(ST).filter(([c,s])=>s[1]>0&&c.length<=3).sort((a,b)=>(b[1][1]-b[1][0]*.5)-(a[1][1]-a[1][0]*.5)).slice(0,12);
 $('#weak').innerHTML=w.length?w.map(([c,s])=>`<span lang="ja">${esc(c)}<small>錯${s[1]}</small></span>`).join(''):'<span style="font-family:inherit;font-size:15px;border:0;padding:0;color:var(--mute)">還沒有答錯的字，繼續保持！</span>';
}
$('#qa').addEventListener('click',e=>{const b=e.target.closest('[data-ans]');if(b&&!answered)grade(b.dataset.ans===cur.q,b)});
$('#qset').addEventListener('click',e=>{const b=e.target.closest('[data-qs]');if(b){qs=b.dataset.qs;save('qs',qs);qRender()}});
$('#qmode').addEventListener('click',e=>{const b=e.target.closest('[data-qm]');if(b){qm=b.dataset.qm;save('qm',qm);qRender()}});
$('#qreset').onclick=()=>{const b=$('#qreset');if(b.dataset.c){ST={};save('stats',ST);sess={n:0,ok:0,str:0};b.textContent='清除練習紀錄';delete b.dataset.c;qRender();kanaGrid();toast('已清除練習紀錄')}else{b.dataset.c=1;b.textContent='再按一次確認清除'}};

/* ---------- 文法 ---------- */
let li=load('li',0), done=load('done',[]), furi=load('furi',true);
function labelStack(root){root.querySelectorAll('table.stack').forEach(t=>{const h=[...t.rows[0].cells].map(c=>c.textContent);[...t.rows].slice(1).forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||''))})}
function lList(){
 $('#llist').innerHTML=LESSONS.map((l,i)=>`<button type="button" data-li="${i}" aria-current="${i===li}"><span>第${i+1}課</span>${esc(l.t)}${done.includes(i)?'<b class="dn" aria-label="已完成">✓</b>':''}</button>`).join('');
 $('#lsel').innerHTML=LESSONS.map((l,i)=>`<option value="${i}"${i===li?' selected':''}>第${i+1}課　${esc(l.t)}${done.includes(i)?' ✓':''}</option>`).join('');
}
function lRender(){
 const l=LESSONS[li], d=done.includes(li);
 const el=$('#lesson');
 el.innerHTML=`<span class="lv">第 ${li+1} 課・${l.lv}</span><h2>${esc(l.t)}</h2><p class="goal"><b>學完這課你會：</b>${esc(l.goal)}</p>
 ${J(l.body)}
 <h3>例句</h3><div class="exs">${l.ex.map(e=>`<div class="exl">${sayBtn(K(e[0]))}<div><div class="jp" lang="ja">${R(e[0])}</div><div class="zh">${esc(e[1])}</div></div></div>`).join('')}</div>
 <h3>練習題</h3><p style="color:var(--mute)">先自己想答案，再點開對照。</p>
 ${l.dr.map((x,i)=>`<details class="dr"><summary>${i+1}. ${esc(x[0])}</summary><div>${J(x[1])}</div></details>`).join('')}
 <div class="lnav">
  <button type="button" class="btn" id="lprev"${li===0?' disabled':''}>‹ 上一課</button>
  <button type="button" class="btn${d?'':' pri'}" id="ldone">${d?'已完成 ✓（再按取消）':'我學會了，標記完成'}</button>
  <button type="button" class="btn" id="lnext"${li===LESSONS.length-1?' disabled':''}>下一課 ›</button>
 </div>`;
 el.classList.toggle('nofuri',!furi);
 labelStack(el);
 $('#lprev').onclick=()=>goL(li-1);$('#lnext').onclick=()=>goL(li+1);
 $('#ldone').onclick=()=>{done=d?done.filter(x=>x!==li):done.concat(li);save('done',done);lList();lRender();if(!d&&li<LESSONS.length-1)toast('很棒！下一課：'+LESSONS[li+1].t)};
}
function goL(i){if(i<0||i>=LESSONS.length)return;li=i;save('li',li);lList();lRender();history.replaceState(null,'','#lessons');$('#v-lessons').scrollIntoView({block:'start'})}
$('#llist').addEventListener('click',e=>{const b=e.target.closest('[data-li]');if(b)goL(+b.dataset.li)});
$('#lsel').onchange=e=>goL(+e.target.value);
$('#furi').checked=furi;
$('#furi').onchange=e=>{furi=e.target.checked;save('furi',furi);$('#lesson').classList.toggle('nofuri',!furi)};

/* ---------- 單字 ---------- */
let wc=load('wc','全部'), wmode='list', wdir='jz', deck=[], di=0, flipped=false;
const CATS=['全部',...Object.keys(WORD_CATS),'動詞'];
if(!CATS.includes(wc))wc='全部';
function wFilter(){
 const q=$('#wq').value.trim().toLowerCase();
 return WORDS.filter(w=>(wc==='全部'||w.c===wc)&&(!q||w.t.includes(q)||w.r.includes(q)||w.m.toLowerCase().includes(q)));
}
function wordHTML(w){const rd=w.r.split('／')[0];return `<div class="w">${sayBtn(rd)}<div><div class="t" lang="ja">${esc(w.t)}</div>${w.r!==w.t?`<div class="r" lang="ja">${esc(w.r)}</div>`:''}<div class="m">${esc(w.m)}</div>${wc==='全部'?`<div class="cat">${esc(w.c)}</div>`:''}</div></div>`}
function wRender(){
 $('#wcats').innerHTML=CATS.map(c=>`<button type="button" class="chip" data-wc="${esc(c)}" aria-pressed="${c===wc}">${esc(c)}</button>`).join('');
 const list=wFilter();
 $('#wcount').textContent=`共 ${list.length} 個單字`;
 $('#wm-list').setAttribute('aria-pressed',wmode==='list');$('#wm-card').setAttribute('aria-pressed',wmode==='card');
 if(wmode==='list'){$('#wout').innerHTML=list.length?`<div class="wlist">${list.map(wordHTML).join('')}</div>`:'<p class="lead">找不到符合的單字，換個關鍵字試試。</p>';return}
 deck=shuffle(list);di=0;flipped=false;fRender();
}
function fRender(){
 if(!deck.length){$('#wout').innerHTML='<p class="lead">這個分類沒有單字。</p>';return}
 if(di>=deck.length){$('#wout').innerHTML=`<div class="flash"><div class="fcard"><div class="m">這一輪背完了！</div><p>共 ${deck.length} 張卡片</p></div><div class="fbtns"><button type="button" class="btn pri" id="fagain">重新洗牌再來一輪</button></div></div>`;$('#fagain').onclick=wRender;return}
 const w=deck[di], rd=w.r.split('／')[0];
 const front=wdir==='jz'?`<div class="t" lang="ja">${esc(w.t)}</div>`:`<div class="m">${esc(w.m)}</div>`;
 const back=wdir==='jz'?`${w.r!==w.t?`<div class="r" lang="ja">${esc(w.r)}</div>`:''}<div class="m">${esc(w.m)}</div>`:`<div class="t" lang="ja">${esc(w.t)}</div>${w.r!==w.t?`<div class="r" lang="ja">${esc(w.r)}</div>`:''}`;
 $('#wout').innerHTML=`<div class="flash">
  <div class="fbtns" style="margin-bottom:12px"><div class="seg" role="group" aria-label="方向"><button type="button" data-wd="jz" aria-pressed="${wdir==='jz'}">看日文想中文</button><button type="button" data-wd="zj" aria-pressed="${wdir==='zj'}">看中文想日文</button></div></div>
  <div class="count">第 ${di+1} / ${deck.length} 張・${esc(w.c)}</div>
  <div class="fcard">${front}${flipped?back+sayBtn(rd):'<p style="color:var(--mute)">想一想，再看答案</p>'}</div>
  <div class="fbtns">${flipped?`<button type="button" class="btn" id="fno">還不熟，等等再考</button><button type="button" class="btn pri" id="fyes">記住了</button>`:`<button type="button" class="btn pri" id="fflip">看答案</button>`}</div></div>`;
 if(flipped){$('#fyes').onclick=()=>{di++;flipped=false;fRender()};$('#fno').onclick=()=>{const c=deck.splice(di,1)[0];deck.splice(Math.min(deck.length,di+3+Math.floor(Math.random()*4)),0,c);flipped=false;fRender()};say(rd)}
 else $('#fflip').onclick=()=>{flipped=true;fRender()};
 $$('[data-wd]').forEach(b=>b.onclick=()=>{wdir=b.dataset.wd;flipped=false;fRender()});
}
$('#wcats').addEventListener('click',e=>{const b=e.target.closest('[data-wc]');if(b){wc=b.dataset.wc;save('wc',wc);wRender()}});
$('#wq').addEventListener('input',wRender);
$('#wm-list').onclick=()=>{wmode='list';wRender()};
$('#wm-card').onclick=()=>{wmode='card';wRender()};

/* ---------- 動詞變化 ---------- */
const ROW={'う':['わ','い','う','え','お'],'く':['か','き','く','け','こ'],'ぐ':['が','ぎ','ぐ','げ','ご'],'す':['さ','し','す','せ','そ'],'つ':['た','ち','つ','て','と'],'ぬ':['な','に','ぬ','ね','の'],'ぶ':['ば','び','ぶ','べ','ぼ'],'む':['ま','み','む','め','も'],'る':['ら','り','る','れ','ろ']};
const TE={'う':'って','つ':'って','る':'って','む':'んで','ぶ':'んで','ぬ':'んで','く':'いて','ぐ':'いで','す':'して'};
const EXC=['帰る','入る','走る','知る','切る','要る'];
const FN=[['dict','辭書形（原形）','字典查到的樣子，也是常體的現在肯定。'],['masu','ます形','禮貌的現在／未來：我（會）…'],['masen','ません','禮貌的否定：不…'],['mashita','ました','禮貌的過去：…了'],['nai','ない形','常體否定。接「でください」＝請不要…'],['nakatta','なかった','常體過去否定：沒有…'],['te','て形','連接動作；接「ください」「います」「もいい」'],['ta','た形','常體過去。接「ことがあります」＝曾經…過'],['tai','たい形','想要…（變化同い形容詞）'],['pot','可能形','能夠…、會…'],['vol','意向形','…吧（常體邀約）／打算…'],['ba','ば形','如果…的話'],['pass','被動形','被…'],['caus','使役形','讓／叫…做'],['imp','命令形','語氣很重，多見於標語、運動場上或粗魯的口氣']];
function conj(v){
 const f={};let why='';
 if(v.g===1){
  const u=v.r.slice(-1), sk=v.t.slice(0,-1), sr=v.r.slice(0,-1), w=ROW[u], a=u==='う'?'わ':w[0];
  const te=v.r==='いく'?'って':TE[u], ta=te.replace('て','た').replace('で','だ');
  const S={dict:u,masu:w[1]+'ます',masen:w[1]+'ません',mashita:w[1]+'ました',nai:a+'ない',nakatta:a+'なかった',te,ta,tai:w[1]+'たい',pot:w[3]+'る',vol:w[4]+'う',ba:w[3]+'ば',pass:a+'れる',caus:a+'せる',imp:w[3]};
  if(v.r==='ある'){S.nai=null;S.nakatta=null;S.pot=S.pass=S.caus=S.tai=S.vol=S.imp=null}
  for(const k in S)f[k]=S[k]==null?null:[sk+S[k],sr+S[k]];
  if(v.r==='ある'){f.nai=['ない','ない'];f.nakatta=['なかった','なかった']}
  why=u!=='る'?`結尾是「${u}」，不是る → <b>第一類（五段動詞）</b>。`:EXC.includes(v.t)?`結尾是る，看起來像第二類，但它是<b>例外</b>，屬於<b>第一類</b>，要直接背。`:`結尾是る，但る前面的「${v.r.slice(-2,-1)}」是 a／u／o 段音 → <b>第一類（五段動詞）</b>。`;
  why+=`<br>ます形：把「${u}」換成同一行的 i 段「${w[1]}」＋ます。<br>ない形：換成 a 段「${a}」＋ない${u==='う'?'（う 特別變成 わ）':''}。<br>て形：${v.r==='いく'?'行く是唯一的例外，變成「行って」。':`結尾「${u}」→「${te}」（口訣：${({'う':'う・つ・る→って','つ':'う・つ・る→って','る':'う・つ・る→って','む':'む・ぶ・ぬ→んで','ぶ':'む・ぶ・ぬ→んで','ぬ':'む・ぶ・ぬ→んで','く':'く→いて','ぐ':'ぐ→いで','す':'す→して'})[u]}）。`}`;
  if(v.r==='ある')why+='<br>特例：ある的否定是「ない」，而且沒有可能、被動、使役等形。';
 }else if(v.g===2){
  const sk=v.t.slice(0,-1), sr=v.r.slice(0,-1);
  const S={dict:'る',masu:'ます',masen:'ません',mashita:'ました',nai:'ない',nakatta:'なかった',te:'て',ta:'た',tai:'たい',pot:'られる',vol:'よう',ba:'れば',pass:'られる',caus:'させる',imp:'ろ'};
  for(const k in S)f[k]=[sk+S[k],sr+S[k]];
  if(v.r==='できる'){f.pot=f.pass=f.caus=f.imp=f.vol=null}
  why=`結尾是る，而且る前面的「${v.r.slice(-2,-1)}」是 i 段或 e 段音 → <b>第二類（一段動詞）</b>。<br>規則最簡單：去掉る，直接接ます、ない、て、た……`;
  if(v.r==='できる')why+='<br>できる本身就是「する」的可能形，所以沒有可能、被動、使役形。';
 }else{
  if(v.r.endsWith('する')){
   const bk=v.t.slice(0,-2), br=v.r.slice(0,-2);
   const S={dict:'する',masu:'します',masen:'しません',mashita:'しました',nai:'しない',nakatta:'しなかった',te:'して',ta:'した',tai:'したい',pot:'できる',vol:'しよう',ba:'すれば',pass:'される',caus:'させる',imp:'しろ'};
   for(const k in S)f[k]=[bk+S[k],br+S[k]];
   why=`「${bk?bk+'＋':''}する」屬於<b>第三類（不規則動詞）</b>，所有變化都要背，但規則和「する」完全一樣。${bk?'很多漢語名詞加上する就變成動詞，例如 勉強する、旅行する。':''}`;
  }else{
   const kj=v.t.endsWith('来る'), bk=v.t.slice(0,-2), br=v.r.slice(0,-2);
   const S={dict:'くる',masu:'きます',masen:'きません',mashita:'きました',nai:'こない',nakatta:'こなかった',te:'きて',ta:'きた',tai:'きたい',pot:'こられる',vol:'こよう',ba:'くれば',pass:'こられる',caus:'こさせる',imp:'こい'};
   for(const k in S)f[k]=[bk+(kj?'来'+S[k].slice(1):S[k]),br+S[k]];
   why='「来る」屬於<b>第三類（不規則動詞）</b>。注意漢字「来」的讀音會變：<b>き</b>ます、<b>こ</b>ない、<b>く</b>れば。';
  }
 }
 return {f,why};
}
const EXS={te:['ください','請…'],nai:['でください','請不要…'],ta:['ことがあります','曾經…過'],tai:['です','想…'],vol:['と思っています','打算…']};
let vg=0, vi=load('vi',0);
function vRender(){
 $('#vgrp').innerHTML=['全部','第一類','第二類','第三類'].map((n,i)=>`<button type="button" class="chip" data-vg="${i}" aria-pressed="${i===vg}">${n}</button>`).join('');
 const opts=VLIST.map((v,i)=>[v,i]).filter(([v])=>!vg||v.g===vg);
 if(!opts.some(([,i])=>i===vi))vi=opts[0][1];
 $('#vsel').innerHTML=opts.map(([v,i])=>`<option value="${i}"${i===vi?' selected':''}>${esc(v.t)}（${esc(v.r)}）${esc(v.m)}</option>`).join('');
 const v=VLIST[vi], {f,why}=conj(v);
 $('#vout').innerHTML=`<div class="vhead"><span class="t" lang="ja">${esc(v.t)}</span>${v.t!==v.r?`<span lang="ja" style="font-size:22px;color:var(--mute)">${esc(v.r)}</span>`:''}${sayBtn(v.r)}<span style="font-size:20px">${esc(v.m)}</span><span class="g">${['','第一類・五段','第二類・一段','第三類・不規則'][v.g]}</span></div>
 <div class="why">${why}</div>
 <div class="vforms">${FN.map(([k,n,d])=>{const x=f[k];if(!x)return `<div class="vf"><div class="n">${n}</div><div class="f"><b style="color:var(--mute);font-size:18px">（這個動詞沒有此形）</b></div></div>`;
  const e=EXS[k];return `<div class="vf"><div class="n">${n}</div><div class="f"><div><b lang="ja">${esc(x[0])}</b>${x[0]!==x[1]?`<small>${esc(x[1])}</small>`:''}</div>${sayBtn(x[1])}</div><p>${d}${e?`<br>例：<span lang="ja">${esc(x[0]+e[0])}</span>（${e[1]}）`:''}</p></div>`}).join('')}</div>`;
}
$('#vsel').onchange=e=>{vi=+e.target.value;save('vi',vi);vRender()};
$('#vrand').onclick=()=>{const o=VLIST.map((v,i)=>[v,i]).filter(([v])=>!vg||v.g===vg);vi=o[Math.floor(Math.random()*o.length)][1];save('vi',vi);vRender()};
$('#vgrp').addEventListener('click',e=>{const b=e.target.closest('[data-vg]');if(b){vg=+b.dataset.vg;vRender()}});

/* ---------- 會話 ---------- */
let ti=load('ti',0);
function tRender(){
 $('#tcats').innerHTML=TALKS.map((t,i)=>`<button type="button" class="chip" data-ti="${i}" aria-pressed="${i===ti}">${esc(t.t)}</button>`).join('');
 const t=TALKS[ti], first=t.lines[0][0];
 $('#tout').innerHTML=`<h3>${esc(t.t)}</h3><p style="color:var(--mute);margin:0 0 6px">情境：${esc(t.s)}</p>
 <button type="button" class="btn pri" id="tplay">播放整段對話</button>
 <div class="dlg">${t.lines.map(l=>`<div class="ln${l[0]===first?'':' r'}"><div class="who">${esc(l[0])}</div><div class="bub"><div class="row">${sayBtn(K(l[1]))}<div><div class="jp" lang="ja">${R(l[1])}</div><div class="zh">${esc(l[2])}</div></div></div></div></div>`).join('')}</div>
 <div class="keys"><h4>重點詞句</h4><ul>${t.key.map(k=>`<li><span lang="ja">${R(k)}</span></li>`).join('')}</ul></div>`;
 $('#tplay').onclick=()=>{try{speechSynthesis.cancel()}catch(e){}t.lines.forEach(l=>say(K(l[1]),true))};
}
$('#tcats').addEventListener('click',e=>{const b=e.target.closest('[data-ti]');if(b){ti=+b.dataset.ti;save('ti',ti);tRender()}});

/* ---------- 路線 ---------- */
function pRender(){
 $('#steps').innerHTML=PLAN.map(p=>`<div class="st"><div class="wk">${p[0]}</div><div class="dot"><i></i></div><div class="tx"><h3>${p[1]}</h3><p>${p[2]}</p><a href="#${p[3]}">前往${({kana:'五十音',sound:'發音規則',lessons:'文法課程',verbs:'動詞變化',talk:'情境會話'})[p[3]]} ›</a></div></div>`).join('');
 $('#daily').innerHTML=DAILY.map(d=>`<div><b>${d[0]}</b><strong>${d[1]}</strong><p style="margin:4px 0 0;color:var(--mute)">${d[2]}</p></div>`).join('');
 $('#ff').innerHTML=FALSE_FRIENDS.map(f=>`<div>${sayBtn(f[1])}<span class="t" lang="ja">${f[0]}</span><p><span lang="ja">${f[1]}</span><br>＝<b>${f[2]}</b>　<s>${f[3]}</s></p></div>`).join('');
}

/* ---------- 路由 ---------- */
const VIEWS=['kana','sound','quiz','lessons','words','verbs','talk','path'];
let shown='';
function route(){
 let h=location.hash.slice(1);
 const m=h.match(/^lesson-(\d+)$/);
 if(m){const n=+m[1]-1;if(n>=0&&n<LESSONS.length){li=n;save('li',li)}h='lessons'}
 if(!VIEWS.includes(h))h='kana';
 VIEWS.forEach(v=>$('#v-'+v).classList.toggle('on',v===h));
 $$('nav.tabs a').forEach(a=>a.getAttribute('href')==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(h==='quiz')qRender();
 if(h==='lessons'){lList();lRender()}
 if(h==='kana')kanaGrid();
 if(shown&&shown!==h)window.scrollTo(0,0);
 shown=h;
 const a=$('nav.tabs a[aria-current]');if(a)a.scrollIntoView({block:'nearest',inline:'nearest'});
}
window.addEventListener('hashchange',route);

/* ---------- 啟動 ---------- */
$$('main p.lead, #v-path p').forEach(p=>{if(p.innerHTML.includes('{{'))p.innerHTML=J(p.innerHTML)});
kanaGrid();kanaDet(false);kanaExtras();
wRender();vRender();tRender();pRender();lList();lRender();
route();
try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch(e){}
}
