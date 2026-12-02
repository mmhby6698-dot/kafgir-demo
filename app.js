const fa=n=>Number(n).toLocaleString('fa-IR');
const T=n=>fa(Math.round(n/1000)*1000)+' تومان';
const $=s=>document.querySelector(s);
/* weekday index: JS getDay 6=شنبه */
const plan={6:{l:{n:'زرشک‌پلو با مرغ',p:285000,img:'zereshk'},d:{n:'سوپ جو',p:95000}},
 0:{l:{n:'کتلت و کته',p:220000,img:'kotlet'},d:{n:'کشک بادمجان',p:140000}},
 1:{l:{n:'کباب تابه‌ای',p:265000,img:'kabab'},d:{n:'سوپ جو',p:95000}},
 2:{l:{n:'ته‌چین مرغ',p:275000,img:'hero-sm'},d:{n:'کشک بادمجان',p:140000}},
 3:{l:{n:'کوبیده با پلو',p:310000,img:'koobideh'},d:{n:'عدسی',p:90000}},
 4:{l:{n:'آبگوشت و نان سنگک',p:295000,img:'abgoosht'},d:null}};
const wdName=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long'});
const dmName=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long'});
const CUT=22;
const now=new Date();
const days=[];
for(let i=1;days.length<6&&i<10;i++){const d=new Date(now);d.setDate(now.getDate()+i);d.setHours(12,0,0,0);if(d.getDay()===5)continue;days.push(d)}
const cap=d=>{const s=(d.getDate()*7+d.getMonth()*3)%9;return 12+s};
const order={};
const cutPassed=()=>new Date().getHours()>=CUT;
function render(){
 $('#days').innerHTML=days.map((d,k)=>{const p=plan[d.getDay()];const closed=k===0&&cutPassed();const left=cap(d)-(order[k+'l']||0)-(order[k+'d']||0);
  const meal=(m,lbl,o)=>o?`<div class="meal"><span>${lbl}<small>${o.n} · ${T(o.p)}</small></span>${closed?'<span class="closed-tag">بسته شد</span>':`<span class="step" role="group" aria-label="${lbl} ${wdName.format(d)}"><button type="button" data-k="${k}${m}" data-v="1" aria-label="یک پرس بیشتر" ${left<=0?'disabled':''}>+</button><output aria-live="polite">${fa(order[k+m]||0)}</output><button type="button" data-k="${k}${m}" data-v="-1" aria-label="یک پرس کمتر" ${(order[k+m]||0)?'':'disabled'}>−</button></span>`}</div>`:'';
  return `<li class="day${closed?' closed':''}"><div class="date"><span class="wd">${wdName.format(d)}</span><span class="dn">${dmName.format(d)}</span></div>
  <img src="img/${p.l.img}.webp" width="92" height="92" loading="lazy" alt="${p.l.n}">
  <div class="info"><h3>${p.l.n}</h3><p class="meta">${p.d?'شام: '+p.d.n:'پنجشنبه‌ها شام نداریم'}</p><span class="left${left<5?' low':''}">${left>0?fa(left)+' پرس مانده':'ظرفیت پر شد'}</span></div>
  <div class="meals">${meal('l','ناهار',p.l)}${meal('d','شام',p.d)}</div></li>`}).join('');
 summary();}
