'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icons={
 plane:'M3 20l2-5-3-5 2-1 5 3 6-6c4-4 8-4 6 0l-7 8 2 6-2 1-4-5-5 4z',
 copy:'M9 9h12v12H9z M5 15H3V3h12v2',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 people:'M16 21v-2a6 5 0 0 0-6-5H8a6 5 0 0 0-6 5v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 3 0 7M18 15q5 1 4 6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6M12 7v.2',
 move:'M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4',undo:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 bed:'M2 20V5M22 20v-8q0-2-3-2H10v6M2 16h20M8 11a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 check:'M21 11v1a9 9 0 1 1-6-8M8 11l4 4 9-10',down:'M6 9l6 6 6-6',
 edit:'M14 5l5 5 M4 15L16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z',close:'M5 5l14 14M5 19L19 5',
 star:'M10 4l2.2 6L18 12l-5.8 2L10 20l-2-6-6-2 6-2z M19 2v6M16 5h6',
 calendar:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18', dot:'M5 12h14',grip:'M9 6v.1m0 5.9v.1m0 5.9v.1M15 6v.1m0 5.9v.1m0 5.9v.1'
};
const ic=k=>'<svg focusable="false" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='grip'?3.1:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
$$('[data-ico]').forEach(el=>el.innerHTML=ic(el.dataset.ico));
const yuan=v=>'¥'+v.toLocaleString('zh-CN',{maximumFractionDigits:2});
const modal=$('#modal'),modeSelect=$('#mode'),safeLoad=()=>{try{return JSON.parse(localStorage.getItem('cnx-2027-prices')||'{}')||{}}catch{return {}}};
let manual=safeLoad(),mode='ctrip',sel=orig.slice(),roomsView=false,planOpen=false,tot,ref,cheapest,flyLow,equalN,drag,timer;
const toast=msg=>{clearTimeout(timer);$('#toast').textContent=msg;$('#toast').classList.add('on');timer=setTimeout(()=>$('#toast').classList.remove('on'),3200)};
const openBox=(title,text)=>{$('#modalTitle').textContent=title;$('#modalBody').innerHTML=text;modal.showModal()};
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
const copy=async(s)=>{try{await navigator.clipboard.writeText(s);toast('已复制到剪贴板')}catch{if(!modal.open)openBox('复制内容','');let box=document.createElement('textarea');box.value=s;box.readOnly=true;$('#modalBody').append(box);box.select()}};
const tag=(n,txt)=>'<span class="tag '+n+'">'+txt+'</span>';
const link=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+'</a>';
const same=(x,y)=>x.join('')===y.join('');
const quote=x=>itinerary(x,mode,manual);
const diff=(a,b)=>a===b?'与原计划相同':(a<b?'省 ':'多花 ')+yuan(Math.abs(a-b));
const picked=(i,j)=>valueOf(allFlights[i][j],mode,manual).price;
function optimize(){
 ref=quote(orig);const all=combos.map(quote);
 cheapest=all.slice().sort((a,b)=>a.total-b.total||b.duration-a.duration)[0];
 flyLow=all.slice().sort((a,b)=>a.air-b.air||a.total-b.total)[0];
 equalN=all.filter(c=>c.nights.join()==='6,4,2').sort((a,b)=>a.total-b.total)[0];
}
const panel=$('#timeline');panel.innerHTML=F.map((f,i)=>
 '<div class="flightrow" data-i="'+i+'"><div class="route"><b>'+f.leg.split(' · ').join('<em>'+ic('plane')+'</em>')+'</b><span>'+f.pax+' · '+f.no+' · <span id="time'+i+'"></span></span></div>'+
 '<div class="track" role="group" aria-label="'+f.pax+f.route+'">'+[0,1,2].map(j=>{
   let d=day(i,j),c=cal(d);return '<button class="choice" data-day="'+j+'"><span class="grip">'+ic('grip')+'</span><span class="date">'+date(d,true)+' <small>'+(d===10?'初一':'周'+c.week)+'</small></span><strong></strong></button>'}).join('')+'</div></div>').join('');
