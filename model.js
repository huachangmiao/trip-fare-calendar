'use strict';
const F=[
  {route:'北京到清迈',a:'bjs',b:'cnx',leg:'北京 · 清迈',pax:'1大1小',n:'1大1小',no:'CA823',air:'中国国航',from:'首都 T3',to:'清迈',times:['17:35','21:50'],base:1,cn:[[1388,1126],[1832,1462],[2250,1768]],trip:[2534,3864,4074],kg:23},
  {route:'北京到清迈',a:'bjs',b:'cnx',leg:'北京 · 清迈',pax:'1成人',n:'1成人',no:'CA823',air:'中国国航',from:'首都 T3',to:'清迈',times:['17:35','21:50'],base:6,cn:[[2486],[2606],[2936]],trip:[2522,2642,2982],kg:23},
  {route:'清迈到普吉岛',a:'cnx',b:'hkt',leg:'清迈 · 普吉岛',pax:'2大1小',n:'2大1小',no:'FD3162',air:'泰国亚航',from:'清迈国内',to:'普吉国内',times:['13:00','15:10'],base:7,cn:[[1211,1211],[1422,1422],[1566,1566]],trip:[3819,4485,4875],kg:20},
  {route:'普吉岛到新加坡',a:'hkt',b:'sin',leg:'普吉岛 · 新加坡',pax:'2大1小',n:'2大1小',no:'TR659',air:'酷航',from:'普吉国际',to:'樟宜 T1',times:['10:40','13:50'],base:11,cn:[[597,597],[779,779],[1376,1376]],trip:[1872,2430,4041],kg:20},
  {route:'新加坡到北京',a:'sin',b:'bjs',leg:'新加坡 · 北京',pax:'2大1小',n:'2大1小',no:'SQ806',air:'新加坡航空',from:'樟宜 T3',to:'首都 T3',times:['16:55','23:00'],base:13,cn:[[1658,1658],[2509,1966],[3888,3006]],trip:[5106,6551,11210],kg:25}
];
const H=[
  {city:'清迈',name:'东他挽酒店',en:'Duangtawan Hotel Chiang Mai',id:997792,cityid:623,code:'Chiang%20Mai',at:[0,2],price:[[2089,2438,2786],[1741,2089,2438],[1393,1741,2090]],type:'高级双床房 · 36㎡',terms:'无早 · 限时免费取消',tip:'两张 1.05 米床。按 2 大 1 小连订，用先到的成人姓名预订，注明另一位晚到。孩子共床，加床另付。'},
  {city:'普吉岛',name:'海滩精品屋酒店',en:'The Beach Boutique House',id:702529,cityid:725,code:'Phuket',at:[2,3],price:[[5187,6484,7780],[2996,3995,4994],[null,2996,3995]],type:'家庭房 · 50㎡',terms:'无早 · 不可退',tip:'卡塔海滩附近，备 3,000 泰铢现金押金。早班退房前一晚约好退押金，建议 06:00 出发。'},
  {city:'新加坡',name:'新加坡京华酒店',en:'Hotel Royal Singapore',id:995074,cityid:73,code:'Singapore',at:[3,4],price:[[2401,3601,5347],[null,2401,4419],[null,null,2946]],type:'家庭房 · 31㎡',terms:'含三早 · 限时免费取消',tip:'一张大床、一张单人床。从 Novena 地铁站步行约 8 分钟。'}
];
const orig=[1,1,1,1,1], labels=['携程','飞猪','美团','Trip.com'];
const dISO=d=>new Date(Date.UTC(2027,0,27+d)).toISOString().slice(0,10);
const cal=d=>{const [,m,w]=dISO(d).split('-');return {m:+m,d:+w,week:'三四五六日一二'[d%7]}};
const date=(d,short=false)=>{const v=cal(d);return short?v.m+'/'+v.d:v.m+'月'+v.d+'日'};
const day=(i,j)=>F[i].base+j-1;
const sum=a=>a.reduce((p,v)=>p+v,0);
const nights=x=>H.map(h=>day(h.at[1],x[h.at[1]])-day(h.at[0],x[h.at[0]]));
const valid=x=>x.length===5&&x.every(v=>[0,1,2].includes(v))&&x[1]<=x[2]&&x[2]<=x[3]+1&&x[3]<=x[4];
const combos=Array.from({length:243},(_,i)=>i.toString(3).padStart(5,'0').split('').map(Number)).filter(valid);
const clamp=(x,i,v)=>{
  let y=x.slice();y[i]=v;
  if(i===1)y[2]=Math.max(y[2],v);
  if(i===4)y[3]=Math.min(y[3],v);
  if(i<=2)y[3]=Math.max(y[3],y[2]-1);
  else y[2]=Math.min(y[2],y[3]+1);
  y[4]=Math.max(y[4],y[3]);y[1]=Math.min(y[1],y[2]);
  return y;
};
function roomLinks(h,start,end){
 let f='hotelId='+h.id+'&checkIn='+dISO(start)+'&checkOut='+dISO(end)+'&adult=2&children=1&crn=1&curr=CNY';
 return ['https://hotels.ctrip.com/hotels/detail/?'+f,'https://www.trip.com/hotels/detail/?cityEnName='+h.code+'&cityId='+h.cityid+'&'+f+'&barcurr=CNY'];
}
function flight(i,j){
 const f=F[i],d=day(i,j),ad=i<2?1:2,ch=i===1?0:1,k='f'+i+j,fl=flyAI.flights[k],parts=f.cn[j],cn=ad*parts[0]+(parts[1]||0);
 const times=[i===0&&j===2?'17:45':f.times[0],f.times[1]],kg=i===4&&j===2?30:f.kg;
 const turl='https://www.trip.com/flights/showfarefirst?dcity='+f.a+'&acity='+f.b+'&ddate='+dISO(d)+'&triptype=ow&class=y&quantity='+ad+'&childqty='+ch+'&babyqty=0&curr=CNY&locale=en-XX&midpolicyid=1%3A'+f.a.toUpperCase()+'-'+f.b.toUpperCase()+'%3A'+f.no;
 const curl='https://flights.ctrip.com/online/list/oneway-'+f.a+'-'+f.b+'?depdate='+dISO(d)+'&cabin=y_s&adult='+ad+'&child='+ch+'&infant=0';
 return {k,i,d,j,f,ad,ch,times,kg,parts,cn,trip:f.trip[j],fly:fl?.price,links:[curl,fl?.url||'https://www.fliggy.com/ijipiao/','https://www.meituan.com/',turl],
 name:f.pax+' · '+f.route,copy:dISO(d)+' '+f.route+' '+f.no+' '+times.join('-')+' '+f.n+' 经济舱含税 每人托运'+kg+'kg'};
}
function stay(i,x){
 const h=H[i],[f,g]=h.at,u=x[f],v=x[g],start=day(f,u),end=day(g,v),k='h'+i+u+v;
 const [curl,turl]=roomLinks(h,start,end),fl=Object.values(flyAI.rooms).find(r=>r.checkin===dISO(start)&&r.checkout===dISO(end)&&r.hotelId===flyAI.rooms['h'+i+'1']?.hotelId);
 const type=i===1&&u===0?'双大床小套房 · 80㎡':h.type;
 const split=k==='h112'?[11,3995,999]:k==='h202'?[12,2401,2946]:null;
 return {k,i,h,start,end,type,split,n:end-start,trip:h.price[u][v],masked:fl?.price,links:[curl,fl?.url||'https://www.fliggy.com/jiudian/','https://i.meituan.com/awp/h5/hotel/search/search.html',turl],
 name:h.city+' · '+h.name,copy:dISO(start)+' 至 '+dISO(end)+' '+h.en+' '+type+' 2大1小 1间 '+h.terms+' 含税总价'};
}
function valueOf(r,mode,user){
 let list=[{price:r.trip,source:3}];if(r.cn)list.push({price:r.cn,source:0});
 if(mode==='best'){
   for(let n=0;n<3;n++){const p=user[r.k+'_'+n];if(Number.isFinite(p)&&p>0)list.push({price:p,source:n,manual:true})}
   return list.sort((a,b)=>a.price-b.price)[0];
 }
 return mode==='ctrip'&&r.cn?list[1]:list[0];
}
const allFlights=F.map((_,i)=>[0,1,2].map(j=>flight(i,j)));
const allRooms={};
function itinerary(x,mode='ctrip',user={}){
 const flights=x.map((j,i)=>allFlights[i][j]);
 const rooms=H.map((h,i)=>{let key=i+':'+x[h.at[0]]+x[h.at[1]];return allRooms[key]??(allRooms[key]=stay(i,x))});
 const items=flights.concat(rooms).map(r=>({...r,...valueOf(r,mode,user)}));
 const air=sum(items.slice(0,5).map(v=>v.price)),hotel=sum(items.slice(5).map(v=>v.price));
 return {x,items,air,hotel,total:air+hotel,nights:nights(x),duration:sum(nights(x))};
}

