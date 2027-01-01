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
const V={
h(){const a=co.map(acc).sort((x,y)=>y.r-x.r),d=sum(a,'d'),p=sum(a,'p'),max=Math.max(1,...a.map(x=>x.r)),s=sum(live('sup').filter(r=>r.party!='المحافظة'),'total'),sp=sum(live('pay').filter(r=>r.method!='نقدي'),'total');
return `<section class="hero">المتبقي على الشركات<b>${f(d-p)}</b><small>المديونية ${f(d)} · المسدد ${f(p)}</small><small>المتبقي للقطاع ${f(s-sp)}</small></section>`+box('الشركات',a.map(x=>`<div data-a="co" data-v="${esc(x.n)}">${row(x.n,f(x.r))}<div class="bar" style="width:${Math.max(0,x.r/max*100)}%"></div></div>`).join(''))+box('المخزون',it.map(i=>[i,stock(i[0])]).filter(x=>x[1]).map(([i,q])=>row(i[0],f(q),i[1])).join(''))+box('ملف Excel',`<small>اختر الملف الأصلي (المديونية.xlsx) فتنزل نسخة فيها كل ما سُجل في التطبيق</small><input type="file" id="xf" accept=".xlsx"><p>${esc(msg)}</p>`)+`<button data-a="out">خروج (${esc(me.name)})</button>`},
c(){sel=sel||co[0][0];const a=acc(co.find(c=>c[0]==sel)),l=tx.filter(r=>r.party==sel&&r.kind!='sup').reverse(),seen={};l.filter(r=>r.kind=='dis').forEach(r=>(seen[r.inv]=seen[r.inv]||[]).push(r));
const cb=(k,id)=>me.role=='admin'?` <button data-a="cancel" data-v="${k},${id}">إلغاء</button>`:'';
return lab('الشركة',`<select id="cs">${opt(co.map(c=>c[0]),sel)}</select>`)+`<section class="hero">المتبقي<b>${f(a.r)}</b><small>المديونية ${f(a.d)} · المسدد ${f(a.p)}</small></section>`+box('السداد',l.filter(r=>r.kind=='pay').map(r=>row(`${r.method} ${r.cancelled?'(ملغى)':''}`,f(r.total)+(r.cancelled?'':cb('pay',r.id)),`${r.date} · ${r.receipt||''} · ${r.by_name||''}`)).join(''))+box('الفواتير',Object.entries(seen).reverse().map(([n,x])=>`<details><summary class="row">فاتورة ${n} · ${x[0].date}${x[0].cancelled?' (ملغاة)':''}<span>${f(sum(x,'total'))}</span></summary>${x.map(r=>row(r.item,f(r.total),'الكمية '+f(r.base_qty))).join('')}<small>${esc(x[0].by_name||'')}</small>${x[0].cancelled?'':cb('dis',n)}</details>`).join(''))},
o(){const open=ords.filter(o=>o.status=='open'),m={};od.d=od.d||today();open.filter(o=>od.all?o.date<=od.d:o.date==od.d).forEach(o=>o.lines.forEach(l=>m[l.item+'|'+l.unit]=(m[l.item+'|'+l.unit]||0)+l.qty));
sel=sel||co[0][0];const o=open.find(o=>o.company==sel);
return box('طلبية مجمعة',lab('التاريخ',`<input type="date" id="od" value="${od.d}">`)+lab('العرض',`<select id="om"><option value="1" ${od.all?'selected':''}>كل المفتوح لحد التاريخ</option><option value="0" ${od.all?'':'selected'}>اليوم ده بس</option></select>`)+(Object.entries(m).map(([k,q])=>row(k.split('|')[0],f(q),k.split('|')[1])).join('')||'<p>لا توجد طلبيات مفتوحة</p>'))+box('طلبية شركة',lab('الشركة',`<select id="cs">${opt(co.map(c=>c[0]),sel)}</select>`)+(o?o.lines.map((l,i)=>row(l.item,`${f(l.qty)} ${esc(l.unit)}${can()?` <button data-a="odel" data-v="${i}">مسح</button>`:''}`)).join('')+`<small>بتاريخ ${o.date}</small>`:'<p>لا توجد طلبية مفتوحة</p>')+(can()?entryFields()+'<button class="go" data-a="oadd">أضف للطلبية</button>'+(o?' <button data-a="ost" data-v="done">تم التوزيع</button> <button data-a="ost" data-v="cancelled">ملغية</button>':''):''))},
a(){if(!can())return box('تسجيل','<p>صلاحيتك مشاهدة فقط</p>');return box('فاتورة',lab('النوع','<select id="ty"><option value="dis">توزيع</option><option value="sup">توريد</option></select>')+lab('التاريخ',`<input type="date" id="dt" value="${today()}">`)+lab('الشركة (للتوزيع)',`<select id="pa">${opt(co.map(c=>c[0]))}</select>`)+lab('جهة التوريد (للتوريد)',`<select id="sr">${opt(['الاثنين','المحافظة','القطاع'])}</select>`)+entryFields()+lab('سعر يدوي للوحدة (اختياري)','<input type="number" id="mp">')+'<button data-a="line">أضف الصنف</button> <button class="go" data-a="inv">حفظ الفاتورة</button>'+lines.map(l=>row(l.item,f(l.total),f(l.qty)+' '+l.unit)).join(''))+box('سداد',lab('التاريخ',`<input type="date" id="pd" value="${today()}">`)+lab('الشركة',`<select id="pc">${opt(co.map(c=>c[0]))}</select>`)+lab('المبلغ','<input type="number" id="am">')+lab('النوع',`<select id="mt">${opt(['تحويل بنكي','نقدي','خصم بونات','خصم مهرجان','أخرى'])}</select>`)+lab('رقم الإيصال','<input id="rc">')+lab('اسم المسدد','<input id="py">')+'<button class="go" data-a="pay">حفظ السداد</button>')}};
const units=i=>[i[1],i[2]].filter(Boolean);
function entryFields(){return lab('الصنف',`<select id="it">${opt(it.map(i=>i[0]))}</select>`)+lab('الوحدة',`<select id="un">${opt(units(it[0]))}</select>`)+lab('الكمية','<input type="number" id="q">')}
function draw(){$('n').innerHTML=Object.entries({h:'الرئيسية',c:'الشركات',a:'+ تسجيل',o:'الطلبيات'}).map(([k,t])=>`<button data-a="tab" data-v="${k}" class="${tab==k?'on':''}">${t}</button>`).join('');$('m').innerHTML=V[tab]()}
const ok=r=>{if(r.error)throw r.error};
const A={
async login(){const{error}=await db.auth.signInWithPassword({email:v('u').trim().toLowerCase()+'@app.local',password:v('pw')});error?login('اسم المستخدم أو كلمة السر غير صحيحة'):load()},
async out(){await db.auth.signOut();location.reload()},
tab(k){tab=k;lines=[];draw()},co(n){sel=n;tab='c';draw()},
line(){const i=it.find(i=>i[0]==v('it')),q=+v('q'),u=v('un'),bq=u==i[2]?q/i[3]:q,m=+v('mp')||null,p=pr.filter(p=>p[0]==i[0]&&p[1]<=v('dt')).sort((a,b)=>a[1].localeCompare(b[1])).pop();
if(!(q>0))return alert('أدخل الكمية');if(!m&&!p)return alert('لا يوجد سعر، اكتب سعرًا يدويًا');
if(v('ty')=='dis'&&stock(i[0])-sum(lines.filter(l=>l.item==i[0]),'base_qty')<bq&&!confirm('رصيد المحافظة سيصبح سالبًا، تكمل؟'))return;
lines.push({item:i[0],qty:q,unit:u,price:m,base_qty:bq,total:m?q*m:bq*p[2]});const keep=['ty','dt','pa','sr'].map(x=>[x,v(x)]);draw();keep.forEach(([x,y])=>$(x).value=y)},
async inv(){if(!lines.length)return alert('أضف صنفًا');const k=v('ty'),rows=lines.map(l=>({...l,date:v('dt'),party:k=='dis'?v('pa'):v('sr')}));const r=await db.rpc('add_invoice',{k,rows});ok(r);lines=[];alert('تم حفظ الفاتورة رقم '+r.data);await load()},
async pay(){const a=+v('am'),rc=v('rc').trim();if(!(a>0))return alert('أدخل المبلغ');if(rc&&rc!='لايوجد'&&live('pay').some(r=>r.receipt==rc)&&!confirm('رقم الإيصال مكرر، تكمل؟'))return;
ok(await db.from('tx').insert({kind:'pay',date:v('pd'),party:v('pc'),total:a,method:v('mt'),receipt:rc,payer:v('py')}));alert('تم الحفظ');await load()},
async cancel(x){const[k,id]=x.split(',');if(!confirm('تأكيد الإلغاء؟'))return;const q=db.from('tx').update({cancelled:true}).eq('kind',k);ok(await q.eq(k=='pay'?'id':'inv',id));await load()},
async oadd(){const q=+v('q');if(!(q>0))return alert('أدخل الكمية');const o=await openOrder(),l={item:v('it'),unit:v('un'),qty:q};
ok(o?await db.from('orders').update({lines:[...o.lines,l]}).eq('id',o.id):await db.from('orders').insert({company:sel,date:today(),lines:[l]}));await load()},
async odel(i){const o=await openOrder();if(o)ok(await db.from('orders').update({lines:o.lines.filter((_,n)=>n!=i)}).eq('id',o.id));await load()},
async ost(s){const o=await openOrder();if(o&&confirm('تأكيد؟'))ok(await db.from('orders').update({status:s}).eq('id',o.id));await load()}};
const openOrder=async()=>{const r=await db.from('orders').select().eq('company',sel).eq('status','open').maybeSingle();ok(r);return r.data};
let busy=false;
onclick=async e=>{const t=e.target.closest('[data-a]');if(!t||busy)return;busy=true;try{await A[t.dataset.a](t.dataset.v)}catch(x){alert('لم يتم الحفظ: '+x.message)}busy=false};
onchange=e=>{const i=e.target.id;if(i=='cs'){sel=v('cs');draw()}if(i=='od'){od.d=v('od');draw()}if(i=='om'){od.all=v('om')=='1';draw()}if(i=='it')$('un').innerHTML=opt(units(it.find(x=>x[0]==v('it'))));if(i=='xf'&&e.target.files[0])excel(e.target.files[0]).catch(x=>alert('تعذر التصدير: '+x.message))};
// يكتب في خانات الإدخال بالملف الأصلي دون لمس المعادلات أو التنسيق
async function excel(file){const z=await JSZip.loadAsync(file),P=s=>new DOMParser().parseFromString(s,'application/xml'),read=async p=>P(await z.file(p).async('string')),save=(p,d)=>z.file(p,new XMLSerializer().serializeToString(d));
const wb=await read('xl/workbook.xml'),rels=[...(await read('xl/_rels/workbook.xml.rels')).getElementsByTagName('Relationship')];
for(const[kind,name,key]of[['sup','الوارد','E'],['dis','التوزيع','E'],['pay','السداد','B']]){
const s=[...wb.getElementsByTagName('sheet')].find(s=>s.getAttribute('name')==name),target=rels.find(r=>r.getAttribute('Id')==s.getAttribute('r:id')).getAttribute('Target').replace(/^\/?(xl\/)?/,'xl/'),d=await read(target),ns=d.documentElement.namespaceURI,rows={};
let last=3;for(const r of d.getElementsByTagName('row')){const n=+r.getAttribute('r');rows[n]=r;const c=[...r.children].find(c=>c.getAttribute('r')==key+n);if(n>3&&c&&c.children.length)last=n}
const set=(n,col,val)=>{if(val===null||val===undefined||val==='')return;const r=rows[n];if(!r)throw Error('الشيت امتلأ');let c=[...r.children].find(c=>c.getAttribute('r')==col+n);
if(!c){c=d.createElementNS(ns,'c');c.setAttribute('r',col+n);r.insertBefore(c,[...r.children].find(x=>{const l=x.getAttribute('r').replace(/\d/g,'');return l.length>col.length||l.length==col.length&&l>col})||null)}
c.textContent='';if(typeof val=='number'){c.removeAttribute('t');const e=d.createElementNS(ns,'v');e.textContent=val;c.appendChild(e)}else{c.setAttribute('t','inlineStr');const is=d.createElementNS(ns,'is'),t=d.createElementNS(ns,'t');t.textContent=val;is.appendChild(t);c.appendChild(is)}};
let prev;for(const x of live(kind).filter(r=>!r.seeded)){const n=++last,day=Date.parse(x.date)/864e5+25569,first=x.inv!==prev;prev=x.inv;
if(kind=='pay')[day,x.party,+x.total,x.method,x.receipt,x.payer].forEach((val,i)=>set(n,'ABCDEF'[i],val));
else{if(first)set(n,'A','✓');if(first||kind=='sup'){set(n,'C',day);set(n,'D',x.party)}set(n,'E',x.item);set(n,'F',+x.qty);set(n,'G',x.unit);if(x.price)set(n,'H',+x.price)}}
save(target,d)}
let c=wb.getElementsByTagName('calcPr')[0];if(c){c.setAttribute('fullCalcOnLoad','1');save('xl/workbook.xml',wb)}
const a=document.createElement('a');a.href=URL.createObjectURL(await z.generateAsync({type:'blob'}));a.download='المديونية-'+today()+'.xlsx';a.click();msg='تم تنزيل الملف';draw()}
load();