const rows=$$('.flightrow');
function draw(){
 tot=quote(sel);
 $('#spanDates').innerHTML=ic('calendar')+date(day(0,sel[0]))+' 至 '+date(day(4,sel[4]));
 rows.forEach((r,i)=>{
   const f=tot.items[i];$('#time'+i).textContent=f.times[0]+'–'+f.times[1];
   const amounts=[0,1,2].map(j=>picked(i,j));
   [...r.querySelectorAll('button')].forEach((b,j)=>{
     b.classList.toggle('active',sel[i]===j);
     b.classList.toggle('low',Math.min(...amounts)===amounts[j]);
     b.setAttribute('aria-pressed',sel[i]===j);
     b.setAttribute('aria-label',f.f.pax+f.f.route+' '+date(day(i,j))+' '+yuan(amounts[j]));
     b.querySelector('strong').textContent=yuan(amounts[j]);
     b.title=date(day(i,j))+' '+allFlights[i][j].times.join('–')+'，'+f.f.n+'含托运，'+diff(amounts[j],amounts[1]);
   });
 });
 $('#duration').textContent=(tot.duration+1)+'天'+tot.duration+'晚';
 $('#total').textContent=yuan(tot.total);
 const save=ref.total-tot.total,delta=save===0?'原计划 '+yuan(ref.total):'比原计划'+diff(tot.total,ref.total);
 $('#savings').innerHTML=tag(save<0?'red':save===0?'blue':'green',delta)+(save!==0?'<small>原价 '+yuan(ref.total)+'</small>':'<small>12 月 24 日查价</small>');
 $('#air').textContent=yuan(tot.air);$('#hotel').textContent=yuan(tot.hotel);
 $('#stays').innerHTML=tot.items.slice(5).map(r=>'<div class="stay"><i></i><div><b>'+r.h.city+' · '+r.n+' 晚</b><small>'+date(r.start,true)+' – '+date(r.end,true)+(r.split?' · 分两单':r.type.includes('套房')?' · 换套房':'')+'</small></div><strong>'+yuan(r.price)+'</strong></div>').join('');
 const best=same(sel,cheapest.x);
 $('#recommend').innerHTML='<button class="primary" id="bestBtn">'+ic(best?'check':'star')+(best?'已选机酒最低组合':'一键选机酒最低价')+'</button><small>'+(best?'已比较 '+combos.length+' 组可行日期':('组合价 '+yuan(cheapest.total)+' · 比当前省 '+yuan(tot.total-cheapest.total)))+'</small>';
 $('#bestBtn').onclick=()=>choose(cheapest.x);
 const presets=[['原计划',ref],['机票最低',flyLow],['机酒最低',cheapest],['保留 6 / 4 / 2 晚',equalN]];
 if(same(equalN.x,flyLow.x))presets[3]=['只改两段',quote([1,1,1,0,0])];
 $('#presets').innerHTML=presets.map(([n,p],i)=>'<button data-x="'+p.x.join('')+'" class="preset '+(same(sel,p.x)?'chosen':'')+'"><span>'+n+'</span><b>'+yuan(p.total)+'</b><small>机票 '+yuan(p.air)+' · '+p.duration+' 晚</small></button>').join('');
 renderCompare();if(planOpen)renderPlan();
 if(!drag)updateAddress();
}
function choose(x){sel=x.slice();draw()}
$('#presets').onclick=e=>{let b=e.target.closest('button');if(b)choose(b.dataset.x.split('').map(Number))};
$('#reset').onclick=()=>{choose(orig);toast('已恢复原定五个日期')};
function change(i,j,base=sel,notify=true){
 let adjusted=clamp(base,i,j);let other=adjusted.map((v,k)=>k!==i&&v!==base[k]?F[k].pax+F[k].route+'改到 '+date(day(k,v),true):'').filter(Boolean);
 if(!same(sel,adjusted))choose(adjusted);else if(notify)updateAddress();
 if(notify&&other.length)toast('自动联动 · '+other.join('，'));
}
function pickFrom(e,track){let b=track.getBoundingClientRect();return Math.max(0,Math.min(2,Math.floor((e.clientX-b.left)*3/b.width)))}
for(let [i,row] of rows.entries()){
 let track=row.querySelector('.track');
 track.onpointerdown=e=>{
  if(e.button!==0||drag)return;
  let btn=e.target.closest('button');if(!btn)return;
  drag={i,original:sel.slice(),id:e.pointerId,track,j:+btn.dataset.day,begin:e.clientX};
  track.setPointerCapture(e.pointerId);track.classList.add('moving');
 };
 track.onpointermove=e=>{if(!drag||drag.id!==e.pointerId||drag.track!==track)return;
  if(Math.abs(e.clientX-drag.begin)<5&&!drag.moved)return;
  drag.moved=true;drag.j=pickFrom(e,track);change(i,drag.j,drag.original,false);
 };
 track.onpointerup=e=>{if(!drag||drag.id!==e.pointerId||drag.track!==track)return;
   let d=drag;drag=null;track.classList.remove('moving');change(i,d.moved?pickFrom(e,track):d.j,d.original);
 };
 track.onpointercancel=track.onlostpointercapture=()=>{if(drag?.track===track){const before=drag.original;drag=null;choose(before);track.classList.remove('moving')}};
 track.onclick=e=>{const b=e.target.closest('button');if(e.detail===0&&b)change(i,+b.dataset.day)};
 track.onkeydown=e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   e.preventDefault();const j=Math.min(2,Math.max(0,sel[i]+(e.key==='ArrowRight'?1:-1)));change(i,j);track.children[j].focus()};
}
modeSelect.onchange=()=>{mode=modeSelect.value;optimize();draw()};
function view(rooms,scroll=false){roomsView=rooms;renderCompare();if(scroll)$('#details').scrollIntoView({behavior:'smooth',block:'start'})}
$('#showAir').onclick=()=>view(false);$('#showRooms').onclick=()=>view(true);$('#toRooms').onclick=()=>view(true,true);
function renderCompare(){
 $('#showRooms').classList.toggle('sel',roomsView);$('#showAir').classList.toggle('sel',!roomsView);
 $('#compareNote').textContent=roomsView?'1 间房 · 含税整段价。打开酒店链接后请核对入住人数并填写儿童年龄。携程需登录，飞猪只显示部分数字，美团需手机登录。':'携程与 Trip.com 为本段全员含税托运价。飞猪是单票参考，儿童、税费及托运未明，不参与合计。';
 const rs=roomsView?tot.items.slice(5):tot.items.slice(0,5);
 let cols=labels.map(l=>'<th>'+l+'</th>').join('');
 $('#quotes').innerHTML='<table><thead><tr><th>'+(roomsView?'酒店与房型':'航班与乘客')+'</th>'+cols+'<th>核价</th></tr></thead><tbody>'+rs.map(r=>{
 let title=r.f?date(r.d,true)+' '+r.f.pax+' · '+r.f.route:r.h.city+' · '+r.h.name;
 let detail=r.f?r.f.no+' · '+r.times.join('–')+' · '+r.kg+'kg':r.type+' · '+r.n+' 晚';
 let cells=labels.map((name,p)=>{
   let input=manual[r.k+'_'+p],main=(r.source===p&&!r.manual);
   let label=p===0?(r.f?yuan(r.cn):'登录查价'):p===1?(r.f?(r.fly?yuan(r.fly)+' / 张':'未返回'):(r.masked?'价格隐藏':'待核价')):p===2?(r.f?'应用内查价':'登录查价'):yuan(r.trip);
   return '<td data-label="'+name+'"><div class="'+(main?'inSum':'')+'">'+link(r.links[p],label)+'</div>'+(input?'<div class="'+(p===r.source&&r.manual?'inSum':'')+'">录入 '+yuan(input)+'</div>':'')+'</td>';
 }).join('');
 return '<tr><td><strong>'+title+'</strong><small>'+detail+'</small></td>'+cells+'<td><button class="linklike" data-detail="'+r.k+'">明细</button></td></tr>';
 }).join('')+'</tbody></table>';
 const n=tot.items.filter(r=>r.manual).length;
 const note=roomsView?'东他挽按两大一小连续入住计。普吉 2 月 2 日入住只查到双大床套房。标记分单的报价须分两笔预订，可能换房。':'票价可点击复查。美团机票只提供官方应用入口，未取得本次航线的有效报价。点明细可看成人和儿童拆分。';
 const alt=!roomsView&&sel[4]===2?' 返程若接受早班，2 月 10 日新航 SQ802 08:45–14:50 携程三人 ¥7,248，含 25kg。上方保持 SQ806 同班对比。':'';
 $('#notes').innerHTML='<span class="included">计入合计</span> '+note+alt+(n?' 当前用了 '+n+' 项手动价格。':'');
}
$('#quotes').onclick=e=>{let b=e.target.closest('[data-detail]');if(!b)return;detail(tot.items.find(r=>r.k===b.dataset.detail))};
function detail(r){
 let s='<p>'+r.copy+'</p>';
 if(r.f){
  s+='<p>'+r.f.air+' · '+r.f.from+' 至 '+r.f.to+' · '+r.times.join('–')+'（当地时间）</p><p>携程成人 '+yuan(r.parts[0])+' × '+r.ad+(r.ch?'，儿童 '+yuan(r.parts[1])+' × 1':'')+'，合计 <b>'+yuan(r.cn)+'</b>。选票时确认每人 '+r.kg+'kg 托运，避免误选无行李或团体票。</p>';
  if(r.i===2||r.i===3)s+='<p>廉航基础价通常不含托运行李。报价取带托运的经济舱，选座和机上餐未另加。</p>';
  if(r.i===4&&r.j===2)s+='<p>同日早班 SQ802，08:45–14:50，携程三人 ¥7,248，含 25kg。早班会占用最后半天。</p>';
  if(r.i===3&&r.j===0)s+='<p>2 月 6 日是初一。若想睡晚些，Trip.com 酷航 TR645 15:05–18:10 也有 ¥2,038 三人含 20kg 报价。</p>';
 }else{
  s+='<p>'+r.h.tip+'</p>';if(r.split){let [d,v,w]=r.split;s+='<p>同房型分两笔。第一笔 '+link(roomLinks(r.h,r.start,d)[1],date(r.start,true)+'–'+date(d,true)+' '+yuan(v))+'，第二笔 '+link(roomLinks(r.h,d,r.end)[1],date(d,true)+'–'+date(r.end,true)+' '+yuan(w))+'。同房续住需酒店确认。</p>'}
  if(r.masked)s+='<p>飞猪只返回掩码 '+r.masked+'，房型和计价周期未明确。</p>';
 }
 openBox(r.name,s+'<div class="sources">'+labels.map((n,i)=>link(r.links[i],n)).join('')+'</div><button class="primary" id="copyOne">复制查询条件</button>');$('#copyOne').onclick=()=>copy(r.copy);
}

