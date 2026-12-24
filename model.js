'use strict';
const F=[
 {route:'北京到清迈',a:'bjs',b:'cnx',leg:'北京 · 清迈',pax:'1大1小',ad:1,ch:1,air:'中国国航',from:'首都 T3',to:'清迈',no:'CA823',times:['17:35','21:50'],base:1,cn:[[1809,1445],[1388,1126],[2136,1680]],trip:[3294,2534,3864],kg:23},
 {route:'北京到普吉岛',a:'bjs',b:'hkt',leg:'北京 · 普吉岛',pax:'1成人',ad:1,ch:0,air:'中国国航',from:'首都 T3',to:'普吉国际',no:'CA691',times:['09:15','14:35'],base:6,cn:[[2250],[2250],[2606]],trip:[2232,2232,2642],kg:23},
 {route:'清迈到普吉岛',a:'cnx',b:'hkt',leg:'清迈 · 普吉岛',pax:'1大1小',ad:1,ch:1,air:'泰国亚航',from:'清迈国内',to:'普吉国内',no:'FD3162',times:['13:00','15:10'],base:6,cn:[[1508,1508],[1419,1419],[1212,1212]],trip:[3102,2982,2548],kg:20},
 {route:'普吉岛到新加坡',a:'hkt',b:'sin',leg:'普吉岛 · 新加坡',pax:'2大1小',ad:2,ch:1,air:'酷航',from:'普吉国际',to:'樟宜 T1',no:'TR659',times:['10:40','13:50'],base:11,cn:[[637,637],[676,676],[779,779]],trip:[2145,2016,2589],kg:20},
 {route:'新加坡到北京',a:'sin',b:'bjs',leg:'新加坡 · 北京',pax:'2大1小',ad:2,ch:1,air:'新加坡航空',from:'樟宜 T3',to:'首都 T3',no:'SQ806',times:['16:55','23:00'],base:15,cn:[[2508,1968],[3106,2418],[4728,3626]],trip:[7344,8998,13748],kg:25}
];
const H=[
 {city:'清迈',name:'东他挽酒店',en:'Duangtawan Hotel Chiang Mai',id:997792,cityid:623,code:'Chiang%20Mai',at:[0,2],ad:1,price:[[1754,2102,2450],[1393,1742,2090],[1045,1393,1742]],type:'高级双床房 · 36㎡',terms:'无早 · 限时免费取消',tip:'长康路夜市附近，两张 1.05 米床。以先出行的成人姓名订房，注明晚到。1 大 1 小入住，查询时显示入住前一天 23:59 前免费取消。'},
 {city:'普吉岛',name:'海滩精品屋酒店',en:'The Beach Boutique House',id:702529,cityid:725,code:'Phuket',at:[2,3],ad:2,price:[[6487,7784,9082],[5189,6487,7784],[3892,5189,6487]],type:'家庭小套房 · 80㎡',terms:'无早 · 不可退',tip:'卡塔海滩附近，两张 1.81 米大床。准备 3,000 泰铢现金押金。建议用先到的成人姓名预订。早班离岛，前一晚约好用车和退押金。'},
 {city:'新加坡',name:'新加坡京华酒店',en:'Hotel Royal Singapore',id:995074,cityid:73,code:'Singapore',at:[3,4],ad:2,price:[[4918,7147,9738],[3688,5711,8100],[2458,4274,6462]],type:'家庭房 · 31㎡',terms:'含三早 · 不可退',tip:'大床加单人床，三人各有床位。Novena 地铁站步行约 8 分钟。选择分单时，先向酒店确认能否原房续住，再决定是否分别下单。'}
];
const orig=[1,1,1,1,1], labels=['携程','飞猪','美团','Trip.com'];
const dISO=d=>new Date(Date.UTC(2027,0,26+d)).toISOString().slice(0,10);
const cal=d=>{const [,m,w]=dISO(d).split('-');return {m:+m,d:+w,week:'日一二三四五六'[new Date(dISO(d)).getUTCDay()]}};
const date=(d,short=false)=>{const v=cal(d);return short?v.m+'/'+v.d:v.m+'月'+v.d+'日'};
const day=(i,j)=>F[i].base+j-1;
const sum=a=>a.reduce((p,v)=>p+v,0);
const nights=x=>H.map(h=>day(h.at[1],x[h.at[1]])-day(h.at[0],x[h.at[0]]));
const valid=x=>x.length===5&&x.every(v=>[0,1,2].includes(v))&&x[1]===x[2];
const combos=Array.from({length:243},(_,i)=>i.toString(3).padStart(5,'0').split('').map(Number)).filter(valid);
const clamp=(x,i,v)=>{const y=x.slice();y[i]=v;if(i===1||i===2)y[1]=y[2]=v;return y};
function roomLinks(h,start,end){
 const f='hotelId='+h.id+'&checkIn='+dISO(start)+'&checkOut='+dISO(end)+'&adult='+h.ad+'&children=1&crn=1&curr=CNY';
 return ['https://hotels.ctrip.com/hotels/detail/?'+f,'https://www.trip.com/hotels/detail/?cityEnName='+h.code+'&cityId='+h.cityid+'&'+f+'&barcurr=CNY'];
}
function flight(i,j,options=0){
 const f={...F[i]},d=day(i,j),{ad,ch}=f;
 if(i===1){
   if(options&1)Object.assign(f,{no:'CA797',times:['16:15','21:20'],cn:[[1515],[1518],[2368]],trip:[1482,1482,2352]});
   else if(j===0)Object.assign(f,{no:'CA821',times:['11:10','16:30']});
   else if(j===2)f.times=['08:45','14:00'];
 }
 if(i===4&&options&2)Object.assign(f,{no:'SQ802',times:['08:45','14:50'],cn:[[2268,2268],[2416,2416],[3096,2408]],trip:[7149,7575,9001]});
 if(f.no==='SQ806'&&j===2)f.kg=30;
 if(i===3&&j===1)f.kg=30;
 const {times,kg}=f,tripKg=i===3?30:kg,k=f.no+'_'+d,fl=flyAI.flights[k],parts=f.cn[j],cn=ad*parts[0]+(parts[1]||0);
 const turl='https://www.trip.com/flights/showfarefirst?dcity='+f.a+'&acity='+f.b+'&ddate='+dISO(d)+'&triptype=ow&class=y&quantity='+ad+'&childqty='+ch+'&babyqty=0&curr=CNY&locale=en-XX&midpolicyid=1%3A'+f.a.toUpperCase()+'-'+f.b.toUpperCase()+'%3A'+f.no;
 const curl='https://flights.ctrip.com/online/list/oneway-'+f.a+'-'+f.b+'?depdate='+dISO(d)+'&cabin=y_s&adult='+ad+'&child='+ch+'&infant=0&containstax=1';
 return {k,i,d,j,f,ad,ch,times,kg,tripKg,parts,cn,trip:f.trip[j],fly:fl?.price,links:[curl,fl?.url||'https://www.fliggy.com/ijipiao/','https://www.meituan.com/',turl],name:f.pax+' · '+f.route+' '+f.no,copy:dISO(d)+' '+f.route+' '+f.no+' '+times.join('–')+' '+f.pax+' 经济舱含税 每人托运'+kg+'kg'};
}
function stay(i,x,options){
 const h=H[i],[f,g]=h.at,u=x[f],v=x[g],start=day(f,u),end=day(g,v),k='h'+i+u+v;
 const [curl,turl]=roomLinks(h,start,end),fl=flyAI.rooms[k],type=h.type;
 const split=i===1&&(options&8)?[8,[3892,2595,1297][u],[1997,2997,3996][v]]:(i===2&&v>0&&(options&4))?[14,h.price[u][0],v===1?1425:3186]:null;
 const trip=split?split[1]+split[2]:h.price[u][v];
 return {k,i,h,start,end,type,split,n:end-start,trip,masked:fl?.price,links:[curl,fl?.url||'https://www.fliggy.com/jiudian/','https://i.meituan.com/awp/h5/hotel/search/search.html',turl],name:h.city+' · '+h.name,copy:dISO(start)+' 至 '+dISO(end)+' '+h.en+' '+type+' '+h.ad+'大1小 1间 '+h.terms+' 含税总价'};
}
function valueOf(r,mode,user){
 let list=[{price:r.trip,source:3}];if(r.cn)list.push({price:r.cn,source:0});
 if(mode==='best'){
   for(let n=0;n<3;n++){const p=user[r.k+'_'+n];if(Number.isFinite(p)&&p>0)list.push({price:p,source:n,manual:true})}
   return list.sort((a,b)=>a.price-b.price)[0];
 }
 return mode==='ctrip'&&r.cn?list[1]:list[0];
}
const series=Array.from({length:4},(_,m)=>F.map((_,i)=>[0,1,2].map(j=>flight(i,j,m))));
const roomsByKey=new Map();
function itinerary(x,mode='ctrip',user={},flags=0){
 const options=x[4]===0?flags&11:flags;
 const flights=x.map((j,i)=>series[options&3][i][j]);
 const rooms=H.map((h,i)=>{let k=[i,x[h.at[0]],x[h.at[1]],options&12].join('/');if(!roomsByKey.has(k))roomsByKey.set(k,stay(i,x,options));return roomsByKey.get(k)});
 const items=flights.concat(rooms).map(r=>{
  const v=valueOf(r,mode,user),o={...r,...v};
  if(o.f&&o.source===3){o.kg=r.tripKg;o.copy=o.copy.replace(r.kg+'kg',r.tripKg+'kg')}
  if(o.split&&v.manual)o.split=null;
  if(o.split&&o.i===1){o.type='小套房 → 家庭房';o.copy=o.copy.replace(r.type,o.type)}
  return o;
 });
 const air=sum(items.slice(0,5).map(v=>v.price)),hotel=sum(items.slice(5).map(v=>v.price));
 return {x,options,items,air,hotel,total:air+hotel,nights:nights(x),duration:sum(nights(x))};
}
