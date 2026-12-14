(function () {
  "use strict";

  const legacy = window.ChartLibrary;
  const themes = legacy.themes;
  const duration = 1000;
  const groups = [
    ["columns", "柱状图"], ["bars", "条形图"], ["trend", "折线走势图"], ["share", "饼状占比图"],
    ["funnel", "漏斗图"], ["analysis", "多维分析图"], ["trading", "行情交易"],
  ];
  const specs = {};
  const fixed = (v) => Number(v.toFixed(2));
  const months = Array.from({length: 12}, (_, i) => `${i + 1}月`);
  const sectors = ["科技", "医药", "消费", "金融", "能源", "工业"];
  const assets = ["股票", "债券", "现金", "其他"];
  const pc = ["xAxis.data", "横轴类目 · 日期或期限"];
  const sc = ["series[].data", "各系列数据数组 · 与类目按下标对齐"];
  const shareFields = [["series[].data[].name", "类别名称"], ["series[].data[].value", "类别权重 · 合计为 100 时与百分比一致"]];
  const candleFields = [["xAxis[].data", "日期或周期 · 上下图共用"], ["series[0].data", "[开盘, 收盘, 最低, 最高]，单位元"]];
  const c = (theme) => themes[theme];
  const colorsOf = (theme) => c(theme).allocation;

  function add(group, id, title, example, motion, fields, build, info = {}) {
    specs[id] = { group, id, title, example, motion, fields, build, duration, ...info };
  }

  function existing(group, id, title, motion, fields) {
    const spec = legacy.specs[id];
    add(group, id, title, spec.example, motion, fields, (theme, mode) => {
      const data = legacy.getData(id, mode ?? spec.initial, 0, theme);
      return {
        option: legacy.optionFor(id, data, {theme}), metric: legacy.metricFor(id, data),
        legend: legacy.legendFor(id, theme),
      };
    }, {note: spec.notes});
  }

  function gradient(color) {
    return {type:"linear", x:0, y:0, x2:0, y2:1, colorStops:[{offset:0,color:`${color}55`},{offset:1,color:`${color}00`}]};
  }

  function catAxis(data, theme, extras = {}) {
    return {type:"category", data, axisTick:{show:false}, axisLine:{lineStyle:{color:c(theme).gridLine}}, axisLabel:{color:c(theme).ink, hideOverlap:true}, ...extras};
  }

  function valAxis(theme, extras = {}) {
    return {type:"value", splitNumber:5, axisLabel:{color:c(theme).ink,hideOverlap:true}, splitLine:{lineStyle:{color:c(theme).gridLine,type:"dashed"}}, ...extras};
  }

  function cart(theme, xAxis, yAxis, series, extra = {}) {
    return {grid:{left:54,right:22,top:18,bottom:32}, xAxis,yAxis,series,tooltip:{trigger:"axis"},...extra};
  }

  function line(name, data, color, config = {}) {
    return {name,type:"line", data, showSymbol:false, symbolSize:6, lineStyle:{width:2.5}, color, ...config};
  }

  function bar(name, data, color, config = {}) {
    return {name,type:"bar", data, barMaxWidth:36, itemStyle:{color,borderRadius:[3,3,0,0]}, ...config};
  }

  function withInfo(option, value, label, legend = []) {
    return {option,metric:[value,label],legend};
  }

  function partLabels(labels, palette) {
    return labels.map((name,i)=>[name,palette[i % palette.length]]);
  }

  function shortDates(count) {
    return Array.from({length:count}, (_,i) => `11/${i + 1}`);
  }

  function seriesValue(index, rate, phase = 0) {
    return fixed(index * rate + Math.sin(index * .75 + phase) * 1.25 + Math.sin(index * 2.8 + phase) * .55);
  }

  existing("trend", "returns", "双折线图", "组合与基准两条线沿同一时间轴同步描绘。", [pc,["series[].data", "组合与基准累计收益率 · 12.68 表示 12.68%"]]);
  add("trend", "single-line", "单折线图", "组合净值走势", "折线从左向右描绘，当前净值随完整曲线呈现。", [pc,["series[0].data","净值数组 · 以 1.000 为基准"]], theme => {
    const p=c(theme), values=shortDates(22).map((_,i)=>Number((1 + seriesValue(i,.37)/100).toFixed(3)));
    return withInfo(cart(theme,catAxis(shortDates(values.length),theme,{boundaryGap:false}),valAxis(theme,{scale:true}),[line("单位净值",values,p.blue)]),values.at(-1).toFixed(3),"单位净值",[["单位净值",p.blue]]);
  });
  add("trend", "area-line", "面积折线图", "组合净值回撤", "回撤线与下方面积从左向右同步展开，零线保留作参照。", [pc,["series[0].data","回撤率数组 · 0 或负数"]], theme => {
    const p=c(theme), values=[0,-1.1,-2.2,-1.2,-2.8,-4.4,-3.6,-5.2,-6.8,-6,-4.2,-4.7,-3.1,-1.8,-2.4,-.9];
    return withInfo(cart(theme,catAxis(shortDates(values.length),theme,{boundaryGap:false,axisLine:{onZero:false,lineStyle:{color:p.gridLine}}}),valAxis(theme,{max:0,axisLabel:{color:p.ink,formatter:"{value}%"}}),[line("回撤率",values,p.blue,{areaStyle:{color:gradient(p.blue)}})]),"−6.8%","区间最大回撤",[["回撤率",p.blue]]);
  });
  add("trend", "multi-line", "多折线图", "不同组合收益对比", "三条曲线同速展开，便于比较斜率与交叉点。", [pc,sc], theme => {
    const names=["稳健组合","均衡组合","成长组合"], palette=colorsOf(theme), dates=shortDates(20);
    const series=names.map((name,i)=>line(name,dates.map((_,j)=>j===0?0:seriesValue(j,.26+i*.18,i*1.5)),palette[i]));
    return withInfo(cart(theme,catAxis(dates,theme,{boundaryGap:false}),valAxis(theme,{axisLabel:{color:c(theme).ink,formatter:"{value}%"}}),series),`${series.at(-1).data.at(-1).toFixed(1)}%`,"成长组合收益",partLabels(names,palette));
  });
  add("trend", "price-band", "参考区间带", "行业估值与历史区间", "估值线与历史区间由左向右展开，保留上沿与下沿之间的带状区域。", [pc,["series[0].data","历史估值下沿，单位倍"],["series[1].data","上沿与下沿的差值 · 与下沿堆叠"],["series[2].data","实际估值，单位倍"]], theme => {
    const p=c(theme), dates=shortDates(18), lower=dates.map((_,i)=>fixed(13+i*.13+Math.cos(i*.7))), spread=dates.map((_,i)=>fixed(5+Math.sin(i*.5))), actual=dates.map((_,i)=>fixed(lower[i]+2.5+Math.sin(i*1.15)*1.2));
    const s=[line("下沿",lower,"transparent",{stack:"band",silent:true,tooltip:{show:false},lineStyle:{opacity:0}}),line("区间带",spread,p.mint,{stack:"band",areaStyle:{color:`${p.mint}2e`},lineStyle:{opacity:0},tooltip:{show:false}}),line("估值",actual,p.blue)];
    return withInfo(cart(theme,catAxis(dates,theme,{boundaryGap:false}),valAxis(theme,{min:10,axisLabel:{color:p.ink,formatter:"{value}倍"}}),s),`${actual.at(-1).toFixed(1)}倍`,"最新估值",[["估值",p.blue],["参考区间",p.mint]]);
  });
  add("trend", "yield-curve", "标记折线图", "国债期限收益率", "曲线沿期限方向描绘，关键期限以标记点突出。", [["xAxis.data","剩余期限 · 如 1Y、5Y"],["series[0].data","各期限的到期收益率"]], theme => {
    const p=c(theme), values=[1.23,1.29,1.45,1.62,1.74,1.91,2.18,2.24];
    return withInfo(cart(theme,catAxis(["3M","6M","1Y","2Y","3Y","5Y","10Y","30Y"],theme,{boundaryGap:false}),valAxis(theme,{min:1,axisLabel:{color:p.ink,formatter:"{value}%"}}),[line("到期收益率",values,p.blue,{showSymbol:true,symbol:"circle",symbolSize:8})]),"2.18%","10 年期收益率",[["到期收益率",p.blue]]);
  });
  add("trend", "step-line", "阶梯折线图", "组合仓位调整", "折线依时间顺序揭示每次仓位跳变，横段保持实际持仓水平。", [pc,["series[0].data","各期仓位 · 百分比数值"]], theme => {
    const p=c(theme), values=[32,32,41,41,54,54,54,47,47,61,61,57];
    return withInfo(cart(theme,catAxis(months,theme,{boundaryGap:false}),valAxis(theme,{max:80,axisLabel:{color:p.ink,formatter:"{value}%"}}),[line("股票仓位",values,p.blue,{step:"end"})]),"57%","当前股票仓位",[["股票仓位",p.blue]]);
  });

  existing("bars", "flow", "正负柱状图", "流入、流出从同一零线向相反方向生长。", [pc,["series[0].data[].value","累计净流入 · 亿元，正数流入、负数流出"]]);
  add("bars","single-column","单列柱状图","各月成交金额","每根柱从横轴向上增长，对齐统一的金额刻度。",[pc,["series[0].data","月度成交额数组，单位亿元"]],theme=>{
    const p=c(theme), values=[29,41,38,36,57,51,63,49,59,72,67,74];
    return withInfo(cart(theme,catAxis(months,theme),valAxis(theme),[bar("成交额",values,p.blue)]),"74 亿","12 月成交额",[["成交金额（亿元）",p.blue]]);
  });
  add("bars","grouped-column","分组柱状图","行业营收与上年同期","每组的两根柱同步升起，保留组内与组间距离。",[pc,sc],theme=>{
    const p=c(theme), a=[62,37,51,65,44,47], b=[57,40,38,59,34,45];
    return withInfo(cart(theme,catAxis(sectors,theme),valAxis(theme),[bar("本期",a,p.blue),bar("同期",b,p.mint)]),"65 亿","本期金融行业营收",[["本期",p.blue],["上年同期",p.mint]]);
  });
  add("bars","stacked-column","堆叠柱状图","机构组合构成对比","各色分段沿同一柱体同步拉伸，逐步显现总额与内部分配。",[pc,["series[].data","每类资产金额 · 共用 stack 标识"]],theme=>{
    const p=colorsOf(theme), x=["组合 A","组合 B","组合 C","组合 D","组合 E"], values=[[38,44,61,45,51],[27,30,21,33,30],[15,17,9,10,13],[8,9,9,6,6]];
    return withInfo(cart(theme,catAxis(x,theme),valAxis(theme),assets.map((name,i)=>bar(name,values[i],p[i],{stack:"allocation",barMaxWidth:54,itemStyle:{color:p[i]}}))),"100 亿","组合 B 资产总额",partLabels(assets,p));
  });
  add("bars","ranking-bar","横向条形图","模拟基金前五重仓持仓权重","横条从左至右展开，排名与终值保持固定。",[["yAxis.data","按排名排列的名称"],["series[0].data","持仓比例，百分比数值"]],theme=>{
    const p=c(theme), names=["持仓 A","持仓 B","持仓 C","持仓 D","持仓 E"], weights=[18.6,15.2,11.9,9.4,7.1];
    return withInfo(cart(theme,valAxis(theme,{axisLabel:{color:p.ink,formatter:"{value}%"}}),catAxis(names,theme,{inverse:true}),[bar("持仓权重",weights,p.blue,{barMaxWidth:22,itemStyle:{color:p.blue,borderRadius:[0,4,4,0]}})],{grid:{left:71,right:28,top:16,bottom:33}}),"18.6%","第一大持仓",[["持仓权重",p.blue]]);
  });
  add("bars","allocation-stack","横向堆叠条","组合资产配置对照","每个组合的横条从左侧展开，分段颜色与资产类别保持对应。",[["yAxis.data","组合名称"],["series[].data","各类资产权重 · 每组总和 100"]],theme=>{
    const p=colorsOf(theme), values=[[48,31,65],[29,48,20],[15,13,9],[8,8,6]];
    return withInfo(cart(theme,valAxis(theme,{max:100,axisLabel:{color:c(theme).ink,formatter:"{value}%"}}),catAxis(["均衡","稳健","进取"],theme,{inverse:true}),assets.map((n,i)=>bar(n,values[i],p[i],{stack:"total",barMaxWidth:27,itemStyle:{color:p[i]}}))),"3 组","组合配置对照",partLabels(assets,p));
  });
  function intervalBars(theme, horizontal) {
    const p=c(theme);
    const names=horizontal?["国债","AAA 金融债","AA+ 城投债","AA 产业债","可转债"]:["科技 A","医药 B","消费 C","金融 D","工业 E"];
    const lows=horizontal?[2.1,2.5,3.2,3.8,2.9]:[98,86,112,78,93];
    const highs=horizontal?[2.8,3.4,4.1,5.2,4.7]:[128,109,145,101,122];
    const baseline=bar("基线",lows,"transparent",{stack:"range",silent:true,tooltip:{show:false},itemStyle:{color:"transparent"}});
    const ranges=bar(horizontal?"收益率区间":"目标价区间",highs.map((high,i)=>({value:fixed(high-lows[i]),low:lows[i],high,unit:horizontal?"%":" 元"})),p.blue,{stack:"range",barMaxWidth:horizontal?22:30,itemStyle:{color:p.blue,borderRadius:3}});
    const categories=catAxis(names,theme,horizontal?{inverse:true}:{});
    const values=valAxis(theme,{name:horizontal?"年化收益率（%）":"目标价（元）",nameTextStyle:{color:p.ink},...(horizontal?{max:6}:{} )});
    const option=cart(theme,horizontal?values:categories,horizontal?categories:values,[baseline,ranges],{grid:{left:horizontal?98:54,right:32,top:32,bottom:35},tooltip:{trigger:"axis",formatter:function(params){const point=params.find(item=>item.seriesName!=="基线");return point?point.name+"<br>"+point.seriesName+"："+point.data.low+"–"+point.data.high+point.data.unit:"";}}});
    return withInfo(option,horizontal?"3.8–5.2%":"112–145 元",horizontal?"AA 产业债模拟收益率区间":"消费 C 模拟目标价区间",[[horizontal?"收益率区间（%）":"目标价区间（元）",p.blue]]);
  }
  const rangeFields=[["series[0].data","透明基线 · 每项区间下限"],["series[1].data[].value","区间宽度 = 上限 − 下限"],["series[1].data[].low / high","区间上下限原始值，用于提示"]];
  add("bars","waterfall","区间柱状图","模拟研究覆盖标的目标价区间","每根浮动柱从区间下限向上展开至上限，不表示累计收益。",[["xAxis.data","模拟证券名称"],...rangeFields],theme=>intervalBars(theme,false));
  add("bars","grouped-bar","分组条形图","各行业融资余额同期对比","同一行业的两根横条从零基线向右同步展开，保留组间间距。",[["yAxis.data","行业名称"],["series[].data","本期与上年同期融资余额 · 亿元"]],theme=>{
    const p=c(theme), current=[186,142,128,215,96,112], prior=[158,137,119,192,102,97];
    return withInfo(cart(theme,valAxis(theme,{name:"亿元",nameTextStyle:{color:p.ink}}),catAxis(sectors,theme,{inverse:true}),[bar("本期",current,p.blue,{barMaxWidth:14}),bar("上年同期",prior,p.mint,{barMaxWidth:14})],{grid:{left:60,right:32,top:32,bottom:32}}),"215 亿","金融行业本期融资余额",[["本期",p.blue],["上年同期",p.mint]]);
  });
  add("bars","bidirectional-bar","双向条形图","行业主力资金流入与流出","两组横条从同一零线向左右两侧生长，流出用负数映射，刻度显示绝对金额。",[["yAxis.data","行业名称"],["series[0].data","资金流出 · 亿元，使用负数定位左侧"],["series[1].data","资金流入 · 亿元，使用正数定位右侧"]],theme=>{
    const p=c(theme), out=[-24,-16,-19,-31,-13,-18], inflow=[38,22,27,46,19,25];
    return withInfo(cart(theme,valAxis(theme,{min:-50,max:50,name:"亿元",nameTextStyle:{color:p.ink},axisLabel:{color:p.ink,formatter:function(value){return Math.abs(value);}}}),catAxis(sectors,theme,{inverse:true}),[bar("资金流出",out,p.down,{stack:"flow",barMaxWidth:22}),bar("资金流入",inflow,p.up,{stack:"flow",barMaxWidth:22})],{grid:{left:60,right:32,top:32,bottom:32}}),"+56 亿","六行业合计净流入",[["资金流出",p.down],["资金流入",p.up]]);
  });
  add("bars","range-bar","区间条形图","模拟债券年化收益率区间","横向浮动条从下限向右展开至上限，准确保留区间起点。",[["yAxis.data","模拟债券类别"],...rangeFields],theme=>intervalBars(theme,true));

  existing("share","allocation","饼图","从一个起始角沿圆周展开，扇区按权重占据对应角度。",shareFields);
  function ring(theme, radii, center, values, names, palette, extra = {}) {
    return {type:"pie",radius:radii,center,animationType:"expansion",startAngle:90,label:{show:false},
      itemStyle:{borderColor:c(theme).background,borderWidth:2},data:values.map((value,i)=>({name:names[i],value,itemStyle:{color:palette[i % palette.length]}})),...extra};
  }
  add("share","donut","组合环形图","组合持仓明细","用中心留空的环形环绕展开，比例标签随扇区显示。",shareFields,theme=>{
    const p=colorsOf(theme), s=ring(theme,["47%","80%"],["50%","50%"],[48,29,15,8],assets,p,{label:{show:true,formatter:"{b} {d}%",color:c(theme).text}});
    return withInfo({series:[s]},"48%","股票权重",partLabels(assets,p));
  });
  add("share","concentric","多层环形图","不同组合的股票仓位","同心环从同一个起始角沿圆周展开，使用同一百分比尺度。",[["series[].data[].value","各环的当前权重和剩余权重"],["series[].radius","各环内外半径"]],theme=>{
    const p=c(theme), names=["均衡 48%","稳健 31%","进取 65%"], radii=[["66%","81%"],["48%","62%"],["30%","44%"]], v=[48,31,65];
    const s=v.map((value,i)=>ring(theme,radii[i],["50%","50%"],[value,100-value],[names[i],"其他"],[p.allocation[i],p.gridLine],{name:names[i]}));
    return withInfo({series:s},"3 组","股票仓位对照",partLabels(names,p.allocation));
  });
  add("share","gauge","半环仪表图","模拟机构适当性复核通过率","绿色进度沿开口圆弧展开，居中百分比随进度显示，外圈细线保持固定。",[["series[1].data[0].value","通过率 · 0–100，82 表示 82%"],["series[1].data[0].name","中心指标名称 · 通过率"]],theme=>{
    const p=c(theme), green="#26bf79", base={type:"gauge",startAngle:200,endAngle:-20,center:["50%","56%"],min:0,max:100,pointer:{show:false},anchor:{show:false},axisTick:{show:false},splitLine:{show:false},axisLabel:{show:false}};
    const outline={...base,radius:"89%",silent:true,animation:false,axisLine:{lineStyle:{width:1.5,color:[[1,green]]}},detail:{show:false},title:{show:false},data:[{value:100}]};
    const progress={...base,radius:"84%",axisLine:{lineStyle:{width:26,color:[[1,theme==="dark"?"#343235":"#f2f3f4"]]}},progress:{show:true,width:26,roundCap:false,itemStyle:{color:green}},title:{show:true,offsetCenter:[0,"15%"],color:p.ink,fontSize:13},detail:{show:true,offsetCenter:[0,"-10%"],valueAnimation:true,formatter:function(value){return "{value|"+Math.round(value)+"}{unit|%}";},rich:{value:{fontSize:44,fontWeight:400,color:green},unit:{fontSize:21,color:green,padding:[13,0,0,1]}}},data:[{value:82,name:"通过率"}]};
    return withInfo({series:[outline,progress]},"82%","模拟复核通过率",[["已通过",green]]);
  });
  add("share","treemap","矩形树图","行业市值权重分布","每个方块以自身中心独立从 scale 0 放大到 1，同时开始，以相同的 cubicOut 缓动运行 600ms；全部完成后，标签再线性淡入 300ms。悬停轻微放大并提亮描边，数据更新平滑过渡，无下钻。",[["series[0].data[].id","稳定标识 · 更新前后保持一致"],["series[0].data[].name","行业名称"],["series[0].data[].value","行业市值权重 · 非负数"]],(theme,mode)=>{
    const p=c(theme), values=mode===1?[26,24,18,14,11,7]:[31,19,17,15,10,8];
    return withInfo({biTreemap:true,textStyle:{color:p.text},series:[{type:"treemap",breadcrumb:{show:false},roam:false,nodeClick:false,data:sectors.map((name,i)=>({id:name,name,value:values[i],itemStyle:{color:`${p.allocation[i%4]}82`}}))}]},`${values[0]}%`,"科技板块市值权重");
  },{duration:900,blockDuration:600,labelDuration:300});

  existing("trading","candles","K 线与成交量","蜡烛实体展开，下方成交量柱同步升起。",[...candleFields,["series[1].data","成交量 · 万手"]]);
  add("trading","candles-ma","K 线叠加均线","价格走势与 5 日均线","K 线实体展开，均线沿同一日期方向描绘。",[...candleFields,["series[1].data","按收盘价计算的 5 日简单移动均线"]],theme=>{
    const p=c(theme), data=legacy.getData("candles",0,0,theme), original=legacy.optionFor("candles",data,{theme});
    const close=data.ohlc.map(row=>row[1]);
    const ma=close.map((_,i)=>i<4?null:fixed(close.slice(i-4,i+1).reduce((a,b)=>a+b)/5));
    const x=catAxis(data.dates,theme), y=valAxis(theme,{scale:true});
    return withInfo(cart(theme,x,y,[original.series[0],line("MA5",ma,p.allocation[2])]),`${close.at(-1).toFixed(2)} 元`,"最新收盘",[["收涨",p.up],["收跌",p.down],["MA5",p.allocation[2]]]);
  });
  add("trading","depth","买卖盘深度图","累计买卖挂单量", "买盘与卖盘各自沿价格方向展开，保留价差与两侧累计深度。",[["xAxis.data","有序报价档位"],["series[].data","每个价格档的累计委托量 · 空档为 null"]],theme=>{
    const p=c(theme), x=["9.92","9.94","9.96","9.98","10.00","10.02","10.04","10.06","10.08","10.10"], bid=[410,320,242,151,59,null,null,null,null,null], ask=[null,null,null,null,null,52,146,227,346,440];
    return withInfo(cart(theme,catAxis(x,theme,{boundaryGap:false}),valAxis(theme),[line("买盘",bid,p.mint,{step:"end",areaStyle:{color:gradient(p.mint)}}),line("卖盘",ask,p.up,{step:"start",areaStyle:{color:gradient(p.up)}})]),"0.02 元","示例买卖价差",[["买盘（手）",p.mint],["卖盘（手）",p.up]]);
  });
  add("trading","volume-profile","成交量价格分布","价格档成交量分布", "按价格档排列的水平柱从左向右生长，突出成交密集价位。",[["yAxis.data","价格档 · 元"],["series[0].data","各价格档累计成交量 · 万手"]],theme=>{
    const p=c(theme), x=["10.20","10.15","10.10","10.05","10.00","9.95","9.90","9.85"], v=[22,36,58,91,75,42,27,13];
    const items=v.map((value,i)=>({value,itemStyle:{color:i===3?p.allocation[2]:p.blue,borderRadius:[0,3,3,0]}}));
    return withInfo(cart(theme,valAxis(theme),catAxis(x,theme,{inverse:true}),[bar("成交量",items,p.blue,{barMaxWidth:19})]),"10.05 元","成交量最高的价格档",[["成交量（万手）",p.blue],["成交密集价位",p.allocation[2]]]);
  });

  function matrix(theme, x, y, cells, min, max, palette, labeled = false) {
    const p=c(theme);
    return cart(theme,catAxis(x,theme),catAxis(y,theme,{inverse:true}),[{type:"heatmap",data:cells,itemStyle:{borderColor:p.background,borderWidth:2,borderRadius:3},label:{show:labeled,color:p.text,fontSize:11}}],{
      grid:{left:55,right:18,top:10,bottom:33},visualMap:{show:false,min,max,inRange:{color:palette}},tooltip:{trigger:"item"},
    });
  }
  add("matrix","market-heat","行业涨跌热力图","行业近两周涨跌矩阵","色格按时间方向渐显，正负收益使用同一色标。",[["xAxis.data / yAxis.data","日期与行业"],["series[0].data","[日期索引, 行业索引, 涨跌幅] · 百分比数值"]],theme=>{
    const p=c(theme), x=shortDates(10), cells=sectors.flatMap((_,i)=>x.map((__,j)=>[j,i,fixed(Math.sin(i*2.8+j*1.8)*3)]));
    return withInfo(matrix(theme,x,sectors,cells,-3,3,[p.down,p.background,p.up]),"±3%","色标范围",[["下跌",p.down],["上涨",p.up]]);
  },{mask:"across"});
  function correlationCell(params, api) {
    const column = api.value(0), row = api.value(1);
    const center = api.coord([column, row]);
    const size = api.size([1, 1]);
    const delay = row * 60 + column * 12;
    const enterAnimation = { duration: 280, delay, easing: "cubicOut" };
    return {
      type: "group",
      children: [
        {
          type: "rect",
          shape: { x: center[0] - size[0] / 2 + 1, y: center[1] - size[1] / 2 + 1, width: size[0] - 2, height: size[1] - 2, r: 3 },
          style: { fill: api.visual("color"), opacity: 1 },
          enterFrom: { style: { fill: "rgba(0,0,0,0)", opacity: 0 } },
          enterAnimation,
        },
        {
          type: "text",
          style: { x: center[0], y: center[1], text: String(api.value(2)), fill: api.value(3), font: '11px "PingFang SC", "Microsoft YaHei", sans-serif', align: "center", verticalAlign: "middle", opacity: 1 },
          enterFrom: { style: { opacity: 0 } },
          enterAnimation,
          silent: true,
        },
      ],
    };
  }
  add("matrix","correlation","相关性矩阵","多资产相关系数","逐行淡入并从透明插值到目标色，数字同步浮现。每格 280ms、ease-out，行间隔 60ms，列间隔 12ms。",[["xAxis.data / yAxis.data","相同顺序的资产类别"],["series[0].data","[列索引, 行索引, 相关系数, 文字颜色] · 系数 −1 到 1"]],theme=>{
    const p=c(theme), names=["A 股","港股","债券","黄金","商品"], v=[[1,.71,-.24,.13,.39],[.71,1,-.16,.18,.31],[-.24,-.16,1,.04,-.28],[.13,.18,.04,1,.33],[.39,.31,-.28,.33,1]];
    const cells=v.flatMap((row,i)=>row.map((value,j)=>[j,i,value,p.text]));
    const option=matrix(theme,names,names,cells,-1,1,[`${p.up}95`,p.background,`${p.blue}95`],true);
    option.visualMap.dimension=2;
    option.series=[{type:"custom",renderItem:correlationCell,data:cells,encode:{x:0,y:1,tooltip:2},animationDuration:280,animationEasing:"cubicOut"}];
    return withInfo(option,"−1 ～ 1","相关系数区间",[["负相关",p.up],["正相关",p.blue]]);
  },{duration:568,cellDuration:280,rowDelay:60,columnDelay:12,renderItem:correlationCell});
  function riskScatter(theme, bubbles) {
    const p=c(theme), data=Array.from({length:16},(_,i)=>[fixed(3+i*.75+Math.sin(i*1.11)*1.5),fixed(1+i*.38+Math.cos(i*2.15)*2.1),18+(i*31)%127]);
    const s={type:"scatter",name:"基金",data,itemStyle:{color:`${p.blue}b8`},symbolSize:bubbles?function size(point){return 7+2.25*Math.sqrt(point[2]);}:11};
    return cart(theme,valAxis(theme,{name:"波动率 %",nameTextStyle:{color:p.ink},nameLocation:"middle",nameGap:21}),valAxis(theme,{name:"收益率 %",nameTextStyle:{color:p.ink}}),[s],{grid:{left:52,right:20,top:25,bottom:49},tooltip:{trigger:"item"}});
  }
  add("stats","scatter","风险收益散点图","基金风险与收益分布","数据点在既定坐标位置由小到大出现。",[["series[0].data","[年化波动率 %, 年化收益率 %, 规模亿元] · 散点大小固定"]],theme=>withInfo(riskScatter(theme,false),"16 只","模拟基金数量",[["基金",c(theme).blue]]));
  add("stats","bubble","市值气泡图","基金风险、收益与规模","气泡在实际坐标位置原地放大，最终面积随规模增加。",[["series[0].data","[年化波动率 %, 年化收益率 %, 规模亿元]"],["series[0].symbolSize","将规模换算为气泡直径"]],theme=>withInfo(riskScatter(theme,true),"16 只","气泡大小表示基金规模",[["基金",c(theme).blue]]));
  add("stats","boxplot","箱线图","行业收益率分布","各行业箱体从中位数向上下四分位展开，须线同步出现。",[["xAxis.data","行业名称"],["series[0].data","[最小值, Q1, 中位数, Q3, 最大值] · %"]],theme=>{
    const p=c(theme), d=[[-4,-1,2,4,9],[-3,0,1.5,3.3,6],[-2.5,-.5,2.5,4.4,8],[-2,1,2.2,4.3,7],[-5,-1,1,4.1,8.1],[-3,-.5,2,3.8,6.7]];
    const option=cart(theme,catAxis(sectors,theme),valAxis(theme,{axisLabel:{color:p.ink,formatter:"{value}%"}}),[{type:"boxplot",name:"收益分布",boxWidth:[12,24],data:d,itemStyle:{color:`${p.blue}42`,borderColor:p.blue,borderWidth:1.7}}]);
    return withInfo(option,"6 个","对比行业",[["收益率分布",p.blue]]);
  });
  add("stats","radar","多指标雷达图","组合风格对比","数据面自中心显现，维度轴使用同一个分值范围。",[["radar.indicator","维度名称及最大值"],["series[0].data[].value","按维度顺序排列的分值"]],theme=>{
    const p=c(theme), names=["成长","价值","质量","低波","流动性"], v=[[80,56,74,48,83],[64,72,62,78,65]];
    const option={radar:{radius:"78%",indicator:names.map(name=>({name,max:100})),axisName:{color:p.ink},axisLine:{lineStyle:{color:p.gridLine}},splitLine:{lineStyle:{color:p.gridLine}},splitArea:{show:false}},series:[{type:"radar",data:v.map((value,i)=>({name:`组合 ${i===0?"A":"B"}`,value,itemStyle:{color:p.allocation[i]},lineStyle:{color:p.allocation[i]},areaStyle:{color:`${p.allocation[i]}40`}}))}]};
    return withInfo(option,"5 项","组合风格维度",partLabels(["组合 A","组合 B"],p.allocation));
  },{mask:"center"});

  add("trend","percent-area","百分比堆叠面积图","模拟组合资产配置月度变化","各资产面积从左向右同步展开，每期占比合计 100%，保留同一比例尺度。",[pc,["series[].data","各月资产权重 · 非负百分比，每月合计 100"],["series[].stack","同一堆叠分组标识"]],theme=>{
    const palette=colorsOf(theme), names=["股票","债券","现金"], values=[[42,45,47,44,48,51,54,50,52,56,58,60],[40,38,36,40,37,35,33,36,34,32,30,28],[18,17,17,16,15,14,13,14,14,12,12,12]];
    const series=names.map((name,i)=>line(name,values[i],palette[i],{stack:"percent",areaStyle:{color:palette[i],opacity:.36},lineStyle:{width:1.5}}));
    return withInfo(cart(theme,catAxis(months,theme,{boundaryGap:false}),valAxis(theme,{min:0,max:100,axisLabel:{color:c(theme).ink,formatter:"{value}%"}}),series),"60%","12 月股票配置权重",partLabels(names,palette));
  });
  add("trend","line-column","折柱图","模拟基金月度申购额与期末净值","申购额柱从零线升起，净值折线沿月份从左向右描绘，分别使用金额和净值坐标轴。",[pc,["series[0].data","月度申购金额 · 亿元，左轴"],["series[1].data","月末单位净值 · 元，右轴"],["series[1].yAxisIndex","1 · 折线关联右侧净值轴"]],theme=>{
    const p=c(theme), amount=[12,18,15,23,21,28,26,32,29,35,38,42],nav=[1.01,1.025,1.018,1.04,1.052,1.061,1.055,1.079,1.088,1.104,1.12,1.137];
    const axes=[valAxis(theme,{name:"申购额（亿元）",nameTextStyle:{color:p.ink}}),valAxis(theme,{name:"单位净值（元）",nameTextStyle:{color:p.ink},min:.95,max:1.2,splitLine:{show:false},axisLabel:{color:p.ink,formatter:function(value){return value.toFixed(2);}}})];
    return withInfo(cart(theme,catAxis(months,theme),axes,[bar("申购额",amount,p.blue),line("单位净值",nav,p.mint,{yAxisIndex:1,showSymbol:true})],{grid:{left:58,right:58,top:32,bottom:32}}),"1.137 元","12 月末单位净值",[["申购额（亿元）",p.blue],["单位净值（元）",p.mint]]);
  });

  const funnelStages = ["访问产品", "完成测评", "提交申请", "审核通过", "完成申购"];
  const funnelValues = [10000, 7600, 5200, 3900, 2800];
  const funnelFields = [["series[0].data[].name", "申购流程阶段名称 · 按业务顺序排列"], ["series[0].data[].value", "各阶段模拟客户数 · 同一批客户、逐步递减"]];
  function conversionColumn(params,api) {
    const i=api.value(0), value=api.value(1), next=api.value(2), name=api.value(3), color=api.value(4), ink=api.value(5), rest=api.value(6), max=api.value(7);
    const width=api.getWidth(), height=api.getHeight(), count=Number(api.value(9))||5, step=(width-40)/count, bw=Math.min(72,step*.55), x=20+(step-bw)/2+i*step, bottom=height-35, plot=height-65, y=bottom-plot*value/max;
    const children=[];
    if(i<count-1) {
      const nx=x+step, ny=bottom-plot*next/max;
      children.push({type:"polygon",shape:{points:[[x+bw,y],[nx,ny],[nx,bottom],[x+bw,bottom]]},style:{fill:color,opacity:.14},enterFrom:{style:{opacity:0}}});
      children.push({type:"text",x:(x+bw+nx)/2,y:bottom-plot*.2,style:{text:(100*next/value).toFixed(1)+"%",fill:ink,fontSize:11,align:"center",verticalAlign:"middle"},enterFrom:{style:{opacity:0}}});
    }
    children.push({type:"rect",shape:{x,y:bottom-plot,width:bw,height:plot},style:{fill:rest}});
    children.push({type:"rect",shape:{x,y,width:bw,height:bottom-y},style:{fill:color},enterFrom:{shape:{y:bottom,height:0}}});
    children.push({type:"text",x:x+bw/2,y:12,style:{text:Number(value).toLocaleString(),fill:ink,fontSize:12,align:"center",verticalAlign:"middle"}});
    children.push({type:"text",x:x+bw/2,y:bottom+17,style:{text:name,fill:ink,fontSize:11,align:"center",verticalAlign:"middle"}});
    return {type:"group",children};
  }
  function conversionSlope(params,api) {
    const i=api.value(0), value=api.value(1), next=api.value(2), name=api.value(3), color=api.value(4), ink=api.value(5), max=api.value(7);
    const width=api.getWidth(), height=api.getHeight(), count=Number(api.value(9))||5, step=(width-40)/count, x=20+i*step, bottom=height-35, plot=height-78;
    const y=bottom-plot*value/max, ny=bottom-plot*next/max;
    const children=[{type:"polygon",shape:{points:[[x,y],[x+step,ny],[x+step,bottom],[x,bottom]]},style:{fill:color,stroke:"transparent"}},{type:"text",x:x+step/2,y:bottom+17,style:{text:name,fill:ink,fontSize:11,align:"center",verticalAlign:"middle"}}];
    if(i>0)children.push({type:"text",x:x+5,y:y-13,style:{text:"转化率 "+(100*value/api.value(8)).toFixed(1)+"%",fill:ink,fontSize:10,align:"left",verticalAlign:"middle"}});
    return {type:"group",children};
  }
  function funnelFrame(theme, shape) {
    const p=c(theme), palette=colorsOf(theme);
    const horizontal=shape==="horizontal";
    const data=funnelStages.map((name,i)=>({name,value:funnelValues[i],itemStyle:{color:palette[i%palette.length]}}));
    if(shape==="pointed" || horizontal) {
      data[data.length-1].label={position:horizontal?"bottom":"right",color:p.text,fontSize:12};
      data[data.length-1].labelLine={show:true,length:12,lineStyle:{color:p.ink}};
    }
    let option;
    if(shape==="column" || horizontal) {
      const rows=funnelStages.map((stage,i)=>[i,funnelValues[i],funnelValues[i+1]??funnelValues[i],stage,palette[i%palette.length],p.ink,theme==="dark"?"#343235":"#f2f3f4",funnelValues[0],funnelValues[i-1]??funnelValues[0],funnelStages.length]);
      option={tooltip:{trigger:"item",formatter:function(params){return params.data[3]+"："+params.data[1].toLocaleString()+" 人（模拟）";}},series:[{type:"custom",coordinateSystem:"none",renderItem:horizontal?conversionSlope:conversionColumn,dimensions:["index","customers","next","stage","color","textColor","remainder","maximum","prior","stageCount"],data:rows,encode:{tooltip:1}}]};
    } else {
      option={tooltip:{trigger:"item",formatter:"{b}：{c} 人"},series:[{type:"funnel",orient:horizontal?"horizontal":"vertical",sort:"descending",funnelAlign:"center",min:shape==="flat"?funnelValues.at(-1):0,max:10000,minSize:shape==="flat"?"28%":"0%",maxSize:"100%",left:horizontal?"5%":"19%",right:horizontal?"5%":"19%",top:horizontal?24:12,bottom:horizontal?24:12,gap:shape==="flat"?0:3,label:{show:true,position:"inside",color:"#fff",fontSize:12,formatter:horizontal?"{b}\n{c} 人":"{b}  {c} 人"},labelLine:{show:false},itemStyle:{borderWidth:0},data}]};
    }
    return withInfo(option,"28%","访问至申购转化率 · 模拟同批客户");
  }
  for(const [id,title,shape,motion] of [
    ["funnel-flat","平底漏斗图","flat","各阶段从上至下依次显现，末级保留平底宽度，阶段数值由面积宽度表示。"],
    ["funnel-pointed","尖底漏斗图","pointed","各阶段由上向下展开，漏斗末级收束为尖底，完整显示转化链路。"],
    ["funnel-column","柱形漏斗图","column","竖柱从共同底线升起，半透明衔接带连接相邻阶段，标注逐级转化率。"],
    ["funnel-horizontal","横向漏斗图","horizontal","底部对齐的斜坡分段从左至右揭示，阶段边界标注相邻转化率。"]
  ]) add("funnel",id,title,"模拟基金申购客户转化",motion,shape==="column"||shape==="horizontal"?[["series[0].data","[阶段序号, 人数, 下阶段人数, 阶段名, 颜色, 文字色, 剩余背景, 初始人数, 上阶段人数]"],["series[0].renderItem","自定义竖柱衔接或底部对齐斜坡 · 转化率 = 下阶段 / 上阶段"]]:funnelFields,theme=>funnelFrame(theme,shape),shape==="column"?{}:{mask:shape==="horizontal"?"across":"down"});

  add("analysis","sankey","桑基图","模拟资金来源、资产配置与市场流向","节点位置保持固定，资金带由左向右揭示，带宽对应流转金额。",[["series[0].data[].name","资金来源或资产节点名称"],["series[0].links[]","{source, target, value} · 流转金额，单位亿元"]],theme=>{
    const p=c(theme), palette=colorsOf(theme), names=["机构资金","个人资金","股票资产","债券资产","现金资产","境内市场","海外市场"];
    const links=[{source:"机构资金",target:"股票资产",value:35},{source:"机构资金",target:"债券资产",value:20},{source:"机构资金",target:"现金资产",value:5},{source:"个人资金",target:"股票资产",value:20},{source:"个人资金",target:"债券资产",value:10},{source:"个人资金",target:"现金资产",value:10},{source:"股票资产",target:"境内市场",value:40},{source:"股票资产",target:"海外市场",value:15},{source:"债券资产",target:"境内市场",value:25},{source:"债券资产",target:"海外市场",value:5},{source:"现金资产",target:"境内市场",value:15}];
    const series={type:"sankey",left:12,right:76,top:16,bottom:16,nodeWidth:9,nodeGap:22,draggable:false,layoutIterations:0,label:{color:p.ink,fontSize:12},lineStyle:{color:"source",opacity:theme==="dark"?.22:.16,curveness:.5},data:names.map((name,i)=>({name,itemStyle:{color:palette[i%palette.length]},...(i>4?{label:{position:"left"}}:{})})),links};
    return withInfo({tooltip:{trigger:"item"},series:[series]},"100 亿","模拟组合资金总额",[["资金流转（亿元）",p.blue]]);
  },{mask:"across"});
  function wordCell(params,api) {
    const scale=Math.min(api.getWidth()/720,api.getHeight()/280);
    return {type:"text",x:api.getWidth()*api.value(0)/100,y:api.getHeight()*api.value(1)/100,style:{text:api.value(4),fill:api.value(5),fontSize:api.value(3)*scale,fontFamily:'"PingFang SC", "Microsoft YaHei", sans-serif',fontWeight:500,align:"center",verticalAlign:"middle",opacity:1},enterFrom:{style:{opacity:0}},enterAnimation:{duration:360,delay:params.dataIndex*35,easing:"cubicOut"}};
  }
  add("analysis","word-cloud","词云","模拟研报主题词频","词语在固定排布位置依次淡入，字号对应词频，保持文字可读且互不遮挡。",[["series[0].data","[横向位置%, 纵向位置%, 词频, 字号, 主题词, 颜色]"],["series[0].renderItem","原生 ECharts 自定义文字渲染 · 不依赖外部词云插件"]],theme=>{
    const palette=colorsOf(theme), words=[[50,45,126,40,"人工智能"],[24,26,94,29,"高股息"],[77,28,88,28,"新能源"],[25,65,80,27,"半导体"],[77,62,76,28,"算力"],[51,75,65,25,"消费复苏"],[51,18,61,26,"债券"],[16,45,53,21,"金融科技"],[85,45,47,20,"创新药"],[13,84,39,19,"储能"],[32,89,36,18,"机器人"],[73,85,32,18,"出海"],[89,83,29,16,"黄金"],[10,14,24,16,"红利"],[90,12,21,16,"低波"]];
    return withInfo({tooltip:{trigger:"item",formatter:function(params){return params.data[4]+"："+params.data[2]+" 次（模拟词频）";}},series:[{type:"custom",coordinateSystem:"none",renderItem:wordCell,data:words.map((row,i)=>[...row,palette[i%palette.length]]),dimensions:["x","y","frequency","fontSize","word","color"],encode:{tooltip:2}}]},"15 个","模拟研报高频主题");
  });

  // Explicit presentation order shared by the gallery and downloadable skill.
  const columnOrder = ["single-column", "grouped-column", "stacked-column", "flow", "waterfall"];
  const barOrder = ["ranking-bar", "grouped-bar", "allocation-stack", "bidirectional-bar", "range-bar"];
  columnOrder.forEach(id => { specs[id].group = "columns"; });
  barOrder.forEach(id => { specs[id].group = "bars"; });
  const trendOrder = ["single-line", "returns", "multi-line", "area-line", "price-band", "percent-area", "yield-curve", "step-line", "line-column"];
  const shareOrder = ["allocation", "donut", "concentric", "gauge", "treemap"];
  const funnelOrder = ["funnel-flat", "funnel-pointed", "funnel-column", "funnel-horizontal"];
  const analysisOrder = ["market-heat", "correlation", "boxplot", "bubble", "scatter", "sankey", "radar", "word-cloud"];
  analysisOrder.forEach(id => { specs[id].group = "analysis"; });
  specs.treemap.group = "share";
  specs["price-band"].group = "trend";
  specs["market-heat"].title = "热力图";
  specs.correlation.title = "相关性矩阵图";
  specs.bubble.title = "气泡图";
  specs.scatter.title = "散点图";
  specs.candles.title = "K线与成交量";
  specs["candles-ma"].title = "K线叠加均线图";
  specs["volume-profile"].title = "成交价格分布图";
  const tradingOrder = ["candles", "candles-ma", "depth", "volume-profile"];
  const mainOrder = [...columnOrder, ...barOrder, ...trendOrder, ...shareOrder, ...funnelOrder, ...analysisOrder, ...tradingOrder];
  const remaining = Object.keys(specs).filter(id => !mainOrder.includes(id));
  const ordered = [...mainOrder, ...remaining].map(id => [id, specs[id]]);
  Object.keys(specs).forEach(id => { delete specs[id]; });
  ordered.forEach(([id, spec]) => { specs[id] = spec; });

  function prepare(id, theme, mode, reduce = false, sceneSeed = 0) {
    const spec=specs[id], p=c(theme);
    let frame=spec.build(theme,mode);
    if(sceneSeed) frame=window.SampleScenes.generate(id,theme,sceneSeed,frame,p,spec);
    const frameDuration=frame.duration??spec.duration;
    const option={...frame.option,backgroundColor:"transparent",animation:!reduce&&!spec.mask,animationDuration:frameDuration,
      animationEasing:"cubicInOut",animationDelay:0,animationDurationUpdate:0,animationDelayUpdate:0,
      tooltip:{trigger:"item",confine:true,backgroundColor:p.background,borderColor:p.border,textStyle:{color:p.text},...frame.option.tooltip,transitionDuration:0}};
    option.series=option.series.map(series=>({...series,silent:series.silent??false,emphasis:{...series.emphasis,disabled:true}}));
    return {...frame,option,duration:frameDuration};
  }

  function metricParts(value) {
    const text = String(value).replace(/[\u066a\ufe6a\uff05]/g, "%").replace(/(\d)\s+(?=[%A-Za-z\u4e00-\u9fff])/g, "$1");
    return text.endsWith("%") ? [text.slice(0, -1), "%"] : [text, ""];
  }

  window.MotionCatalog={groups,specs,themes,prepare,metricParts};
})();
