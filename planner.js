'use strict';
$('#help').onclick=()=>openBox('价格怎么算',`
<p>报价于 2026 年 12 月 24 日在携程、飞猪和 Trip.com 查询。拖动日期用已查到的报价即时重算，不会实时刷新库存。仅比较五个指定直飞航班，每段允许前后移动一天。</p>
<h3>比较范围</h3><p>原计划从 1 月 28 日至 2 月 9 日，清迈 6 晚、普吉 4 晚、新加坡 2 晚。自动保留清迈汇合后至少一晚、普吉至少三晚、新加坡至少两晚，筛出 81 组可行日期。方案卡显示的都是机酒合计。</p>
<h3>报价来源</h3><p>默认机票取携程，酒店取 Trip.com 国际站。机票按乘客实际人数计税费及每人托运行李。酒店是一间房的整段含税价，不计接送、加床、可退押金和自选项目。</p>
<p>飞猪单票由官方 FlyAI 试用查询，未确认儿童、税费和行李。酒店报价只显示部分数字。携程酒店需登录，美团酒店跳转到手机登录，美团国际机票未获得可核对结果。空缺均未计为零元。</p>
<p>“逐项选择最低完整报价”会在同日期的携程机票、Trip.com 及自行补录的整段总价间取低价，未采用飞猪单票估算家庭价。补录内容只保存在当前浏览器。</p>
<p>价格链接可能要求登录、打开应用或重新选日期。付款前请核对人数、班次、儿童年龄、行李、床型和退改规则。</p>`);
$('#enter').onclick=()=>{
 let s='<p>仅填已核实的整段人民币总价。机票需含全员税费和托运，酒店需含全部晚数和税费。留空表示不使用。</p><form id="custom">';
 for(let r of tot.items)s+='<fieldset><legend>'+r.name+' · '+(r.f?date(r.d,true):date(r.start,true)+'–'+date(r.end,true))+'</legend><div class="formgrid">'+labels.slice(0,3).map((l,p)=>{
   let id=r.k+'_'+p;let v=Number(manual[id]);return '<label>'+l+'<input type="number" min="1" max="999999" step=".01" inputmode="decimal" name="'+id+'" placeholder="未填" value="'+(v>0?v:'')+'"></label>'}).join('')+'</div></fieldset>';
 openBox('补录当前日期的整段价格',s+'<button class="primary" type="submit">保存并比较完整报价</button></form>');
 $('#custom').onsubmit=e=>{e.preventDefault();let next={...manual};for(let [k,v] of new FormData(e.currentTarget)){if(v&&+v>0)next[k]=+v;else delete next[k]}
 manual=next;let local=true;try{localStorage.setItem('cnx-2027-prices',JSON.stringify(manual))}catch{local=false}
 mode=modeSelect.value='best';optimize();draw();modal.close();toast(local?'已保存，合计已采用各项最低完整报价':'仅在本页临时使用补录价格')};
};
function days(){
 const [a,b,c,d,e]=sel.map((v,i)=>day(i,v));
 let events=[];
 for(let i=a;i<=e;i++){
  let city=i<c?'清迈':i<d?'普吉岛':i<e?'新加坡':'返京',s='';
  if(i===a)s='第一组 '+tot.items[0].times[0]+' 从首都 T3 出发，21:50 抵达。提前安排接机，通知酒店晚到。';
  else if(i===b)s='先到的两人白天自由活动。另一位成人 17:35 起飞，21:50 在清迈落地，自己去酒店汇合。';
  else if(i===c)s='三人 13:00 飞普吉，15:10 落地。去卡塔海滩入住，傍晚在附近吃饭。';
  else if(i===d)s=(i===10?'初一 · ':'')+'约 06:00 离店，10:40 起飞，13:50 抵达。休息后去滨海湾花园，常规灯光秀 19:45、20:45。';
  else if(i===e)s='提前到樟宜 T3 办好托运，先别过出境检查，步行去星耀看雨漩涡。13:45 回 T3，16:55 飞北京，23:00 到。';
  else if(i<c)s=i===3?'上午去 Jing Jai 周末市集，午后回酒店。':i===4?'午后休息，17:00 从塔佩门开始逛周日步行街。':i===5?'上午预约大象便便纸公园中文造纸导览。':'古城公园散步，午后玩泳池，晚餐到长康路夜市附近。';
  else if(i<d)s=i===9?'除夕 · 早上逛普吉老城，午后休息。约好卡塔海边年夜饭，确认节日菜单。':i===10?'初一 · Dino Park 迷你高尔夫，午后泳池休息。':'卡塔海滩玩沙，午后回酒店，傍晚逛夜市。';
  else s=i===d+1?'上午新加坡动物园。可从 Novena 到 Khatib 换 M2 巴士。公共假期提前订票。':i===d+2?'花穹和云雾林避暑，下午去滨海湾散步。':'植物园看热带花木，下午回酒店休息。';
  if(i===d-1)s+=' 晚上确认次日用车和退押金。';
  events.push([date(i,true)+' 周'+cal(i).week,city,s]);
 }
 return events;
}
function renderPlan(){
 $('#dayplan').innerHTML=days().map(r=>'<div><b>'+r[0]+'</b><strong>'+r[1]+'</strong><span>'+r[2]+'</span></div>').join('')+
 '<div class="remind">按中国普通护照旅游，建议第一组 '+date(day(0,sel[0])-2,true)+'、第二组 '+date(day(1,sel[1])-2,true)+' 分别填 '+link('https://tdac.immigration.go.th/','泰国 TDAC')+'，三人 '+date(day(3,sel[3])-2,true)+' 填 '+link('https://eservices.ica.gov.sg/sgarrivalcard/','新加坡入境卡')+'。出发前复核官方规定。</div>';
}
$('#expandPlan').onclick=()=>{planOpen=!planOpen;$('#dayplan').hidden=!planOpen;$('#expandPlan').setAttribute('aria-expanded',planOpen);$('#expandPlan').innerHTML=(planOpen?'收起日程':'展开日程')+ic('down');if(planOpen)renderPlan()};
$('#share').onclick=()=>{
 let s=['2027 春节亲子行 · '+(tot.duration+1)+'天'+tot.duration+'晚','机酒 '+yuan(tot.total)+'，机票 '+yuan(tot.air)+'，酒店 '+yuan(tot.hotel)];
 for(let r of tot.items)s.push(r.copy+' '+labels[r.source]+(r.manual?'补录':'')+' '+yuan(r.price)+(r.split?'（分两单）':''));
 s.splice(1,0,shareLink().href);if(tot.items.some(r=>r.manual))s.push('含本机补录价格。链接仅同步日期和比价方式。');s.push('','每日安排',...days().map(r=>r.join('  ')),'','12 月 24 日查价，未锁价，按当地时间。');copy(s.join('\n'));
};
function shareLink(){
 const u=new URL(location.pathname,location.origin);
 if(!same(sel,orig))u.searchParams.set('dates',sel.join(''));
 if(mode!=='ctrip')u.searchParams.set('mode',mode);
 return u;
}
function updateAddress(){
 if(!initialized||location.protocol==='file:')return;
 try{history.replaceState(null,'',shareLink().href)}catch{}
}
let initialized=false;
const search=new URLSearchParams(location.search);
if(['trip','best'].includes(search.get('mode')))mode=modeSelect.value=search.get('mode');
optimize();
const preset=new URLSearchParams(location.search).get('plan');
if(preset==='best')sel=cheapest.x.slice();
if(preset==='flights')sel=flyLow.x.slice();
const indices=search.get('dates');
if(indices&&/^[012]{5}$/.test(indices)){
 const chosen=indices.split('').map(Number);
 if(valid(chosen))sel=chosen;
}
draw();
initialized=true;