$('#days').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k;order[k]=Math.max(0,Math.min(8,(order[k]||0)+ +b.dataset.v));if(!order[k])delete order[k];const f=b.dataset.v;render();const nb=document.querySelector(`button[data-k="${k}"][data-v="${f}"]`);(nb&&!nb.disabled?nb:document.querySelector(`button[data-k="${k}"]:not(:disabled)`))?.focus();});
$('#area').addEventListener('change',summary);
function summary(){const rows=[];let food=0;const dset=new Set();
 Object.entries(order).forEach(([k,q])=>{const i=+k.slice(0,-1),m=k.slice(-1);const d=days[i];const o=plan[d.getDay()][m];food+=o.p*q;dset.add(i);rows.push({i,m,t:`${wdName.format(d)} ${dmName.format(d)} · ${m==='l'?'ناهار':'شام'}: ${o.n} × ${fa(q)}`,s:o.p*q})});
 rows.sort((a,b)=>a.i-b.i||(a.m<b.m?1:-1));
 const ship=dset.size*+$('#area').value;const disc=dset.size>=3?food*.1:0;const tot=food+ship-disc;
 $('#sumList').innerHTML=rows.length?rows.map(r=>`<li><span>${r.t}</span><b>${T(r.s)}</b></li>`).join(''):'<li class="empty">هنوز روزی انتخاب نشده</li>';
 $('#sFood').textContent=T(food);$('#sShip').textContent=dset.size?`${T(ship)} (${fa(dset.size)} روز)`:'۰ تومان';
 $('#sDiscRow').hidden=!disc;$('#sDisc').textContent='− '+T(disc);$('#sTotal').textContent=T(tot);
 const wa=$('#wa');wa.setAttribute('aria-disabled',!rows.length);
 wa.href='https://wa.me/989120000000?text='+encodeURIComponent('سلام، سفارش هفتگی از سایت کفگیر (نمونهٔ نمایشی):\n'+rows.map(r=>'- '+r.t).join('\n')+'\nمحله: '+$('#area').selectedOptions[0].text+'\nجمع: '+T(tot));}
/* board + countdown */
function board(){const d=days[0];$('#tmrDish').textContent=`${wdName.format(d)}: ${plan[d.getDay()].l.n}`;
 const n=new Date();const c=new Date(n);c.setHours(CUT,0,0,0);
 if(n>=c){$('#cutoff').textContent='سفارش این روز بسته شد؛ از روز بعدش انتخاب کنید.';return}
 let s=Math.floor((c-n)/1000);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);
 $('#cutoff').innerHTML=`تا بسته شدن سفارش: <b>${fa(h)} ساعت و ${fa(m)} دقیقه</b>`;}
board();setInterval(board,30000);
render();
/* menu */
const menu=[['زرشک‌پلو با مرغ','ران مرغ، زعفران، زرشک و پسته',285000,'zereshk'],['کوبیده با پلو','دو سیخ گوشت گوسفندی، گوجهٔ کبابی',310000,'koobideh'],['کباب تابه‌ای','با پیاز و فلفل کبابی',265000,'kabab'],['آبگوشت','نخود، لوبیا، دنبه کم، نان سنگک',295000,'abgoosht'],['کتلت و کته','کتلت گوشت و سیب‌زمینی، کتهٔ کره‌ای',220000,'kotlet'],['کشک بادمجان','کشک محلی، نعناداغ، گردو',140000,'kashk'],['سوپ جو و ماش','شام سبک، با لیمو ترش',95000,'soup']];
$('#menu').innerHTML=menu.map((m,i)=>`<li${i?'':' class="on"'}><button type="button" data-i="${i}" aria-pressed="${!i}"><span class="n">${m[0]}</span><span class="d">${m[1]}</span><span class="p">${T(m[2])}</span></button></li>`).join('');
$('#menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const m=menu[+b.dataset.i];
 document.querySelectorAll('#menu li').forEach(li=>{const on=li.contains(b);li.classList.toggle('on',on);li.firstChild.setAttribute('aria-pressed',on)});
 const im=$('#menuPic');im.style.opacity=0;setTimeout(()=>{im.src='img/'+m[3]+'.webp';im.alt=m[0];$('#menuCap').textContent=m[0];im.style.opacity=1},180);});
const bu=document.querySelector('.burger'),nav=$('#nav');
bu.addEventListener('click',()=>{const o=nav.classList.toggle('open');bu.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');bu.setAttribute('aria-expanded',false)}});
