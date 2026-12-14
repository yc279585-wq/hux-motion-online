(function(){
 'use strict';
 const sectors=['科技','医药','消费','金融','能源','工业','通信','材料','公用事业','地产'];
 const assets=['股票','债券','现金','黄金','商品','海外资产','另类资产','货币基金'];
 const funds=['稳健精选','均衡成长','价值优选','红利策略','科技创新','产业升级','低波配置','全球配置'];
 const round=(v,d=2)=>Number(v.toFixed(d));
 function random(seed,id){let x=Number(seed)>>>0;for(const c of id)x=Math.imul(x^c.charCodeAt(0),16777619)>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let t=Math.imul(x^(x>>>15),1|x);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296;};}
 function generate(id,theme,seed,frame,p,spec){
  const rng=random(seed,id),int=(a,b)=>a+Math.floor(rng()*(b-a+1)),num=(a,b,d=2)=>round(a+rng()*(b-a),d),pick=a=>a[int(0,a.length-1)],seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const palette=p.allocation,o=frame.option,s=o.series;let count=1;
  const axis=k=>Array.isArray(o[k])?o[k]:o[k]?[o[k]]:[];
  const cats=(k,names)=>axis(k).filter(a=>a.type==='category').forEach(a=>{a.data=names});
  const labels=(n,prefix='组合')=>seq(n,i=>prefix+' '+String.fromCharCode(65+i));
  const dates=n=>seq(n,i=>{const date=new Date(Date.UTC(2026,10,1+i));return(date.getUTCMonth()+1)+'/'+date.getUTCDate()});
  const metric=(value,label)=>{frame.metric=[String(value),label]};
  const legend=names=>{frame.legend=names.map((name,i)=>[name,palette[i%palette.length]])};
  const setData=(data,series=s[0])=>{series.data=data};
  const weights=n=>{const raw=seq(n,()=>int(8,100)),total=raw.reduce((a,b)=>a+b,0),v=raw.map(x=>Math.floor(x/total*1000)/10);v[v.length-1]=round(100-v.slice(0,-1).reduce((a,b)=>a+b,0),1);return v};
  const walk=(n,start,step,noise=1)=>{let x=start;return seq(n,i=>{if(i)x+=num(-noise,noise)+step;return round(x,3)})};
  const colorItems=(names,v,alpha='')=>names.map((name,i)=>({id:name,name,value:v[i],itemStyle:{color:palette[i%palette.length]+alpha}}));
  if(['single-column','grouped-column','grouped-bar','stacked-column','flow','ranking-bar','allocation-stack','bidirectional-bar','waterfall','range-bar'].includes(id)){
   count=int(3,id==='flow'?16:id==='single-column'?12:8);
   const horizontal=['grouped-bar','ranking-bar','allocation-stack','bidirectional-bar','range-bar'].includes(id);
   const names=id==='single-column'?seq(count,i=>(i+1)+'月'):id==='flow'?dates(count):id==='allocation-stack'||id==='stacked-column'?labels(count):id==='ranking-bar'?funds.slice(0,count):id==='range-bar'?['国债','政策性金融债','AAA金融债','AAA企业债','AA+城投债','AA产业债','可转债','短期融资券'].slice(0,count):sectors.slice(0,count);
   cats(horizontal?'yAxis':'xAxis',names);
   if(id==='single-column'){const v=seq(count,()=>num(18,180,1));setData(v);metric(v.at(-1)+'亿',names.at(-1)+'成交额');}
   else if(id==='grouped-column'||id==='grouped-bar'){const v=seq(count,()=>num(30,240,1));setData(v,s[0]);setData(v.map(x=>round(x*num(.65,1.15),1)),s[1]);const i=v.indexOf(Math.max(...v));metric(v[i]+'亿',names[i]+'本期'+(id==='grouped-bar'?'融资余额':'营收'));}
   else if(id==='stacked-column'){s.forEach(item=>setData(seq(count,()=>num(8,90,1)),item));const totals=seq(count,i=>round(s.reduce((sum,item)=>sum+item.data[i],0),1));const i=totals.indexOf(Math.max(...totals));metric(totals[i]+'亿',names[i]+'资产总额');}
   else if(id==='flow'){const v=seq(count,i=>round(num(5,42)*(i%3===0?-1:1),1));setData(v.map(value=>({value,itemStyle:{color:value>=0?p.up:p.down}})));const total=round(v.reduce((a,b)=>a+b,0),1);metric((total>0?'+':'')+total+'亿','区间累计净流入');}
   else if(id==='ranking-bar'){const v=weights(count).sort((a,b)=>b-a);setData(v);metric(v[0]+'%',names[0]+'配置权重');}
   else if(id==='allocation-stack'){const rows=seq(count,()=>weights(s.length));s.forEach((item,j)=>setData(rows.map(row=>row[j]),item));metric(count+'组','组合资产配置对照');}
   else if(id==='bidirectional-bar'){const out=seq(count,()=>-num(5,42,1)),inside=seq(count,()=>num(6,46,1));setData(out,s[0]);setData(inside,s[1]);const net=round(out.reduce((a,b)=>a+b,0)+inside.reduce((a,b)=>a+b,0),1);metric((net>0?'+':'')+net+'亿',count+'行业合计净流入');}
   else {const low=seq(count,()=>num(horizontal?1.5:60,horizontal?3.6:120,1)),high=low.map(v=>round(v+num(horizontal?.3:15,horizontal?1.8:40),1));setData(low,s[0]);setData(high.map((v,i)=>({value:round(v-low[i]),low:low[i],high:v,unit:horizontal?'%':' 元'})),s[1]);metric(low[0]+'–'+high[0]+(horizontal?'%':'元'),names[0]+'模拟'+(horizontal?'收益率区间':'目标价区间'));}
  }else if(['single-line','returns','multi-line','area-line','price-band','percent-area','yield-curve','step-line','line-column'].includes(id)){
   count=int(8,26);let names=dates(count);if(['percent-area','step-line','line-column'].includes(id)){count=int(5,12);names=seq(count,i=>(i+1)+'月')}
   if(id==='yield-curve'){const all=['1M','3M','6M','9M','1Y','2Y','3Y','5Y','7Y','10Y','20Y','30Y'];count=int(6,12);names=all.slice(0,count)}
   cats('xAxis',names);
   if(id==='single-line'){const v=walk(count,num(.98,1.1),num(.001,.006),.012);setData(v);metric(v.at(-1).toFixed(3),'最新单位净值');}
   else if(id==='returns'||id==='multi-line'){s.forEach((item,i)=>{const v=walk(count,0,num(.04,.4)+i*.06,.9);setData(v,item)});metric(round(s[0].data.at(-1),2)+'%',s[0].name+'区间收益');}
   else if(id==='area-line'){const v=seq(count,i=>i===0?0:-num(.2,12,2));setData(v);metric(Math.min(...v)+'%','区间最大回撤');}
   else if(id==='price-band'){const lower=walk(count,num(11,16),.08,.4),spread=seq(count,()=>num(3,7)),actual=lower.map((v,i)=>round(v+spread[i]*num(.1,.9)));setData(lower,s[0]);setData(spread,s[1]);setData(actual,s[2]);metric(actual.at(-1)+'倍','最新估值');axis('yAxis')[0].min=Math.floor(Math.min(...lower)-1);}
   else if(id==='percent-area'){const rows=seq(count,()=>weights(s.length));s.forEach((item,j)=>setData(rows.map(row=>row[j]),item));metric(rows.at(-1)[0]+'%',names.at(-1)+s[0].name+'配置权重');}
   else if(id==='yield-curve'){let base=num(1.1,1.6);const v=seq(count,i=>round(base+i*.1+num(-.035,.035)));setData(v);metric(v.at(-1)+'%',names.at(-1)+'到期收益率');axis('yAxis')[0].min=round(base-.2,1);}
   else if(id==='step-line'){let value=int(20,70);const v=seq(count,i=>{if(i%2===0)value=int(20,75);return value});setData(v);metric(v.at(-1)+'%','当前股票仓位');}
   else {setData(seq(count,()=>num(6,70,1)),s[0]);const v=walk(count,num(.98,1.06),.004,.012);setData(v,s[1]);const y=axis('yAxis')[1];y.min=round(Math.min(...v)-.03,2);y.max=round(Math.max(...v)+.03,2);metric(v.at(-1).toFixed(3)+'元',names.at(-1)+'末单位净值');}
  }else if(['allocation','donut','treemap'].includes(id)){
   count=int(3,8);const names=(id==='treemap'?sectors:assets).slice(0,count),v=weights(count);setData(colorItems(names,v,id==='treemap'?'82':''));metric(v[0]+'%',names[0]+(id==='treemap'?'板块市值权重':'配置权重'));if(id!=='treemap')legend(names);
  }else if(id==='concentric'){
   count=int(2,4);const names=funds.slice(0,count);o.series=seq(count,i=>{const value=int(15,85),outer=84-i*(60/count),inner=outer-(60/count-4);return{...s[i%s.length],name:names[i],radius:[inner+'%',outer+'%'],data:[{name:names[i],value,itemStyle:{color:palette[i%palette.length]}},{name:'其他',value:100-value,itemStyle:{color:p.gridLine}}]}});metric(count+'组','股票仓位对照');legend(names);
  }else if(id==='gauge'){
   const value=int(48,98);s[1].data=[{value,name:'通过率'}];metric(value+'%','模拟复核通过率');
  }else if(id.startsWith('funnel-')){
   count=int(3,6);const stages=['访问产品','完成测评','提交申请','资料复核','审核通过','完成申购'].filter((_,i,a)=>i<count-1||i===a.length-1).slice(0,count);let value=int(800,12000);const values=seq(count,i=>{if(i)value=Math.max(1,Math.floor(value*num(.53,.88)));return value});
   if(s[0].type==='custom')setData(stages.map((name,i)=>[i,values[i],values[i+1]??values[i],name,palette[i%palette.length],p.ink,theme==='dark'?'#343235':'#f2f3f4',values[0],values[i-1]??values[0],count]));
   else {setData(colorItems(stages,values));s[0].max=values[0];s[0].min=id==='funnel-flat'?values.at(-1):0;if(id==='funnel-pointed'){const last=s[0].data.at(-1);last.label={position:'right',color:p.text,fontSize:12};last.labelLine={show:true,length:12,lineStyle:{color:p.ink}}}}
   metric(round(values.at(-1)/values[0]*100,1)+'%','访问至申购转化率 · 同批模拟客户');
  }else if(id==='boxplot'){
   count=int(3,9);const names=sectors.slice(0,count);cats('xAxis',names);setData(seq(count,()=>{const center=num(-1,4),q1=round(center-num(.5,2)),q3=round(center+num(.5,2));return[round(q1-num(1,4)),q1,center,q3,round(q3+num(1,4))]}));metric(count+'个','对比行业');
  }else if(id==='scatter'||id==='bubble'){
   count=int(8,32);setData(seq(count,()=>[num(2,22),num(-3,16),num(8,240,1)]));metric(count+'只',id==='bubble'?'气泡大小表示基金规模':'模拟基金数量');
  }else if(id==='radar'){
   count=int(4,7);const names=['成长','价值','质量','低波','流动性','红利','盈利'].slice(0,count);o.radar.indicator=names.map(name=>({name,max:100}));s[0].data=s[0].data.map(item=>({...item,value:seq(count,()=>int(25,95))}));metric(count+'项','组合风格维度');
  }else if(id==='market-heat'){
   count=int(4,8);const columns=int(5,12),names=sectors.slice(0,count);cats('xAxis',dates(columns));cats('yAxis',names);setData(names.flatMap((_,row)=>seq(columns,col=>[col,row,num(-3,3)])));metric(count+'行业',columns+'个交易日涨跌幅');frame.example='行业近'+columns+'日涨跌矩阵';
  }else if(id==='correlation'){
   count=int(3,7);const names=['A股','港股','债券','黄金','商品','美股','REITs'].slice(0,count);cats('xAxis',names);cats('yAxis',names);
   // Normalized factor vectors produce a symmetric positive semidefinite matrix.
   const vectors=seq(count,()=>seq(count+2,()=>num(-1,1,5)));const normalized=vectors.map(v=>{const norm=Math.hypot(...v);return v.map(x=>x/norm)});const cells=normalized.flatMap((v,row)=>normalized.map((other,col)=>[col,row,row===col?1:round(v.reduce((sum,x,i)=>sum+x*other[i],0)),p.text]));setData(cells);metric(count+'类','模拟资产相关性矩阵');frame.duration=280+(count-1)*72;
  }else if(id==='sankey'){
   count=int(2,5);const sources=['机构资金','个人资金'],targets=assets.slice(0,count),markets=['境内市场','海外市场'];const input=targets.map(()=>[int(5,40),int(5,30)]);const links=[];targets.forEach((target,i)=>{sources.forEach((source,j)=>links.push({source,target,value:input[i][j]}));const total=input[i][0]+input[i][1],overseas=int(1,total-1);links.push({source:target,target:markets[0],value:total-overseas},{source:target,target:markets[1],value:overseas})});const names=[...sources,...targets,...markets];s[0].data=names.map((name,i)=>({name,itemStyle:{color:palette[i%palette.length]},...(markets.includes(name)?{label:{position:'left'}}:{})}));s[0].links=links;metric(input.flat().reduce((a,b)=>a+b,0)+'亿','模拟组合资金总额');
  }else if(id==='word-cloud'){
   count=int(8,15);
   // Keep the staggered reference composition: a large central topic and smaller satellite words.
   const positions=s[0].data.slice(0,count);
   setData(positions.map(row=>{
    const size=round(row[3]*num(.9,1),1),frequency=Math.round(size*size/12);
    return[round(row[0]+num(-.65,.65),2),round(row[1]+num(-.65,.65),2),frequency,size,row[4],row[5]];
   }));
   metric(count+'个','模拟研报高频主题');
  }else if(id==='candles'||id==='candles-ma'){
   count=int(12,35);const x=dates(count);cats('xAxis',x);let last=num(20,100);const data=seq(count,()=>{const open=last,close=round(Math.max(.1,open+num(-2,2))),low=round(Math.max(.01,Math.min(open,close)-num(.1,1.8))),high=round(Math.max(open,close)+num(.1,1.8));last=close;return[open,close,low,high]});setData(data,s[0]);if(id==='candles'){setData(seq(count,i=>({value:num(6,90,1),itemStyle:{color:data[i][1]>=data[i][0]?p.up:p.down}})),s[1])}else setData(data.map((_,i)=>i<4?null:round(data.slice(i-4,i+1).reduce((sum,row)=>sum+row[1],0)/5)),s[1]);metric(last.toFixed(2)+'元','最新收盘价');
  }else if(id==='depth'){
   const half=int(4,9);count=half*2;const price=num(8,40),step=.02,x=seq(count,i=>(price+(i-half)*step).toFixed(2)),bid=seq(half,i=>int(20,100)*(half-i)),ask=seq(half,i=>int(20,100)*(i+1));bid.sort((a,b)=>b-a);ask.sort((a,b)=>a-b);cats('xAxis',x);setData([...bid,...Array(half).fill(null)],s[0]);setData([...Array(half).fill(null),...ask],s[1]);metric('0.02元','模拟最优买卖价差');
  }else if(id==='volume-profile'){
   count=int(6,14);const base=num(10,60),names=seq(count,i=>(base-i*.05).toFixed(2)),values=seq(count,()=>num(5,110,1)),index=values.indexOf(Math.max(...values));cats('yAxis',names);setData(values.map((value,i)=>({value,itemStyle:{color:i===index?palette[2]:p.blue,borderRadius:[0,3,3,0]}})));metric(names[index]+'元','成交量最高的价格档');
  }else throw new Error('缺少随机场景生成器：'+id);
  const context=pick(['稳健组合','均衡组合','成长组合','机构账户','投研观察']);
  frame.example=(frame.example||spec.example).replace('前五','')+' · '+context;
  frame.scene={seed,count,context};
  return frame;
 }
 window.SampleScenes={generate};
})();
