'use strict';
$('#help').onclick=()=>openBox('价格怎么算',`
<p>报价于 2026 年 12 月 24 日在携程、飞猪和 Trip.com 查询。拖动日期用已查到的报价即时重算，不会实时刷新库存。仅比较页面列出的直飞班次与房型。票价会波动，最低价指当前可比方案，未覆盖所有航班和酒店。</p>
<h3>比较范围</h3><p>原定 1 月 27 日至 2 月 10 日。1 月 27–31 日清迈，2 月 1–5 日普吉，2 月 6–10 日新加坡，共 5 / 5 / 4 晚。两路在普吉同日汇合，四个日期各可前后调整一天，共 81 组日期。晚班、早班和分单均可单独关闭。方案卡显示的都是机酒合计。</p>
<h3>报价来源</h3><p>默认机票取携程，酒店取 Trip.com 国际站。机票按乘客实际人数计税费及每人托运行李。清迈按一大一小，其余两地两大一小。酒店是一间房的整段含税价，不计接送、加床、可退押金和自选项目。</p>
<p>飞猪单票由官方 FlyAI 试用查询，未确认儿童、税费和行李。酒店报价只显示部分数字。携程酒店需登录，美团酒店跳转到手机登录，美团国际机票未获得可核对结果。空缺均未计为零元。</p>
<p>“逐项选择最低完整报价”会在同日期的携程机票、Trip.com 及自行补录的整段总价间取低价，未采用飞猪单票估算家庭价。补录内容只保存在当前浏览器。</p>
<p>价格链接可能要求登录、打开应用或重新选日期。付款前请核对人数、班次、儿童年龄、行李、床型和退改规则。</p>`);
$('#enter').onclick=()=>{
 let s='<p>仅填已核实的整段人民币总价。机票需含全员税费和托运，酒店需含全部晚数和税费。留空表示不使用。</p><form id="custom">';
 for(let r of tot.items)s+='<fieldset><legend>'+r.name+' · '+(r.f?date(r.d,true):date(r.start,true)+'–'+date(r.end,true))+'</legend><div class="formgrid">'+labels.slice(0,3).map((l,p)=>{
   let id=r.k+'_'+p;let v=Number(manual[id]);return '<label>'+l+'<input type="number" min="1" max="999999" step=".01" inputmode="decimal" name="'+id+'" placeholder="未填" value="'+(v>0?v:'')+'"></label>'}).join('')+'</div></fieldset>';
 openBox('补录当前日期的整段价格',s+'<button class="primary" type="submit">保存并比较完整报价</button></form>');
 $('#custom').onsubmit=e=>{e.preventDefault();let next={...manual};for(let [k,v] of new FormData(e.currentTarget)){if(v&&+v>0)next[k]=+v;else delete next[k]}
 manual=next;let local=true;try{localStorage.setItem('hkt-2027-v2-prices',JSON.stringify(manual))}catch{local=false}
 mode=modeSelect.value='best';optimize();draw();modal.close();toast(local?'已保存，合计已采用各项最低完整报价':'仅在本页临时使用补录价格')};
};
function days(){
 const [a,b,c,d,e]=sel.map((v,i)=>day(i,v));
 const [first,solo,duo,sg,back]=tot.items;
 let events=[];
 for(let i=a;i<=e;i++){
  let city=i<c?'清迈':i<d?'普吉岛':i<e?'新加坡':'返京',s='';
  if(i===a)s='1 大 1 小搭 '+first.f.no+'，首都 T3 '+first.times[0]+' 起飞，21:50 抵达清迈。提前约接机，通知东他挽酒店晚到。';
  else if(i===b)s='普吉汇合。北京首都 T3 '+solo.f.no+' '+solo.times.join('–')+'，抵达国际航站楼。清迈 '+duo.f.no+' '+duo.times.join('–')+'，抵达国内航站楼。'+(flags&1?'先到的两人直接去卡塔入住，晚班单独约车。':'提取行李后联系，提前与司机确认两处接人或约在酒店见。')+' 预订人需能先到酒店办理入住。';
  else if(i===d)s='约 06:00 从卡塔出发。'+sg.f.no+' 10:40 起飞，13:50 到樟宜 T1。打车到京华酒店，休息后到滨海湾散步。';
  else if(i===e)s=flags&2?'前晚约车，约 05:45 抵达樟宜 T3，'+back.f.no+' 08:45 出发，14:50 抵达北京首都 T3。提前问酒店能否打包早餐。':'早饭后退房，午前抵达樟宜。行李寄存或提前托运后在公共区逛星耀樟宜，13:45 回 T3。'+back.f.no+' 16:55 起飞，23:00 抵达首都 T3。';
  else if(i<c){
   s=i===4?'上午去 Jing Jai 周末市集，午后休息。':i===5?'上午休息，傍晚从塔佩门开始逛周日步行街。':i===3?'上午预约大象便便纸公园的造纸体验，午后回酒店休息。':i===6?'宁曼路喝早茶，午后在酒店游泳。':'上午古城散步，午休后在长康路夜市附近吃晚饭。';
   if(i===c-1)s+=' 今晚收好行李，确认明早送机。';
  }else if(i<d){
   s=i===10?'上午逛普吉老城，午后回卡塔休息。提早订好年夜饭。':i===11?'迷你高尔夫或酒店泳池，下午在海边看日落。':i===8?'上午海滩玩沙，午后留给酒店休息。':i===9?'上午沿卡塔海边散步，下午去邻近的卡伦海滩。':i===7?'睡到自然醒，上午卡塔玩沙，午休后在附近吃饭。':'上午玩泳池，下午海边散步。';
   if(i===8&&tot.items[6].split)s+=' 今天从 80㎡ 小套房换到 50㎡ 家庭房，上午先寄存行李。';
   if(i===d-1)s+=' 晚上确认次日用车和退押金。';
  }else{
   const zoo=Math.min(14,e-1);
   if(i===zoo)s='上午新加坡动物园。Novena 乘地铁到 Khatib，换 M2 接驳车至东区。下午回酒店休息。';
   else if(i===d+1)s='上午滨海湾花园，重点看云雾林和花穹，午餐后回酒店。';
   else if(i===d+2)s='圣淘沙半日，选海洋馆一个项目，下午留出午睡时间。';
   else s='植物园散步，午后泳池休息，晚餐在 Novena 附近解决。';
   if(i===14&&tot.items[7].split)s='早上先到前台办理分单续住，确认房卡与行李。'+s;
  }
  if(i===10)s='除夕 · '+s;
  if(i===11)s='初一 · '+s;
  if(i>=11&&i<=13&&i>=d&&i<e)s+=' 新加坡公共假期，先核对营业时间。';
  events.push([date(i,true)+' 周'+cal(i).week,city,s]);
 }
 return events;
}
function renderPlan(){
 $('#dayplan').innerHTML=days().map(r=>'<div><b>'+r[0]+'</b><strong>'+r[1]+'</strong><span>'+r[2]+'</span></div>').join('')+
 '<div class="remind">出发前复核入境规定。建议飞清迈的两人 '+date(day(0,sel[0])-2,true)+'、北京直飞普吉的一人 '+date(day(1,sel[1])-2,true)+' 分别填 '+link('https://tdac.immigration.go.th/','泰国 TDAC')+'，三人 '+date(day(3,sel[3])-2,true)+' 填 '+link('https://eservices.ica.gov.sg/sgarrivalcard/','新加坡入境卡')+'。清迈飞普吉为泰国国内航班。<br>'+link('https://www.mom.gov.sg/newsroom/press-releases/2026/0618-public-holidays-for-2027','新加坡假期')+' · '+link('https://www.mandai.com/en/faq/shuttle-services.html','动物园接驳车')+'</div>';
}
$('#expandPlan').onclick=()=>{planOpen=!planOpen;$('#dayplan').hidden=!planOpen;$('#expandPlan').setAttribute('aria-expanded',planOpen);$('#expandPlan').innerHTML=(planOpen?'收起日程':'展开日程')+ic('down');if(planOpen)renderPlan()};
$('#share').onclick=()=>{
 let s=['2027 春节亲子行 · '+(tot.duration+1)+'天'+tot.duration+'晚','机酒 '+yuan(tot.total)+'，机票 '+yuan(tot.air)+'，酒店 '+yuan(tot.hotel)];
 for(let r of tot.items)s.push(r.copy+' '+labels[r.source]+(r.manual?'补录':'')+' '+yuan(r.price)+(r.split?'（'+date(r.split[0],true)+(r.i===1?'换房':'分单续住')+'，'+yuan(r.split[1])+' + '+yuan(r.split[2])+'）':''));
 s.splice(1,0,shareLink().href);if(tot.items.some(r=>r.manual))s.push('含本机补录价格。链接同步日期、航班和比价方式，不含本机补录。');s.push('','每日安排',...days().map(r=>r.join('  ')),'','12 月 24 日查价，未锁价，按当地时间。');copy(s.join('\n'));
};
function shareLink(){
 const u=new URL(location.pathname,location.origin);
 if(!same(sel,orig))u.searchParams.set('dates',sel.join(''));else u.searchParams.set('plan','anchor');
 if(tot.options)u.searchParams.set('opt',tot.options);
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
if(preset==='best'){sel=cheapest.x.slice();flags=cheapest.options}
if(preset==='flights'){sel=flyLow.x.slice();flags=flyLow.options}
if(preset==='save')flags=equalN.options;
const custom=Number(search.get('opt'));if(search.has('opt')&&Number.isInteger(custom)&&custom>=0&&custom<16)flags=custom;
const indices=search.get('dates');
if(indices&&/^[012]{5}$/.test(indices)){
 const chosen=indices.split('').map(Number);
 if(valid(chosen))sel=chosen;
}
draw();
initialized=true;
