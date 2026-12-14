(function(){
 const rows=[
 ['navigation','导航',[
 ['Tabs','标签页','活动指示条沿标签平滑移动，内容淡入。','tabs',300],['BackTop','返回顶部','滚动容器平滑返回顶部，按钮按下轻微缩放。','slide',400]]],
 ['display','展示',[
 ['Collapse','折叠面板','内容高度平滑展开，箭头同步旋转。','expand',300]]],
 ['input','输入',[
 ['FloatingPanel','浮动面板','面板在低、中、高三个吸附位置平滑切换。','slide',320],['Cascader','级联选择器','切换级别时，底部指示线平滑移动。','slide',280],['DateTimePicker','时间选择器','时间列跟手滑动，带刻度顿挫和阻尼吸附；支持震感（需设备支持）。','slide',260],['Picker','选择器','按住跟手滑动，刻度顿挫与惯性阻尼吸附；支持震感（需设备支持）。','slide',280]]],
 ['operation','操作',[
 ['Fab','悬浮按钮','高亮主按钮展开融合菜单，支持子操作拖动与弹簧回落。','slide',280],['Filter','筛选器','默认收起，展开时顶部固定；切换类别直接显示不同内容，选项状态分别保留。','expand',280],['SwipeCell','滑动操作','同一行可向左或向右拖动，分别露出两侧操作区，点击操作后平滑复位。','slide',280],['Switch','开关','滑块连续平移，轨道颜色同步变化。','tabs',220]]],
 ['feedback','反馈',[
 ['ActionSheet','动作面板','点击功能按钮后面板从下方滑入，固定位置不跳动。','slide',300],['Dialog','对话框','点击功能按钮打开对话框，支持五种样式，面板缩放淡入。','scale',260],['Loading','加载','页面顶部进度线从左向右循环滑动，点击预览可重新播放。','rotate',800],['Message','消息通知','点击出通知：向下滑入淡入280ms；点击收起通知：向上滑出淡出200ms。位移48px，无缩放、回弹及过冲。','slide',280],['Popover','气泡弹出框','气泡锚定功能按钮上方，支持关闭、多行查看和长操作按钮。','scale',200],['Popup','弹出层','支持顶部、左侧、中间、底部和右侧弹出，背景与弹框使用统一层级配色。','slide',650]]]
 ];
 const spriteGroup={id:'component-sprite-ui',title:'SpriteUI组件',tab:'component'};
 const items=rows.flatMap(([group,_title,list])=>list.map(([en,cn,motion,effect,duration])=>({id:'ui-'+en.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase(),title:en+' '+cn,original:en,aliases:[en,cn],family:'control-'+en.toLowerCase(),kind:en.toLowerCase(),group:spriteGroup.id,tab:spriteGroup.tab,spriteUI:true,motion,effect,duration,trigger:['input','operation'].includes(group)?'点击、输入、选择或拖动控件':'点击控件或「重播」体验',fields:[['duration',duration+'ms · 动效时长'],['easing','cubic-bezier(.22,.8,.25,1)'],['state / value','由控件事件更新的状态，见示例代码'],['markup','控件结构与文案，见控件示例']]})));
 const previewOrder=[
  'Switch','Fab','Loading','Popover','Filter','Tabs','SwipeCell','Message','Collapse',
  'BackTop','Picker','DateTimePicker','Cascader','Dialog','ActionSheet','FloatingPanel','Popup',
 ];
 const previewRank=new Map(previewOrder.map((name,index)=>[name,index]));
 items.sort((a,b)=>(previewRank.get(a.original)??Infinity)-(previewRank.get(b.original)??Infinity));
 const message=items.find(i=>i.kind==='message');message.fields=[['入场','280ms · 向下48px · Ease Out'],['停留','保持展示，点击收起通知后退场'],['退场','200ms · 向上48px · Ease In'],['尺寸与布局','固定尺寸、绝对定位，无缩放、回弹、过冲']];
 const old=window.InteractionCatalog;
 window.InteractionCatalog={groups:[...old.groups,spriteGroup],items:[...old.items,...items]};
})();
