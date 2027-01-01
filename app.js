const db=supabase.createClient(CFG.url,CFG.key);
let me,co=[],it=[],pr=[],tx=[],ords=[],tab='h',sel='',lines=[],msg='',od={all:true,d:''};
const $=i=>document.getElementById(i),v=i=>$(i).value,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),f=n=>(+n||0).toLocaleString('en-US',{maximumFractionDigits:2}),today=()=>new Date().toLocaleDateString('en-CA'),sum=(a,k)=>a.reduce((s,r)=>s+(+r[k]||0),0);
const live=k=>tx.filter(r=>r.kind==k&&!r.cancelled),can=()=>me.role!='viewer';
const opt=(a,s)=>a.map(x=>`<option ${x==s?'selected':''}>${esc(x)}</option>`).join(''),lab=(t,h)=>`<label>${t}${h}</label>`,row=(a,b,s)=>`<div class="row"><span>${esc(a)}<small>${esc(s||'')}</small></span><span>${b}</span></div>`,box=(t,h)=>`<section><b>${t}</b>${h}</section>`;
const acc=c=>{const d=c[1]+sum(live('dis').filter(r=>r.party==c[0]),'total'),p=sum(live('pay').filter(r=>r.party==c[0]),'total');return{n:c[0],d,p,r:d-p}};
const stock=n=>Math.round(((it.find(i=>i[0]==n)?.[4]||0)+sum(live('sup').filter(r=>r.item==n&&r.party!='القطاع'),'base_qty')-sum(live('dis').filter(r=>r.item==n),'base_qty'))*1e6)/1e6;
async function all(t){let a=[];for(let i=0;;i+=1000){const{data,error}=await db.from(t).select().order('id').range(i,i+999);if(error)throw error;a=a.concat(data);if(data.length<1000)return a}}
async function load(){try{const{data:{session}}=await db.auth.getSession();if(!session)return login();
const{data}=await db.from('profiles').select().eq('id',session.user.id).maybeSingle();if(!data){await db.auth.signOut();return login('هذا المستخدم ليس له صلاحية')}me=data;
const R=await db.from('ref').select();if(R.error)throw R.error;const g=k=>R.data.find(x=>x.key==k)?.data||[];co=g('co');it=g('it');pr=g('pr');[tx,ords]=await Promise.all([all('tx'),all('orders')]);draw()}catch(e){$('m').textContent='تعذر الاتصال: '+e.message}}
function login(m=''){$('n').innerHTML='';$('m').innerHTML=box('تسجيل الدخول',lab('اسم المستخدم','<input id="u" autocapitalize="none">')+lab('كلمة السر','<input id="pw" type="password">')+`<button class="go" data-a="login">دخول</button><p class="neg">${esc(m)}</p>`)}
let mode='dis',cv='',inv='',olines=[],head={},ip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e});
const alone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const trio=(t,d,p,a='')=>`<section ${a}><b>${esc(t)}</b><div class="trio"><div><small>الإجمالي</small>${f(d)}</div><div><small>السداد</small>${f(p)}</div><div class="${d-p<0?'neg':''}"><small>المتبقي</small><b>${f(d-p)}</b></div></div></section>`;
const btn=(a,v,t,c='')=>`<button class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const list=(a,act)=>a.map((l,i)=>row(l.item,`${l.total!=null?f(l.total):''} ${btn(act,i,'مسح')}`,f(l.qty)+' '+l.unit)).join('');
const groups=c=>{const g={};tx.filter(r=>r.party==c&&r.kind=='dis').forEach(r=>(g[r.inv]=g[r.inv]||[]).push(r));return g};
const payRows=c=>tx.filter(r=>r.party==c&&r.kind=='pay').sort((a,b)=>b.date.localeCompare(a.date)).map(r=>row(r.method+(r.cancelled?' (ملغى)':''),f(r.total)+(!r.cancelled&&me.role=='admin'?' '+btn('cancel','pay,'+r.id,'إلغاء'):''),`${r.date} · ${r.receipt||''} · ${r.payer||''}`)).join('')||'<p>لا يوجد سداد</p>';
const V={
h(){const a=co.map(acc),paid=sum(live('pay'),'total'),
gov=sum(live('sup').filter(r=>r.party!='القطاع'),'total'),sec=sum(live('sup').filter(r=>r.party!='المحافظة'),'total'),cash=sum(live('pay').filter(r=>r.method=='نقدي'),'total');
return (can()?`<div class="big">${btn('go','dis','🚚<br>توزيع','go')}${btn('go','sup','📦<br>توريد','go')}${btn('go','pay','💵<br>سداد','go')}</div>`:'')
+trio('المحافظة',gov,paid)+trio('الشركات',sum(a,'d'),sum(a,'p'))+trio('القطاع',sec,paid-cash)
+'<h3>حساب كل شركة</h3>'+a.sort((x,y)=>y.r-x.r).map(x=>trio(x.n,x.d,x.p,`data-a="co" data-v="${esc(x.n)}"`)).join('')
+`<details><summary class="row">المخزون</summary>${it.map(i=>[i,stock(i[0])]).filter(x=>x[1]).map(([i,q])=>row(i[0],f(q),i[1])).join('')}</details>`
+box('ملف Excel',btn('xl','','📊 سحب Excel','go')+`<p>${esc(msg)}</p>`)+(alone()?'':btn('install','','📲 تثبيت التطبيق','go')+' ')+btn('out','',`خروج (${esc(me.name)})`)},
c(){if(!sel)return '<h3>الشركات</h3>'+co.map(acc).map(x=>trio(x.n,x.d,x.p,`data-a="co" data-v="${esc(x.n)}"`)).join('');
const a=acc(co.find(c=>c[0]==sel)),g=groups(sel),back=(v,t)=>btn('cv',v,'→ '+t);
if(inv&&g[inv]){const x=g[inv];return back('inv','الفواتير')+box(`فاتورة ${inv} · ${x[0].date}${x[0].cancelled?' (ملغاة)':''}`,x.map(r=>row(r.item,f(r.total),`${r.qty!=null?f(r.qty)+' '+r.unit:f(r.base_qty)}${r.price?' × '+f(r.price):''}`)).join('')+row('الإجمالي',f(sum(x,'total')),x[0].by_name)+(!x[0].cancelled&&me.role=='admin'?btn('cancel','dis,'+inv,'إلغاء الفاتورة'):''))}
if(cv=='inv')return back('',sel)+box('الفواتير',Object.entries(g).sort((a,b)=>b[0]-a[0]).map(([n,x])=>`<div data-a="open" data-v="${n}">${row('فاتورة '+n+(x[0].cancelled?' (ملغاة)':''),f(sum(x,'total'))+' ‹',x[0].date)}</div>`).join('')||'<p>لا توجد فواتير</p>');
if(cv=='pay')return back('',sel)+box('السداد',payRows(sel));
return btn('tab','c','→ الشركات')+trio(sel,a.d,a.p)+`<div class="big">${btn('cv','inv','🧾<br>الفواتير')}${btn('cv','pay','💵<br>السداد')}${btn('tab','o','📝<br>الطلبية')}</div>`+(can()?`<div class="big">${btn('go','dis','🚚<br>توزيع','go')}${btn('go','pay','💵<br>سداد جديد','go')}</div>`:'')},
o(){const open=ords.filter(o=>o.status=='open'),m={};od.d=od.d||today();open.filter(o=>od.all?o.date<=od.d:o.date==od.d).forEach(o=>o.lines.forEach(l=>m[l.item+'|'+l.unit]=(m[l.item+'|'+l.unit]||0)+l.qty));
const c=sel||co[0][0],o=open.find(o=>o.company==c);
return box('طلبية شركة',lab('الشركة',`<select id="cs">${opt(co.map(c=>c[0]),c)}</select>`)+(o?list(o.lines,'odel')+`<small>بتاريخ ${o.date}</small>`:'<p>لا توجد طلبية مفتوحة</p>')+(can()?entryFields()+btn('oline','','＋ أضف صنف')+(olines.length?'<p><b>أصناف لم تُحفظ بعد</b></p>'+list(olines,'odrop')+btn('oadd','','حفظ الطلبية','go'):'')+(o?'<p>'+btn('ost','done','تم التوزيع')+' '+btn('ost','cancelled','ملغية')+'</p>':''):''))
+box('طلبية مجمعة',lab('التاريخ',`<input type="date" id="od" value="${od.d}">`)+lab('العرض',`<select id="om"><option value="1" ${od.all?'selected':''}>كل المفتوح لحد التاريخ</option><option value="0" ${od.all?'':'selected'}>اليوم ده بس</option></select>`)+(Object.entries(m).map(([k,q])=>row(k.split('|')[0],f(q),k.split('|')[1])).join('')||'<p>لا توجد طلبيات مفتوحة</p>'))},
a(){const back=btn('tab','h','→ الرئيسية'),cos=lab('الشركة',`<select id="pa">${opt(co.map(c=>c[0]),head.pa||sel)}</select>`),date=lab('التاريخ',`<input type="date" id="dt" value="${head.dt||today()}">`);
if(mode=='pay')return back+box('سداد جديد',date+cos+lab('المبلغ','<input type="number" inputmode="decimal" id="am">')+lab('النوع',`<select id="mt">${opt(['تحويل بنكي','نقدي','خصم بونات','خصم مهرجان','أخرى'])}</select>`)+lab('رقم الإيصال','<input id="rc">')+lab('اسم المسدد','<input id="py">')+btn('pay','','حفظ السداد','go'));
return back+box(mode=='dis'?'فاتورة توزيع':'فاتورة توريد',date+(mode=='dis'?cos:lab('جهة التوريد',`<select id="sr">${opt(['الاثنين','المحافظة','القطاع'],head.sr)}</select>`)))
+box('إضافة صنف',entryFields()+lab('سعر يدوي للوحدة (اختياري)','<input type="number" inputmode="decimal" id="mp">')+btn('line','','＋ أضف صنف'))
+(lines.length?box(`أصناف الفاتورة (${lines.length})`,list(lines,'drop')+row('الإجمالي',f(sum(lines,'total')))+btn('inv','','حفظ الفاتورة','go')):'')}};
const units=i=>[i[1],i[2]].filter(Boolean);
function entryFields(){return lab('الصنف',`<select id="it">${opt(it.map(i=>i[0]))}</select>`)+lab('الوحدة',`<select id="un">${opt(units(it[0]))}</select>`)+lab('الكمية','<input type="number" id="q">')}
function draw(){$('n').innerHTML=Object.entries({h:'الرئيسية',c:'الشركات',o:'الطلبيات'}).map(([k,t])=>`<button data-a="tab" data-v="${k}" class="${tab==k?'on':''}">${t}</button>`).join('');$('m').innerHTML=V[tab]()}
const saveHead=()=>['dt','pa','sr'].forEach(k=>{if($(k))head[k]=v(k)});
const ok=r=>{if(r.error)throw r.error};
const A={
async login(){const{error}=await db.auth.signInWithPassword({email:v('u').trim().toLowerCase()+'@app.local',password:v('pw')});error?login('اسم المستخدم أو كلمة السر غير صحيحة'):load()},
async out(){await db.auth.signOut();location.reload()},
tab(k){if(k!='o')sel='';tab=k;cv=inv='';lines=[];olines=[];head={};draw();scrollTo(0,0)},
co(n){sel=n;tab='c';cv=inv='';draw();scrollTo(0,0)},
cv(k){cv=k;inv='';draw()},open(n){inv=n;draw();scrollTo(0,0)},
go(k){if(tab!='c')sel='';mode=k;tab='a';lines=[];head={};draw();scrollTo(0,0)},
async xl(){const r=await db.storage.from('files').download('template.xlsx');if(r.error)throw Error('ملف القالب template.xlsx غير موجود في Supabase');await excel(r.data)},
async install(){if(ip){ip.prompt();ip=null}else alert(/iphone|ipad/i.test(navigator.userAgent)?'من Safari: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»':'من Chrome: القائمة ⋮ ثم «إضافة إلى الشاشة الرئيسية»')},
line(){const i=it.find(i=>i[0]==v('it')),q=+v('q'),u=v('un'),bq=u==i[2]?q/i[3]:q,m=+v('mp')||null,p=pr.filter(p=>p[0]==i[0]&&p[1]<=v('dt')).sort((a,b)=>a[1].localeCompare(b[1])).pop();
if(!(q>0))return alert('أدخل الكمية');if(!m&&!p)return alert('لا يوجد سعر، اكتب سعرًا يدويًا');
if(mode=='dis'&&stock(i[0])-sum(lines.filter(l=>l.item==i[0]),'base_qty')<bq&&!confirm('رصيد المحافظة سيصبح سالبًا، تكمل؟'))return;
saveHead();lines.push({item:i[0],qty:q,unit:u,price:m,base_qty:bq,total:m?q*m:bq*p[2]});draw()},
drop(i){saveHead();lines.splice(i,1);draw()},
async inv(){if(!lines.length)return alert('أضف صنفًا');saveHead();const party=mode=='dis'?head.pa:head.sr,rows=lines.map(l=>({...l,date:head.dt,party}));
if(!confirm(`حفظ فاتورة ${party} بإجمالي ${f(sum(lines,'total'))}؟`))return;
const r=await db.rpc('add_invoice',{k:mode,rows});ok(r);lines=[];head={};alert('تم حفظ الفاتورة رقم '+r.data);await load()},
async pay(){const a=+v('am'),who=v('pa'),rc=v('rc').trim();if(!(a>0))return alert('أدخل المبلغ');if(rc&&rc!='لايوجد'&&live('pay').some(r=>r.receipt==rc)&&!confirm('رقم الإيصال مكرر، تكمل؟'))return;
if(!confirm(`سداد ${f(a)} من ${who}؟`))return;
ok(await db.from('tx').insert({kind:'pay',date:v('dt'),party:who,total:a,method:v('mt'),receipt:rc,payer:v('py')}));alert('تم الحفظ');await load()},
async cancel(x){const[k,id]=x.split(',');if(!confirm('تأكيد الإلغاء؟'))return;const q=db.from('tx').update({cancelled:true}).eq('kind',k);ok(await q.eq(k=='pay'?'id':'inv',id));await load()},
oline(){const q=+v('q');if(!(q>0))return alert('أدخل الكمية');sel=v('cs');olines.push({item:v('it'),unit:v('un'),qty:q});draw()},
odrop(i){olines.splice(i,1);draw()},
async oadd(){sel=v('cs');const o=await openOrder();ok(o?await db.from('orders').update({lines:[...o.lines,...olines]}).eq('id',o.id):await db.from('orders').insert({company:sel,date:today(),lines:olines}));olines=[];await load()},
async odel(i){sel=v('cs');const o=await openOrder();if(o)ok(await db.from('orders').update({lines:o.lines.filter((_,n)=>n!=i)}).eq('id',o.id));await load()},
async ost(s){sel=v('cs');const o=await openOrder();if(o&&confirm('تأكيد؟'))ok(await db.from('orders').update({status:s}).eq('id',o.id));await load()}};
const openOrder=async()=>{const r=await db.from('orders').select().eq('company',sel).eq('status','open').maybeSingle();ok(r);return r.data};
let busy=false;
onclick=async e=>{const t=e.target.closest('[data-a]');if(!t||busy)return;busy=true;try{await A[t.dataset.a](t.dataset.v)}catch(x){alert('لم يتم الحفظ: '+x.message)}busy=false};
onchange=e=>{const i=e.target.id;if(i=='cs'){sel=v('cs');olines=[];draw()}if(i=='od'){od.d=v('od');draw()}if(i=='om'){od.all=v('om')=='1';draw()}if(i=='it')$('un').innerHTML=opt(units(it.find(x=>x[0]==v('it'))));};
// يكتب في خانات الإدخال بالملف الأصلي دون لمس المعادلات أو التنسيق
async function excel(file){const z=await JSZip.loadAsync(file),P=s=>new DOMParser().parseFromString(s,'application/xml'),read=async p=>P(await z.file(p).async('string')),save=(p,d)=>z.file(p,new XMLSerializer().serializeToString(d));
const ss=[...(await read('xl/sharedStrings.xml')).getElementsByTagName('si')].map(e=>[...e.getElementsByTagName('t')].map(t=>t.textContent).join('')),wb=await read('xl/workbook.xml'),rels=[...(await read('xl/_rels/workbook.xml.rels')).getElementsByTagName('Relationship')];
for(const[kind,name,key]of[['sup','الوارد','E'],['dis','التوزيع','E'],['pay','السداد','B']]){
const s=[...wb.getElementsByTagName('sheet')].find(s=>s.getAttribute('name')==name),target=rels.find(r=>r.getAttribute('Id')==s.getAttribute('r:id')).getAttribute('Target').replace(/^\/?(xl\/)?/,'xl/'),d=await read(target),ns=d.documentElement.namespaceURI,rows={};
const cells=n=>[...rows[n].children],cell=(n,col)=>cells(n).find(c=>c.getAttribute('r')==col+n),val=(n,col)=>{const c=cell(n,col),x=c?.getElementsByTagName('v')[0]?.textContent;return c?.getAttribute('t')=='s'?ss[+x]:c?.getAttribute('t')=='inlineStr'?c.textContent:x??''};
let last=3;for(const r of d.getElementsByTagName('row')){const n=+r.getAttribute('r');rows[n]=r;const c=[...r.children].find(c=>c.getAttribute('r')==key+n);if(n>3&&c&&c.children.length)last=n}
const set=(n,col,v)=>{if(v===null||v===undefined||v==='')return;const r=rows[n];if(!r)throw Error('الشيت امتلأ');let c=cell(n,col);
if(!c){c=d.createElementNS(ns,'c');c.setAttribute('r',col+n);r.insertBefore(c,cells(n).find(x=>{const l=x.getAttribute('r').replace(/\d/g,'');return l.length>col.length||l.length==col.length&&l>col})||null)}
c.textContent='';if(typeof v=='number'){c.removeAttribute('t');const e=d.createElementNS(ns,'v');e.textContent=v;c.appendChild(e)}else{c.setAttribute('t','inlineStr');const is=d.createElementNS(ns,'is'),t=d.createElementNS(ns,'t');t.textContent=v;is.appendChild(t);c.appendChild(is)}};
const day=x=>Date.parse(x.date)/864e5+25569,mine=tx.filter(r=>r.kind==kind),off=kind=='sup'?'Q':'R',used=new Set();
// الحركات القديمة موجودة في القالب: نطبق عليها الإلغاء فقط
for(const x of mine.filter(r=>r.seeded&&r.cancelled)){for(let n=4;n<=last;n++){if(!rows[n]||used.has(n))continue;
if(kind=='pay'){if(+val(n,'A')==day(x)&&val(n,'B')==x.party&&+val(n,'C')==+x.total&&val(n,'E')==(x.receipt||'')){used.add(n);cells(n).forEach(c=>{if('ABCDEFG'.includes(c.getAttribute('r').replace(/\d/g,''))){c.textContent='';c.removeAttribute('t')}});break}}
else if(+val(n,'B')==x.inv){used.add(x.inv);set(n,off,'ملغاة');break}}}
let prev;const add=mine.filter(r=>!r.seeded&&!(kind=='pay'&&r.cancelled)).sort((a,b)=>(a.inv||0)-(b.inv||0)||a.id-b.id);
for(const x of add){const n=++last,first=x.inv!==prev;prev=x.inv;
if(kind=='pay')[day(x),x.party,+x.total,x.method,x.receipt,x.payer].forEach((v,i)=>set(n,'ABCDEF'[i],v));
else{if(first){set(n,'A','✓');if(x.cancelled)set(n,off,'ملغاة')}if(first||kind=='sup'){set(n,'C',day(x));set(n,'D',x.party)}set(n,'E',x.item);set(n,'F',+x.qty);set(n,'G',x.unit);if(x.price)set(n,'H',+x.price)}}
save(target,d)}
let c=wb.getElementsByTagName('calcPr')[0];if(c){c.setAttribute('fullCalcOnLoad','1');save('xl/workbook.xml',wb)}
const a=document.createElement('a');a.href=URL.createObjectURL(await z.generateAsync({type:'blob'}));a.download='المديونية-'+today()+'.xlsx';a.click();msg='تم تنزيل الملف';draw()}
load();
