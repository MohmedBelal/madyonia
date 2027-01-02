const db=supabase.createClient(CFG.url,CFG.key);
let me,co=[],it=[],pr=[],tx=[],ords=[],tab='h',sel='',lines=[],msg='',od={all:true,d:''};
const $=i=>document.getElementById(i),v=i=>$(i).value,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),f=n=>(+n||0).toLocaleString('en-US',{maximumFractionDigits:2}),today=()=>new Date().toLocaleDateString('en-CA'),sum=(a,k)=>a.reduce((s,r)=>s+(+r[k]||0),0);
const live=k=>tx.filter(r=>r.kind==k&&!r.cancelled),has=p=>me.role=='admin'||!!me.perms?.includes(p),can=()=>me.role=='company'||has('orders');
const opt=(a,s)=>a.map(x=>`<option ${x==s?'selected':''}>${esc(x)}</option>`).join(''),lab=(t,h)=>`<label>${t}${h}</label>`,row=(a,b,s)=>`<div class="row"><span>${esc(a)}<small>${esc(s||'')}</small></span><span>${b}</span></div>`,box=(t,h)=>`<section><b>${t}</b>${h}</section>`;
const acc=c=>{const d=c[1]+sum(live('dis').filter(r=>r.party==c[0]),'total'),p=sum(live('pay').filter(r=>r.party==c[0]),'total');return{n:c[0],d,p,r:d-p}};
const stock=n=>Math.round(((it.find(i=>i[0]==n)?.[4]||0)+sum(live('sup').filter(r=>r.item==n&&r.party!='القطاع'),'base_qty')-sum(live('dis').filter(r=>r.item==n),'base_qty'))*1e6)/1e6;
async function all(t){let a=[];for(let i=0;;i+=1000){const{data,error}=await db.from(t).select().order('id').range(i,i+999);if(error)throw error;a=a.concat(data);if(data.length<1000)return a}}
async function load(){try{const{data:{session}}=await db.auth.getSession();if(!session)return login();
const{data}=await db.from('profiles').select().eq('id',session.user.id).maybeSingle();if(!data||data.active===false){await db.auth.signOut();return login('هذا المستخدم ليس له صلاحية')}me=data;
const R=await db.from('ref').select();if(R.error)throw R.error;const g=k=>R.data.find(x=>x.key==k)?.data||[];co=g('co');it=g('it');pr=g('pr');[tx,ords]=await Promise.all([all('tx'),all('orders')]);draw()}catch(e){$('m').textContent='تعذر الاتصال: '+e.message}}
function login(m=''){$('n').innerHTML='';$('m').innerHTML=box('تسجيل الدخول',lab('اسم المستخدم','<input id="u" autocapitalize="none">')+lab('كلمة السر','<input id="pw" type="password">')+`<button class="go" data-a="login">دخول</button><p class="neg">${esc(m)}</p>`)}
let wp='المحافظة',users=[],ed=null,mode='dis',cv='',inv='',olines=[],head={},ip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e});
const alone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const n0=x=>Math.round(x).toLocaleString('en-US'),card=(t,d,p,a='')=>{const pc=d?Math.min(100,Math.max(0,Math.round(p/d*100))):0;return `<section ${a}><b>${esc(t)}</b><small> المتبقي</small><div class="rest ${d-p<0?'neg':''}">${n0(d-p)}</div><div class="row">الإجمالي<span>${n0(d)}</span></div><div class="row">المسدد<span>${n0(p)}</span></div><progress max="100" value="${pc}"></progress> <small>${pc}%</small></section>`};let trio=card;
const btn=(a,v,t,c='')=>`<button class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const list=(a,act)=>a.map((l,i)=>row(l.item,`${l.total!=null?f(l.total):''} ${btn(act,i,'مسح')}`,f(l.qty)+' '+l.unit)).join('');
const groups=c=>{const g={};tx.filter(r=>r.party==c&&r.kind=='dis').forEach(r=>(g[r.inv]=g[r.inv]||[]).push(r));return g};
const payRows=c=>tx.filter(r=>r.party==c&&r.kind=='pay').sort((a,b)=>b.date.localeCompare(a.date)).map(r=>row(r.method+(r.cancelled?' (ملغى)':''),f(r.total)+(!r.cancelled&&has('edit')?' '+btn('epay',r.id,'تعديل')+btn('cancel','pay,'+r.id,'إلغاء'):''),`${r.date} · ${r.receipt||''} · ${r.payer||''} ${who(r)}`)).join('')||'<p>لا يوجد سداد</p>';
const inp=(i,t,val='',type='text')=>lab(t,`<input id="${i}" type="${type}" value="${esc(val)}">`),pick=(i,t,a,s)=>lab(t,`<select id="${i}">${opt(a,s)}</select>`),PERMS={dis:'تسجيل توزيع',sup:'تسجيل توريد',pay:'تسجيل سداد',orders:'الطلبيات',edit:'تعديل وإلغاء',price:'الأسعار'};
let userForm=u=>{const i=u.id||'new';return `<details><summary class="row">${u.id?esc(u.name)+(u.active?'':' (موقوف)'):'＋ مستخدم جديد'}</summary>${u.id?'':inp('un_new','اسم الدخول (إنجليزي)')}${inp('nm_'+i,'الاسم',u.name||'')}${pick('rl_'+i,'النوع',['مستخدم','مدير'],u.role=='admin'?'مدير':'مستخدم')}${Object.entries(PERMS).map(([k,t])=>`<div><input type="checkbox" id="p_${k}_${i}" ${u.perms?.includes(k)?'checked':''}> ${t}</div>`).join('')}${u.id?`<div><input type="checkbox" id="ac_${i}" ${u.active?'checked':''}> الحساب شغال</div>`:''}${inp('pw_'+i,u.id?'كلمة سر جديدة':'كلمة السر','','password')}${btn('usave',i,'حفظ','go')}${u.id?' '+btn('upass',i,'تغيير كلمة السر'):''}</details>`};
const who=r=>[r.by_name&&'سجلها '+r.by_name,r.cancelled&&r.cancelled_by&&'ألغاها/عدلها '+r.cancelled_by].filter(Boolean).join(' · ');
const secStock=()=>{const a=live('sup').filter(r=>r.party!='المحافظة');return it.map(i=>{const x=a.filter(r=>r.item==i[0]);return x.length?row(i[0],f(sum(x,'total')),f(sum(x,'base_qty'))+' '+i[1]):''}).join('')+row('الإجمالي',f(sum(a,'total')))};
const V={
w(){const a=live('sup').filter(r=>r.party!=(wp=='المحافظة'?'القطاع':'المحافظة'));
return btn('tab','h','→ الرئيسية')+`<div class="big">${['المحافظة','القطاع'].map(p=>btn('wp',p,p,wp==p?'go':'')).join('')}</div>`+it.map(i=>{const x=a.filter(r=>r.item==i[0]).sort((a,b)=>a.date.localeCompare(b.date));if(!x.length)return '';const g={};
x.forEach(r=>{const k=Math.round(r.total/r.base_qty*100)/100,o=g[k]=g[k]||{k,q:0,t:0,from:r.date};o.q+=+r.base_qty;o.t+=+r.total;o.to=r.date});
const l=Object.values(g).sort((a,b)=>b.to.localeCompare(a.to));
return `<details><summary class="row">${esc(i[0])}<span>${f(sum(x,'base_qty'))} ${esc(i[1])}<br><small>آخر سعر ${f(l[0].k)}</small></span></summary>${l.map(o=>row('سعر '+f(o.k),f(o.q)+' '+i[1],`القيمة ${f(o.t)} · ${o.from==o.to?o.from:'من '+o.from+' إلى '+o.to}`)).join('')}</details>`}).join('')},
p(){return btn('tab','h','→ الرئيسية')+(has('price')?' '+btn('tab','pe','✏️ تعديل الأسعار','go'):'')+box('آخر الأسعار',it.map(i=>{const p=price(i[0],today());return row(i[0],p?f(p[2])+' / '+i[1]:'—',p&&i[2]&&i[3]>1?f(p[2]/i[3])+' / '+i[2]:'')}).join(''))},
pe(){if(!has('price'))return V.p();return btn('tab','p','→ الأسعار')+box('إضافة أو تصحيح سعر',entryItem()+inp('prd','يسري من',today(),'date')+inp('prv','سعر الوحدة الأساسية','','number')+btn('price','','حفظ السعر','go')+'<small>لتصحيح سعر: اختر نفس الصنف ونفس التاريخ واكتب السعر الصح.</small>')
+box('سجل الأسعار',it.map(i=>`<details><summary class="row">${esc(i[0])}</summary>${pr.filter(p=>p[0]==i[0]).sort((a,b)=>b[1].localeCompare(a[1])).map(p=>row(p[1],f(p[2])+' '+btn('pdel',pr.indexOf(p),'مسح'))).join('')}</details>`).join(''))},
m(){const adm=me.role=='admin',g={};tx.filter(r=>r.kind=='sup').forEach(r=>(g[r.inv]=g[r.inv]||[]).push(r));
const sups=Object.entries(g).sort((a,b)=>b[0]-a[0]).map(([n,x])=>`<details><summary class="row">توريد ${n} · ${x[0].date}${x[0].cancelled?' (ملغاة)':''}<span>${f(sum(x,'total'))}</span></summary>${x.map(r=>row(r.item,f(r.total),f(r.base_qty))).join('')}<small>${esc(x[0].party)} ${esc(who(x[0]))}</small>${!x[0].cancelled&&has('edit')?btn('einv','sup,'+n,'تعديل')+' '+btn('cancel','sup,'+n,'إلغاء'):''}</details>`).join('');
return box('فواتير التوريد',sups)
+(adm?box('شركة جديدة',inp('nc','اسم الشركة')+btn('addco','','إضافة'))+box('صنف جديد',inp('ni','اسم الصنف')+inp('nu','الوحدة الأساسية (طن، كرتونة…)')+inp('ns','الوحدة الفرعية (اختياري)')+inp('nf','عدد الفرعي في الأساسية',1,'number')+btn('addit','','إضافة')):'')
+(adm?box('المستخدمين',users.map(userForm).join('')+userForm({})):'')
+box('كلمة السر بتاعتي',inp('np','كلمة سر جديدة','','password')+btn('mypass','','تغيير'))},
h(){const a=co.map(acc),paid=sum(live('pay'),'total'),
gov=sum(live('sup').filter(r=>r.party!='القطاع'),'total'),sec=sum(live('sup').filter(r=>r.party!='المحافظة'),'total'),cash=sum(live('pay').filter(r=>r.method=='نقدي'),'total');
return (true?`<div class="big">${btn('go','dis','🚚<br>توزيع','go')}${btn('go','sup','📦<br>توريد','go')}${btn('go','pay','💵<br>سداد','go')}</div>`:'')
+trio('المحافظة',gov,paid)+trio('الشركات',sum(a,'d'),sum(a,'p'))+trio('القطاع',sec,paid-cash)
+box('الشركات',a.sort((x,y)=>y.r-x.r).map(x=>`<div data-a="co" data-v="${esc(x.n)}">${row(x.n,n0(x.r)+' ‹')}</div>`).join(''))
+`<div class="big">${btn('tab','w','📦 الوارد بالأسعار')}${btn('tab','p','💲 الأسعار')}</div>`+`<details><summary class="row">احتياطي المحافظة</summary>${it.map(i=>[i,stock(i[0])]).filter(x=>x[1]).map(([i,q])=>row(i[0],f(q),i[1])).join('')}</details>`
+`<small>نسخة 15${me.active===undefined?' · ⚠️ لم يتم تشغيل 4_upgrade.sql':''}</small>`+box('ملف Excel',btn('xl','','📊 سحب Excel','go')+`<p>${esc(msg)}</p>`)+btn('tab','m','⚙️ المزيد')+' '+(alone()?'':btn('install','','📲 تثبيت التطبيق','go')+' ')+btn('out','',`خروج (${esc(me.name)})`)},
c(){if(!sel)return '<h3>الشركات</h3>'+co.map(acc).map(x=>trio(x.n,x.d,x.p,`data-a="co" data-v="${esc(x.n)}"`)).join('');
const a=acc(co.find(c=>c[0]==sel)),g=groups(sel),back=(v,t)=>btn('cv',v,'→ '+t);
if(inv&&g[inv]){const x=g[inv];return back('inv','الفواتير')+box(`فاتورة ${inv} · ${x[0].date}${x[0].cancelled?' (ملغاة)':''}`,x.map(r=>row(r.item,f(r.total),`${r.qty!=null?f(r.qty)+' '+r.unit:f(r.base_qty)}${r.price?' × '+f(r.price):''}`)).join('')+row('الإجمالي',f(sum(x,'total')),who(x[0]))+(!x[0].cancelled&&has('edit')?btn('einv','dis,'+inv,'تعديل')+' '+btn('cancel','dis,'+inv,'إلغاء الفاتورة'):''))}
if(cv=='inv')return back('',sel)+box('الفواتير',Object.entries(g).sort((a,b)=>b[0]-a[0]).map(([n,x])=>`<button class="rowbtn" data-a="open" data-v="${n}">${row('فاتورة '+n+(x[0].cancelled?' (ملغاة)':''),f(sum(x,'total'))+' ‹',x[0].date)}</button>`).join('')||'<p>لا توجد فواتير</p>');
if(cv=='pay')return back('',sel)+box('السداد',payRows(sel));
return btn('tab','c','→ الشركات')+trio(sel,a.d,a.p)+`<div class="big">${btn('cv','inv','🧾<br>الفواتير')}${btn('cv','pay','💵<br>السداد')}${btn('tab','o','📝<br>الطلبية')}</div>`+(true?`<div class="big">${btn('go','dis','🚚<br>توزيع','go')}${btn('go','pay','💵<br>سداد جديد','go')}</div>`:'')},
o(){const open=ords.filter(o=>o.status=='open'),m={};od.d=od.d||today();open.filter(o=>od.all?o.date<=od.d:o.date==od.d).forEach(o=>o.lines.forEach(l=>m[l.item+'|'+l.unit]=(m[l.item+'|'+l.unit]||0)+l.qty));
const c=sel||co[0][0],o=open.find(o=>o.company==c);
return box('طلبية شركة',lab('الشركة',`<select id="cs">${opt(co.map(c=>c[0]),c)}</select>`)+(o?list(o.lines,'odel')+`<small>بتاريخ ${o.date}</small>`:'<p>لا توجد طلبية مفتوحة</p>')+(can()?entryFields()+btn('oline','','＋ أضف صنف')+(olines.length?'<p><b>أصناف لم تُحفظ بعد</b></p>'+list(olines,'odrop')+btn('oadd','','حفظ الطلبية','go'):'')+(o?'<p>'+btn('ost','done','تم التوزيع')+' '+btn('ost','cancelled','ملغية')+'</p>':''):''))
+box('طلبية مجمعة',lab('التاريخ',`<input type="date" id="od" value="${od.d}">`)+lab('العرض',`<select id="om"><option value="1" ${od.all?'selected':''}>كل المفتوح لحد التاريخ</option><option value="0" ${od.all?'':'selected'}>اليوم ده بس</option></select>`)+(Object.entries(m).map(([k,q])=>row(k.split('|')[0],f(q),k.split('|')[1])).join('')||'<p>لا توجد طلبيات مفتوحة</p>'))},
a(){const back=btn('tab','h','→ الرئيسية'),cos=lab('الشركة',`<select id="pa">${opt(co.map(c=>c[0]),head.pa||sel)}</select>`),date=lab('التاريخ',`<input type="date" id="dt" value="${head.dt||today()}">`);
if(mode=='pay')return back+box(ed?'تعديل سداد':'سداد جديد',date+cos+inp('am','المبلغ',head.am||'','number')+lab('النوع',`<select id="mt">${opt(['تحويل بنكي','نقدي','خصم بونات','خصم مهرجان','أخرى'],head.mt)}</select>`)+inp('rc','رقم الإيصال',head.rc||'')+inp('py','اسم المسدد',head.py||'')+btn('pay','','حفظ السداد','go'));
return back+box(mode=='dis'?'فاتورة توزيع':'فاتورة توريد',date+(mode=='dis'?cos:lab('جهة التوريد',`<select id="sr">${opt(['الاثنين','المحافظة','القطاع'],head.sr)}</select>`)))
+box('إضافة صنف',entryFields()+lab('سعر يدوي للوحدة (اختياري)','<input type="number" inputmode="decimal" id="mp">')+btn('line','','＋ أضف صنف'))
+(lines.length?box(`أصناف الفاتورة (${lines.length})`,list(lines,'drop')+row('الإجمالي',f(sum(lines,'total')))+btn('inv','','حفظ الفاتورة','go')):'')}};
const price=(n,d)=>pr.filter(p=>p[0]==n&&p[1]<=d).sort((a,b)=>a[1].localeCompare(b[1])).pop();
const entryItem=()=>pick('pit','الصنف',it.map(i=>i[0]));
const units=i=>[i[1],i[2]].filter(Boolean);
function entryFields(){return lab('الصنف',`<select id="it">${opt(it.map(i=>i[0]))}</select>`)+lab('الوحدة',`<select id="un">${opt(units(it[0]))}</select>`)+lab('الكمية','<input type="number" id="q">')}
function draw(){$('n').innerHTML=Object.entries({h:'الرئيسية',c:'الشركات',o:'الطلبيات'}).map(([k,t])=>`<button data-a="tab" data-v="${k}" class="${tab==k?'on':''}">${t}</button>`).join('');$('m').innerHTML=V[tab]()}
const saveRef=async(key,data)=>{const r=await db.from('ref').update({data}).eq('key',key).select();ok(r);if(!r.data.length)throw Error('ليس لك صلاحية');alert({pr:'تم حفظ السعر',co:'تم إضافة الشركة',it:'تم إضافة الصنف'}[key]);await load()};
const call=async body=>{const r=await db.functions.invoke('users',{body});ok(r);if(r.data.error)throw Error(r.data.error);alert(body.action=='password'?'تم تغيير كلمة سر المستخدم':'تم حفظ المستخدم');await A.tab('m')};
const saveHead=()=>['dt','pa','sr'].forEach(k=>{if($(k))head[k]=v(k)});
const ok=r=>{if(r.error)throw r.error};
const A={
async login(){const{error}=await db.auth.signInWithPassword({email:v('u').trim().toLowerCase()+'@app.local',password:v('pw')});error?login('اسم المستخدم أو كلمة السر غير صحيحة'):load()},
async out(){await db.auth.signOut();location.reload()},
async tab(k){ed=null;if(k=='m'&&me.role=='admin'){const r=await db.from('profiles').select();ok(r);users=r.data}if(k!='o')sel='';tab=k;cv=inv='';lines=[];olines=[];head={};draw();scrollTo(0,0)},
co(n){sel=n;tab='c';cv=inv='';draw();scrollTo(0,0)},
cv(k){cv=k;inv='';draw()},open(n){inv=n;draw();scrollTo(0,0)},
go(k){ed=null;if(tab!='c')sel='';mode=k;tab='a';lines=[];head={};draw();scrollTo(0,0)},
epay(id){const r=tx.find(r=>r.id==id);ed={id:r.id};mode='pay';tab='a';head={dt:r.date,pa:r.party,am:r.total,mt:r.method,rc:r.receipt,py:r.payer};draw();scrollTo(0,0)},
einv(x){const[k,n]=x.split(','),a=tx.filter(r=>r.kind==k&&r.inv==n&&!r.cancelled);ed={k,inv:+n};mode=k;tab='a';head={dt:a[0].date,[k=='dis'?'pa':'sr']:a[0].party};
lines=a.map(r=>{const q=+(r.qty??r.base_qty);return{item:r.item,qty:q,unit:r.unit||it.find(i=>i[0]==r.item)[1],price:r.total/q,base_qty:+r.base_qty,total:+r.total}});draw();scrollTo(0,0)},
wp(k){wp=k;draw()},
async pdel(i){const p=pr[i];if(confirm(`مسح سعر ${p[0]} بتاريخ ${p[1]}؟`))await saveRef('pr',pr.filter((x,n)=>n!=i))},
async price(){const n=v('pit'),d=v('prd'),p=+v('prv');if(!(p>0))return alert('أدخل السعر');if(!confirm(`سعر ${n} = ${f(p)} من ${d}؟`))return;await saveRef('pr',[...pr.filter(x=>!(x[0]==n&&x[1]==d)),[n,d,p]])},
async addco(){const n=v('nc').trim();if(!n||co.some(c=>c[0]==n))return alert('اسم فارغ أو مكرر');if(co.length>=30)return alert('ملف Excel يتسع 30 شركة');await saveRef('co',[...co,[n,0]])},
async addit(){const n=v('ni').trim(),u=v('nu').trim();if(!n||!u||it.some(i=>i[0]==n))return alert('بيانات ناقصة أو صنف مكرر');await saveRef('it',[...it,[n,u,v('ns').trim(),+v('nf')||1,0]])},
async usave(i){const neu=i=='new',b={action:neu?'create':'update',id:i,name:v('nm_'+i).trim(),role:v('rl_'+i)=='مدير'?'admin':'viewer',perms:Object.keys(PERMS).filter(k=>$(`p_${k}_${i}`).checked),active:neu||$('ac_'+i).checked};
if(neu){b.username=v('un_new').trim().toLowerCase();b.password=v('pw_new');if(!/^[a-z0-9._-]+$/.test(b.username)||b.password.length<6)return alert('اسم دخول إنجليزي وكلمة سر 6 حروف على الأقل')}
if(!b.name)return alert('اكتب الاسم');await call(b)},
async upass(i){const p=v('pw_'+i);if(p.length<6)return alert('6 حروف على الأقل');await call({action:'password',id:i,password:p})},
async mypass(){const p=v('np');if(p.length<6)return alert('6 حروف على الأقل');ok(await db.auth.updateUser({password:p}));alert('تم تغيير كلمة السر');draw()},
async xl(){const r=await db.storage.from('files').download('template.xlsx');if(r.error)throw Error('ملف القالب template.xlsx غير موجود في Supabase');await excel(r.data)},
async install(){if(ip){ip.prompt();ip=null}else alert(/iphone|ipad/i.test(navigator.userAgent)?'من Safari: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»':'من Chrome: القائمة ⋮ ثم «إضافة إلى الشاشة الرئيسية»')},
line(){const i=it.find(i=>i[0]==v('it')),q=+v('q'),u=v('un'),bq=u==i[2]?q/i[3]:q,m=+v('mp')||null,p=price(i[0],v('dt'));
if(!(q>0))return alert('أدخل الكمية');if(!m&&!p)return alert('لا يوجد سعر، اكتب سعرًا يدويًا');
if(mode=='dis'&&stock(i[0])-sum(lines.filter(l=>l.item==i[0]),'base_qty')<bq&&!confirm('رصيد المحافظة سيصبح سالبًا، تكمل؟'))return;
saveHead();lines.push({item:i[0],qty:q,unit:u,price:m,base_qty:bq,total:m?q*m:bq*p[2]});draw()},
drop(i){saveHead();lines.splice(i,1);draw()},
async inv(){if(!lines.length)return alert('أضف صنفًا');saveHead();const party=mode=='dis'?head.pa:head.sr,rows=lines.map(l=>({...l,date:head.dt,party}));
if(!confirm(`حفظ فاتورة ${party} بإجمالي ${f(sum(lines,'total'))}؟`))return;
const r=ed?await db.rpc('edit_invoice',{k:mode,old:ed.inv,rows}):await db.rpc('add_invoice',{k:mode,rows});ok(r);ed=null;lines=[];head={};tab='h';alert(`تم حفظ فاتورة ${mode=='dis'?'التوزيع':'التوريد'} رقم ${r.data}`);await load()},
async pay(){const a=+v('am'),who=v('pa'),rc=v('rc').trim();if(!(a>0))return alert('أدخل المبلغ');if(rc&&rc!='لايوجد'&&live('pay').some(r=>r.receipt==rc&&r.id!=ed?.id)&&!confirm('رقم الإيصال مكرر، تكمل؟'))return;
if(!confirm(`سداد ${f(a)} من ${who}؟`))return;
const p={date:v('dt'),party:who,total:a,method:v('mt'),receipt:rc,payer:v('py')};ok(ed?await db.rpc('edit_payment',{old:ed.id,r:p}):await db.from('tx').insert({kind:'pay',...p}));ed=null;tab='h';alert('تم تسجيل السداد');await load()},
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
function sheet(d,ss,key){const ns=d.documentElement.namespaceURI;
const cells=n=>[...rows[n].children],cell=(n,col)=>cells(n).find(c=>c.getAttribute('r')==col+n),val=(n,col)=>{const c=cell(n,col),x=c?.getElementsByTagName('v')[0]?.textContent;return c?.getAttribute('t')=='s'?ss[+x]:c?.getAttribute('t')=='inlineStr'?c.textContent:x??''};
const rows={};let last=3;for(const r of d.getElementsByTagName('row')){const n=+r.getAttribute('r');rows[n]=r;const c=[...r.children].find(c=>c.getAttribute('r')==key+n);if(n>3&&c&&c.children.length)last=n}
const set=(n,col,v)=>{if(v===null||v===undefined||v==='')return;const r=rows[n];if(!r)throw Error('الشيت امتلأ');let c=cell(n,col);
if(!c){c=d.createElementNS(ns,'c');c.setAttribute('r',col+n);r.insertBefore(c,cells(n).find(x=>{const l=x.getAttribute('r').replace(/\d/g,'');return l.length>col.length||l.length==col.length&&l>col})||null)}
c.textContent='';if(typeof v=='number'){c.removeAttribute('t');const e=d.createElementNS(ns,'v');e.textContent=v;c.appendChild(e)}else{c.setAttribute('t','inlineStr');const is=d.createElementNS(ns,'is'),t=d.createElementNS(ns,'t');t.textContent=v;is.appendChild(t);c.appendChild(is)}};
return{rows,cells,val,set,last}}
async function excel(file){const z=await JSZip.loadAsync(file),P=s=>new DOMParser().parseFromString(s,'application/xml'),read=async p=>P(await z.file(p).async('string')),save=(p,d)=>z.file(p,new XMLSerializer().serializeToString(d));
const ss=[...(await read('xl/sharedStrings.xml')).getElementsByTagName('si')].map(e=>[...e.getElementsByTagName('t')].map(t=>t.textContent).join('')),wb=await read('xl/workbook.xml'),rels=[...(await read('xl/_rels/workbook.xml.rels')).getElementsByTagName('Relationship')];
for(const[kind,name,key]of[['sup','الوارد','E'],['dis','التوزيع','E'],['pay','السداد','B']]){
const s=[...wb.getElementsByTagName('sheet')].find(s=>s.getAttribute('name')==name),target=rels.find(r=>r.getAttribute('Id')==s.getAttribute('r:id')).getAttribute('Target').replace(/^\/?(xl\/)?/,'xl/'),d=await read(target);
const H=sheet(d,ss,key),{rows,cells,val,set}=H;let last=H.last;
const day=x=>Date.parse(x.date)/864e5+25569,mine=tx.filter(r=>r.kind==kind),off=kind=='sup'?'Q':'R',used=new Set();
// الحركات القديمة موجودة في القالب: نطبق عليها الإلغاء فقط
for(const x of mine.filter(r=>r.seeded&&r.cancelled)){for(let n=4;n<=last;n++){if(!rows[n]||used.has(n))continue;
if(kind=='pay'){if(+val(n,'A')==day(x)&&val(n,'B')==x.party&&+val(n,'C')==+x.total&&val(n,'E')==(x.receipt||'')){used.add(n);cells(n).forEach(c=>{if('ABCDEFG'.includes(c.getAttribute('r').replace(/\d/g,''))){c.textContent='';c.removeAttribute('t')}});break}}
else if(+val(n,'B')==x.inv){used.add(x.inv);set(n,off,'ملغاة');break}}}
let prev;const add=mine.filter(r=>!r.seeded&&!(kind=='pay'&&r.cancelled)).sort((a,b)=>(a.inv||0)-(b.inv||0)||a.id-b.id);
for(const x of add){const n=++last,first=x.inv!==prev;prev=x.inv;
if(kind=='pay')[day(x),x.party,+x.total,x.method,x.receipt,x.payer].forEach((v,i)=>set(n,'ABCDEF'[i],v));
else{if(first){set(n,'A','✓');if(x.cancelled)set(n,off,'ملغاة')}if(first||kind=='sup'){set(n,'C',day(x));set(n,'D',x.party)}set(n,'E',x.item);set(n,'F',+x.qty);set(n,'G',x.unit);set(n,'H',+x.total/+x.qty)}}
save(target,d)}
for(const[name,items,keys,cols]of[['الشركات',co,['B'],r=>({B:r[0]})],['الأصناف',it,['B'],r=>({B:r[0],C:r[1],D:r[2],E:+r[3]})],['الأسعار',pr,['A','B'],r=>({A:r[0],B:Date.parse(r[1])/864e5+25569,D:+r[2]})]]){
const s=[...wb.getElementsByTagName('sheet')].find(s=>s.getAttribute('name')==name),target=rels.find(r=>r.getAttribute('Id')==s.getAttribute('r:id')).getAttribute('Target').replace(/^\/?(xl\/)?/,'xl/'),d=await read(target),H=sheet(d,ss,keys[0]);
for(const x of items){const w=cols(x);let n=4;while(n<=H.last&&!keys.every(k=>H.val(n,k)==String(w[k])))n++;
if(n>H.last){n=++H.last;for(const k in w)H.set(n,k,w[k]);if(name!='الأسعار')H.set(n,'A',n-3)}else if(name=='الأسعار'&&+H.val(n,'D')!=w.D)H.set(n,'D',w.D)}
save(target,d)}
let c=wb.getElementsByTagName('calcPr')[0];if(c){c.setAttribute('fullCalcOnLoad','1');save('xl/workbook.xml',wb)}
const a=document.createElement('a');a.href=URL.createObjectURL(await z.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download='المديونية-'+today()+'.xlsx';a.click();msg='تم تنزيل الملف';draw()}
let ms='',debt=null;
let showGov=false;
const kc=(t,d,p,c,a='')=>{const g=a?'button':'section';return `<${g} class="kc ${c}" ${a}><b>${t}</b>${[['الإجمالي',d],['السداد',p],['المتبقي',d-p]].map(([l,x])=>`<div class="ln"><span>${l}</span><span>${n0(x)}</span></div>`).join('')}</${g}>`},kpi=(icon,t,d,p,c)=>kc(icon+' '+t,d,p,c),tile=(a,v,i,t)=>btn(a,v,`<span>${i}</span>${t}`,'tile');
const ST={open:'مفتوحة',approved:'معتمدة',done:'تم التوزيع',cancelled:'ملغية'},TYPES={admin:'مدير',company:'شركة',viewer:'مستخدم',entry:'مستخدم'};
V.h=()=>{const a=co.map(acc),paid=sum(live('pay'),'total'),S=f=>sum(live('sup').filter(f),'total'),cash=sum(live('pay').filter(r=>r.method=='نقدي'),'total'),nw=ords.filter(o=>o.status=='open').length;
return `<div class="g3">${tile('go','dis','🚚','توزيع')}${tile('go','sup','📦','توريد')}${tile('go','pay','💵','سداد')}</div>`
+(can()&&nw?btn('tab','o',`🔔 طلبيات جديدة: ${nw}`,'go'):'')
+(()=>{const cd=sum(a,'d'),cp=sum(a,'p'),gd=S(r=>r.party!='القطاع'),diff=Math.abs(gd-cd)>1||Math.abs(paid-cp)>1;
return kpi('🏢','مديونية الشركات',cd,cp,'c1')+kpi('🏭','مديونية القطاع',S(r=>r.party!='المحافظة'),paid-cash,'c2')
+(diff||showGov?(diff?'<small>⚠️ المحافظة مختلفة عن الشركات</small>':'')+kpi('🏛️','مديونية المحافظة',gd,paid,'c3'):'')+(diff?'':btn('gov','',showGov?'إخفاء المحافظة':'🏛️ إظهار المحافظة'))})()
+'<h3>الشركات</h3>'+a.sort((x,y)=>y.r-x.r).map(x=>kc('🏢 '+esc(x.n),x.d,x.p,'c4',`data-a="co" data-v="${esc(x.n)}"`)).join('')};
A.gov=()=>{showGov=!showGov;draw()};
// نفس الكارت في صفحة الشركات
trio=(t,d,p,a='')=>kc('🏢 '+esc(t),d,p,'c4',a);
V.x=()=>`<div class="g2">${tile('tab','o','📝','الطلبيات')}${tile('tab','w','📦','الوارد بالأسعار')}${tile('tab','p','💲','الأسعار')}${tile('more','sups','🧾','فواتير التوريد')}${tile('more','stock','🏬','الاحتياطي')}${tile('xl','','📊','سحب Excel')}${me.role=='admin'?tile('more','users','👥','المستخدمين')+tile('more','add','➕','شركة أو صنف'):''}${tile('more','pw','🔑','كلمة السر')}${alone()?'':tile('install','','📲','تثبيت التطبيق')}${tile('out','','🚪','خروج')}</div><p>${esc(msg)}</p><small>نسخة 15</small>`;
const M=V.m,KEY={sups:['فواتير التوريد'],users:['المستخدمين'],add:['شركة جديدة','صنف جديد'],pw:['كلمة السر بتاعتي']};
V.m=()=>btn('tab','x','→ المزيد')+(ms=='stock'?box('احتياطي المحافظة',it.map(i=>[i,stock(i[0])]).filter(x=>x[1]).map(([i,q])=>row(i[0],f(q),i[1])).join('')||'<p>لا يوجد</p>'):M().split(/(?=<section)/).filter(p=>KEY[ms].some(k=>p.includes(k+'<'))).join(''));
userForm=u=>{const i=u.id||'new';return `<details><summary class="row">${u.id?esc(u.name)+' · '+TYPES[u.role]+(u.active?'':' (موقوف)'):'＋ مستخدم جديد'}</summary>${u.id?'':inp('un_new','اسم الدخول (إنجليزي)')}${inp('nm_'+i,'الاسم',u.name||'')}${pick('rl_'+i,'النوع',['مستخدم','مدير','شركة'],u.id?TYPES[u.role]:'مستخدم')}<b>صلاحيات المستخدم</b> <small>(من غير علامات = متفرج)</small>${Object.entries(PERMS).map(([k,t])=>`<div><input type="checkbox" id="p_${k}_${i}" ${u.perms?.includes(k)?'checked':''}> ${t}</div>`).join('')}<b>لو النوع شركة</b>${pick('cm_'+i,'الشركة',co.map(c=>c[0]),u.company)}<div><input type="checkbox" id="sd_${i}" ${u.show_debt?'checked':''}> تشوف مديونيتها</div>${u.id?`<div><input type="checkbox" id="ac_${i}" ${u.active?'checked':''}> الحساب شغال</div>`:''}${inp('pw_'+i,u.id?'كلمة سر جديدة':'كلمة السر','','password')}${btn('usave',i,'حفظ','go')}${u.id?' '+btn('upass',i,'تغيير كلمة السر'):''}</details>`};
A.usave=async i=>{const neu=i=='new',role={'مدير':'admin','شركة':'company'}[v('rl_'+i)]||'viewer',c=role=='company',b={action:neu?'create':'update',id:i,name:v('nm_'+i).trim(),role,perms:role=='viewer'?Object.keys(PERMS).filter(k=>$(`p_${k}_${i}`).checked):[],company:c?v('cm_'+i):null,show_debt:c&&$('sd_'+i).checked,active:neu||$('ac_'+i).checked};
if(neu){b.username=v('un_new').trim().toLowerCase();b.password=v('pw_new');if(!/^[a-z0-9._-]+$/.test(b.username)||b.password.length<6)return alert('اسم دخول إنجليزي وكلمة سر 6 حروف على الأقل')}
if(!b.name)return alert('اكتب الاسم');await call(b)};
A.more=async k=>{ms=k;await A.tab('m')};
const lines_=o=>o.lines.map(l=>row(l.item,f(l.qty)+' '+l.unit)).join('');
V.o=()=>{const comp=me.role=='company',c=sel||co[0][0],o=ords.find(o=>o.status=='open'&&o.company==c),old=ords.filter(o=>o.company==c&&o.status!='open').sort((a,b)=>b.id-a.id).slice(0,10),m={};
ords.filter(o=>o.status=='open'||o.status=='approved').forEach(o=>o.lines.forEach(l=>m[l.item+'|'+l.unit]=(m[l.item+'|'+l.unit]||0)+l.qty));
return (comp&&debt?kpi('💼','حسابك',debt.d,debt.p,'c1'):'')+box('طلبية '+(comp?esc(c):''),`<div ${comp?'hidden':''}>${pick('cs','الشركة',co.map(c=>c[0]),c)}</div>`+(o?list(o.lines,can()?'odel':'none')+`<small>بتاريخ ${o.date} · مفتوحة</small>`:'<p>لا توجد طلبية مفتوحة</p>')
+(can()?entryFields()+btn('oline','','＋ أضف صنف')+(olines.length?'<p><b>أصناف لم تُرسل بعد</b></p>'+list(olines,'odrop')+btn('oadd','','إرسال الطلبية','go'):'')+(o?'<p>'+(comp?'':btn('ost','approved','✅ اعتمدت','go')+' ')+btn('ost','cancelled','إلغاء الطلبية')+'</p>':''):''))
+box('الطلبيات السابقة',old.map(o=>`<details><summary class="row">${o.date}<span>${ST[o.status]}</span></summary>${lines_(o)}${can()?btn('again',o.id,'كرر الطلبية'):''}${!comp&&can()&&o.status=='approved'?' '+btn('odone',o.id,'تم التوزيع'):''}</details>`).join('')||'<p>لا يوجد</p>')
+(comp?'':box('طلبية مجمعة (المفتوح والمعتمد)',Object.entries(m).map(([k,q])=>row(k.split('|')[0],f(q),k.split('|')[1])).join('')||'<p>لا يوجد</p>'))};
A.again=id=>{const o=ords.find(o=>o.id==id);sel=o.company;olines=o.lines.map(l=>({...l}));draw();scrollTo(0,0)};
A.odone=async id=>{ok(await db.from('orders').update({status:'done'}).eq('id',id));await load()};
draw=()=>{const comp=me.role=='company',type=me.role=='viewer'&&!me.perms?.length?'متفرج':TYPES[me.role];
$('n').innerHTML=comp?'':[['h','🏠','الرئيسية'],['c','🏢','الشركات'],['o','📝','الطلبيات'],['x','☰','المزيد']].map(([k,i,t])=>`<button data-a="tab" data-v="${k}" class="${tab==k?'on':''}">${i}<br>${t}</button>`).join('');
$('m').innerHTML=`<div class="hd">👤 <b>${esc(me.name)}</b><span>${type}</span>${comp?btn('out','','خروج'):''}</div>`+V[tab]();
document.querySelectorAll('[data-a=go]').forEach(b=>{if(!has(b.dataset.v))b.remove()})};
// زر الرجوع: كل شاشة تُسجل في تاريخ المتصفح
const draw0=draw;
draw=()=>{draw0();const st=[tab,tab=='c'?sel:'',cv,inv,tab=='m'?ms:'',tab=='a'?mode:''],k=st.join('|');if(history.state?.k!=k)history[history.state?'pushState':'replaceState']({k,st},'')};
addEventListener('popstate',e=>{if(!e.state||!me)return;[tab,sel,cv,inv]=e.state.st;if(tab=='m')ms=e.state.st[4];if(tab=='a')mode=e.state.st[5];ed=null;lines=[];olines=[];head={};draw();scrollTo(0,0)});
// خروج مضمون حتى لو الجلسة انتهت على السيرفر
A.out=async()=>{try{await db.auth.signOut({scope:'local'})}catch(e){}Object.keys(localStorage).filter(k=>k.startsWith('sb-')).forEach(k=>localStorage.removeItem(k));location.reload()};
// رسائل أعلى الشاشة بدل النوافذ البيضاء
let tm,yes=false;
window.alert=t=>{let b=document.getElementById('toast');if(!b){b=document.createElement('div');b.id='toast';document.body.appendChild(b)}b.textContent=(t.startsWith('تم')?'✅ ':'⚠️ ')+t;b.className=t.startsWith('تم')?'ok':'bad';b.hidden=false;clearTimeout(tm);tm=setTimeout(()=>b.hidden=true,t.startsWith('تم')?3000:6000)};
const ask=window.confirm.bind(window);
window.confirm=t=>/^(حفظ فاتورة|سداد |سعر )/.test(t)?true:(yes=ask(t));
const say=(name,msg,need)=>{const f=A[name];A[name]=async(...a)=>{yes=false;const n=olines.length;await f(...a);if(need?need(n):true)alert(typeof msg=='function'?msg(...a):msg)}};
say('oadd','تم إرسال الطلبية',n=>n&&!olines.length);
say('ost',k=>k=='approved'?'تم اعتماد الطلبية':k=='cancelled'?'تم إلغاء الطلبية':'تم تحديث الطلبية',()=>yes);
say('odone','تم تسليم الطلبية');
say('cancel','تم الإلغاء',()=>yes);
// تحديث البيانات: لحظيًا من السيرفر، وعند الرجوع للتطبيق، وبالزر
const editing=()=>['a','m','pe'].includes(tab)||lines.length||olines.length||['INPUT','SELECT'].includes(document.activeElement?.tagName);
let lt,live_;
const fresh=()=>{clearTimeout(lt);lt=setTimeout(()=>{if(!me)return;if(editing())return fresh();const y=scrollY;load().then(()=>scrollTo(0,y))},1500)};
A.refresh=async()=>{await load();alert('تم تحديث البيانات')};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&me)fresh()});
const draw1=draw;
draw=()=>{draw1();if(!live_&&db.channel)live_=db.channel('live').on('postgres_changes',{event:'*',schema:'public'},fresh).subscribe();const h=document.querySelector('.hd');if(h)h.insertAdjacentHTML('beforeend','<button class="rf" data-a="refresh">🔄 تحديث</button>')};
// الرئيسية بالشكل الجديد
const COL=['#f97316','#0ea5e9','#8b5cf6','#ec4899','#14b8a6','#eab308','#ef4444','#22c55e'];
const uc=(mark,t,d,p,o={})=>{const pc=d?Math.min(100,Math.max(0,Math.round(p/d*100))):0,g=o.a?'button':'section';return `<${g} class="uc ${o.hero?'hero2':''}" ${o.a||''}><div class="uh"><i style="background:${o.color||'#eef0ff'}">${mark}</i><b>${t}</b><em>اتسدد ${pc}%</em></div><div class="u3">${[['الإجمالي',d],['السداد',p],['المتبقي',d-p]].map(([l,x])=>`<div><small>${l}</small><span>${n0(x)}</span></div>`).join('')}</div><div class="ub"><u style="width:${pc}%"></u></div></${g}>`};
V.h=()=>{const a=co.map((c,i)=>({...acc(c),col:COL[i%8]})),paid=sum(live('pay'),'total'),S=f=>sum(live('sup').filter(f),'total'),cash=sum(live('pay').filter(r=>r.method=='نقدي'),'total'),cd=sum(a,'d'),cp=sum(a,'p'),gd=S(r=>r.party!='القطاع'),diff=Math.abs(gd-cd)>1||Math.abs(paid-cp)>1,nw=ords.filter(o=>o.status=='open').length;
return uc('🏢','مديونية الشركات',cd,cp,{hero:1,color:'#ffffff22'})
+`<div class="g3">${tile('go','dis','🚚','توزيع')}${tile('go','sup','📦','توريد')}${tile('go','pay','💵','سداد')}</div>`+(can()&&nw?btn('tab','o',`🔔 طلبيات جديدة: ${nw}`,'go'):'')
+uc('🏭','مديونية القطاع',S(r=>r.party!='المحافظة'),paid-cash)+(diff||showGov?uc('🏛️','مديونية المحافظة',gd,paid):'')+(diff?'':btn('gov','',showGov?'إخفاء المحافظة':'🏛️ إظهار المحافظة'))
+`<h3>الشركات</h3><input id="find" class="find" placeholder="🔍 دوّر على شركة" oninput="document.querySelectorAll('[data-a=co]').forEach(e=>e.hidden=!e.dataset.v.includes(this.value.trim()))">`
+a.sort((x,y)=>y.r-x.r).map(x=>uc(esc(x.n.replace(/^ال/,"")[0]),esc(x.n),x.d,x.p,{a:`data-a="co" data-v="${esc(x.n)}"`,color:'#eef0ff'})).join('')};
// مطابقة التصميم المعتمد: أيقونات خطية ورأس ترحيبي
const ti=n=>`<i class="ti ti-${n}"></i>`,draw2=draw;
draw=()=>{draw2();if(me.role=='company')return;const h=document.querySelector('.hd');
h.innerHTML=`<i class="av">${esc(me.name.replace(/^ال/,'')[0])}</i><div class="who"><b>أهلاً يا ${esc(me.name)}</b><small>${me.role=='viewer'&&!me.perms?.length?'متفرج':TYPES[me.role]}</small></div><button class="rf" data-a="refresh">${ti('refresh')}</button>`;
$('n').innerHTML=[['tab','h','home','الرئيسية'],['tab','c','building-store','الشركات'],['go','sup','package','توريد'],['go','dis','truck-delivery','توزيع'],['tab','x','layout-grid','المزيد']].filter(x=>x[0]!='go'||has(x[1])).map(([a,v,i,t])=>`<button data-a="${a}" data-v="${v}" class="${a=='tab'?tab==v?'on':'':tab=='a'&&mode==v?'on':''}">${ti(i)}<br>${t}</button>`).join('');
const put=(sel,a)=>document.querySelectorAll(sel).forEach((e,k)=>e.innerHTML=ti(a[k]||a[0]));
put('.uh i',[...[...document.querySelectorAll('.uc')].map(c=>c.classList.contains('hero2')?'building-store':c.dataset.a?'building':c.textContent.includes('القطاع')?'building-factory-2':'building-bank')]);
document.querySelectorAll('[data-a=go].tile').forEach(b=>b.innerHTML=ti({dis:'truck-delivery',sup:'package',pay:'cash'}[b.dataset.v])+{dis:'توزيع',sup:'توريد',pay:'سداد'}[b.dataset.v])};
// الوضع الليلي: يتبع الموبايل لحد ما المستخدم يختار
const root=document.documentElement,saved=()=>{try{return localStorage.getItem('theme')}catch(e){return null}};
root.dataset.th=saved()||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
A.theme=()=>{const t=root.dataset.th=='dark'?'light':'dark';root.dataset.th=t;try{localStorage.setItem('theme',t)}catch(e){}draw()};
const draw3=draw;
draw=()=>{draw3();const h=document.querySelector('.hd');if(h)h.insertAdjacentHTML('beforeend',`<button class="rf th" data-a="theme" aria-label="الوضع الليلي">${root.dataset.th=='dark'?'☀️':'🌙'}</button>`)};
const load0=load;
load=async()=>{try{const{data:{session}}=await db.auth.getSession(),p=session&&(await db.from('profiles').select().eq('id',session.user.id).maybeSingle()).data;
if(!p||p.role!='company'||!p.active)return load0();me=p;const R=await db.from('ref').select();if(R.error)throw R.error;it=R.data.find(x=>x.key=='it')?.data||[];co=[[me.company,0]];pr=[];tx=[];sel=me.company;tab='o';ords=await all('orders');debt=(await db.rpc('my_debt')).data;draw()}catch(e){$('m').textContent='تعذر الاتصال: '+e.message}};
load();
