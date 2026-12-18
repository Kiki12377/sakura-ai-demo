const $=x=>document.querySelector(x),html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let d,page=0,j=localStorage.j==='1',session=localStorage.s||crypto.randomUUID(),selected,cat='',query='',flow=0,version=3,failed=false,runIndex=-1
localStorage.s=session
const l=(a,b)=>j?b:a
const names=()=>l('项目概览|客服体验|知识库|Agent 工作流|工具与接口|Prompt 管理|测试评估|数据运营|项目文档','プロジェクト|接客デモ|ナレッジ|ワークフロー|ツール・API|プロンプト|テスト評価|データ分析|資料').split('|')
const paths=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M21 11a9 9 0 1 1-17 4L3 21l6-2 M8 10h8m-8 4h4 M12 2a9 9 0 0 1 9 9','M12 6Q8 3 2 4v15q5-1 10 2 5-3 10-2V4q-6-1-10 2v15','M3 3h7v6H3z M14 15h7v6h-7z M6 9v9h8 M10 6h8v9','M7 7l-5 5 5 5m10-10 5 5-5 5M14 3l-4 18','M4 5h16v14H4z M7 9l3 3-3 3m6 0h4','M8 4H4v17h16V4h-4 M8 2h8v5H8z M8 13l3 3 5-5','M4 20V10m7 10V4m7 16v-7','M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6m-6 4h5','M3 12h18m-7-7 7 7-7 7','M3 10a9 9 0 1 1 2 8M3 4v6h6','M4 12h16M12 4v16']
const icon=i=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[i]}"/></svg>`
const logo=`<svg width="35" height="35" viewBox="0 0 40 40">${Array.from({length:5},(_,i)=>`<path transform="rotate(${72*i} 20 20)" fill="#dc829c" d="M20 18Q6 7 17 1L20 5L23 1Q34 7 20 18"/>`).join('')}</svg>`
const btn=(a,t,c='')=>`<button type="button" data-a="${a}" class="${c}">${t}</button>`
const tag=t=>`<small>${html(t)}</small>`
const box=(t,b)=>`<section><h3>${t}</h3>${b}</section>`
const table=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.split('|').map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table>${rows.length?'':empty()}</div>`
const empty=()=>'<p>'+l('暂无数据','データなし')+'</p>'
const pre=x=>'<pre>'+html(typeof x==='string'?x:JSON.stringify(x,null,2))+'</pre>'
const modal=x=>{$('dialog').innerHTML=btn('close','×','close')+x;$('dialog').showModal()}
async function api(op,b={}){
 if(window.sakuraDemo)return window.sakuraDemo({op,...b})
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...b})})
 if(!r.ok)throw Error(l('请求失败，请刷新后重试','エラー。再読み込みしてください'))
 return r.json()
}
window.onunhandledrejection=e=>alert(e.reason.message)
const percent=a=>a.length?Math.round(1000*a.filter(Boolean).length/a.length)/10+'%':'—'
const count=a=>Object.entries(a.reduce((m,k)=>{m[k]=(m[k]||0)+1;return m},Object.create(null))).sort((a,b)=>b[1]-a[1])
function bars(a){return count(a).slice(0,7).map(([k,n])=>`<div class="bar"><span>${html(k)}</span><i><b style="width:${n/a.length*100}%"></b></i>${n}</div>`).join('')||empty()}
const labels=()=>l(d.flows,['FAQ','注文・配送','返品','苦情','引き継ぎ'])
const nodeNames=()=>l(d.nodes,'入力 安全確認 意図分類 抽出 条件判定 検索・ツール 生成 検査 応答・転送 記録'.split(' '))
const latest=()=>d.runs.findLast(r=>r.version===3&&r.results.length===d.cases.length)?.results||[]
function metrics(){
 const a=d.logs,r=latest(),h=a.filter(t=>t.intent==='FAQ'||t.intent==='未知'),test='JP · V3',logs='Chat'
 return [
 [l('咨询总量','問い合わせ'),a.length||'—','Σ turns',logs],
 [l('意图准确率','意図正解率'),percent(r.map(c=>c.intent===c.classified)),'intent = expected / N',test],
 [l('知识命中率','検索ヒット率'),percent(h.map(t=>t.hits.length)),'hits / (FAQ + unknown)',logs],
 [l('回答正确率','回答正解率'),percent(r.map(c=>c.actual.includes(c.expect))),'expected fragment / N',test],
 [l('自动解决率','自動解決率'),percent(a.map(t=>['answered','ineligible'].includes(t.status))),'(answered + ineligible) / turns',logs],
 [l('转人工率','転送率'),percent(a.map(t=>t.status==='handoff')),'handoff / turns',logs],
 [l('平均响应','平均応答'),a.length?(a.reduce((s,t)=>s+t.ms,0)/a.length).toFixed(2)+' ms':'—','Σ ms / turns',logs],
 [l('异常处理成功率','例外処理成功率'),percent(r.filter(c=>c.flag!=='ok').map(c=>c.ok)),'passed exceptions / exceptions',test],
 [l('用户满意度','満足度'),percent(a.filter(t=>t.rate).map(t=>t.rate===1)),'positive / rated',logs]]
}
function dashboard(){
 const r=latest(),p=r.filter(c=>c.ok).length,pc=r.length?p/r.length*100:0
 return `<div class="intro"><div><h2>Sakura Living</h2><p>${l('日本跨境家居电商 · 日语智能客服实施项目','越境EC・インテリアショップ向け日本語サポート')}　${tag(l('模拟客户','架空企業'))}</p></div>${btn('nav1',l('体验客服','接客デモ')+icon(9),'primary')}</div>
 <section class="stats">${[0,2,4,6].map(i=>{const [k,v]=metrics()[i];return `<div>${k}<strong>${v}</strong><em>${l('本地对话','ローカル会話')}</em></div>`}).join('')}</section>
 <div class="grid">${box(l('回归测试','回帰テスト')+btn('nav6',l('查看评估','詳細')+' ↗','link'),`<div class="ringrow"><div class="ring" style="--p:${pc}%"><div><strong>${percent(r.map(c=>c.ok))}</strong>${l('通过率','合格率')}</div></div><div>V3　/　${l('离线规则','ルール')}<h2>${r.length?p+' / '+r.length:l('暂无数据','データなし')}</h2><p>${l('验收目标 ≥ 95%','目標 ≥ 95%')}</p></div></div>`)}
 ${box(l('知识库覆盖','ナレッジ構成')+btn('nav2',l('管理知识','編集')+' ↗','link'),`<div class="coverage">${count(d.kb.filter(k=>k.active).map(k=>k.cat)).map(([k,n])=>`<div>${k}<b>${n}</b></div>`).join('')}</div>`)}</div>
 ${box(l('服务架构','サービス構成'),`<div class="arch">${[1,3,2,4,7].map((n,i)=>btn('nav'+n,icon(n)+names()[n],'plain')).join(' → ')}</div><p>${l('针对重复咨询、夜间空档与培训成本，统一日语口径。常见问题自助解答，订单先核验，退款由人工审核，未解决问题进入运营复盘。','夜間・反復対応と教育負担を軽減。FAQを標準化し、注文は本人確認、返金は有人審査、未解決案件は分析へ。')}</p>`)}
 ${box(l('实施进度与交付','導入状況'),`<p>${l('需求分析 → 页面设计 → 模拟数据 → 工作流 → 风控 → 评估 → 本地验收 → 交付资料','要件 → 設計 → データ → フロー → 安全対策 → 評価 → 検証 → 資料')}</p>${d.kb.length} KB　·　5 flows　·　${d.cases.length} tests　·　${d.docs.length} docs　·　${l('真实模型联调待验证','実モデル未検証')}`)}`
}
const scenarios=['送料はいくらですか','白磁マグの在庫は？','注文を確認したい','荷物どこ？','返品したい','割れて届きました','クーポンある？','最悪！','担当者をお願いします','SL1001 2468','はい','いいえ']
function path(t){
 const info=t?[t.input,t.status==='blocked'?t.flag:'pass',[t.intent,t.emotion],t.params,[labels()[t.flow],t.flag],{hits:t.hits,tools:t.tools},t.a,t.mode==='LLM'?'0 / 1 ✓':t.quality,{status:t.status,answer:t.a},t.time]:[]
 return nodeNames().map((n,i)=>`<details class="node ${t&&(i!==5||t.tools.length||t.hits.length||t.flag==='miss')?'on':''}"><summary>${i+1}　${n}　${t?tag([t.input,t.status==='blocked'?t.flag:'pass',t.intent,t.params.verified?'verified':'—',labels()[t.flow],t.source||t.tools.map(x=>x.name).join(',')||'—',t.mode,t.mode==='LLM'?'candidate':t.quality,t.status,t.ms+' ms'][i]):''}</summary>${pre({in:(i===5?[t?.input,t?.params]:i===4?[t?.intent,t?.params]:info[i-1])||t?.input||'—',out:info[i]||'—'})}</details>`).join('')
}
function chat(){
 const logs=d.logs.filter(t=>t.session===session),t=logs.find(x=>x.id===selected)||logs.at(-1)
 return `<div class="grid chat">${box(logo+'Sakura Living'+btn('new',icon(11)+l('新对话','新規'),'link'),`<div id="thread"><div class="bubble">いらっしゃいませ。Sakura Livingでございます。本日はどのようなご用件でしょうか。</div>${logs.map(t=>`<div class="bubble mine">${html(t.input)}</div><div class="bubble">${html(t.a)}</div><div>${btn('trace'+t.id,(t.source||t.status)+' · '+t.ms+' ms','link')}${[1,-1].map(n=>btn('rate'+n+':'+t.id,n===1?'役立った':'不十分',t.rate===n?'active':'link')).join('')}</div>`).join('')}</div>
 <p>Demo　SL1001 / 2468　·　SL1002 / 2469　·　個人情報は入力しないでください</p><div class="chips">${scenarios.map((s,i)=>btn('ask'+i,s)).join('')}</div>
 <form id="send"><input required maxlength="500" autocomplete="off" placeholder="お問い合わせ内容をご入力ください"><button class="primary">送信 ${icon(9)}</button></form>`)}
 ${box(l('执行记录','実行ログ')+btn('nav3',l('工作流','フロー')+' ↗','link'),t?path(t):empty())}</div>`
}
function knowledge(){
 return box(l('知识条目','記事')+' · '+d.kb.length+btn('edit',icon(11)+l('新增','追加'),'primary'),`<div class="row"><input id="query" placeholder="${l('搜索问题、关键词或 ID','検索')}" value="${html(query)}"><select id="cat"><option value="">${l('全部分类','全分類')}</option>${opts(d.categories,cat)}</select>${btn('search',l('检索测试','検索テスト'))}</div><div id="list">${list()}</div>`)
}
const opts=(a,s)=>a.map(x=>`<option ${x===s?'selected':''}>${html(x)}</option>`).join('')
function list(){return table(l('ID|分类|问题|版本|状态|操作','ID|分類|質問|版|状態|操作'),d.kb.filter(k=>(!cat||cat===k.cat)&&JSON.stringify(k).toLowerCase().includes(query.toLowerCase())).map(k=>[k.id,k.cat,html(k.q),'v'+k.version,tag(k.active?'ON':'OFF'),btn('edit'+k.id,l('编辑','編集'),'link')+btn('toggle'+k.id,k.active?l('停用','停止'):l('启用','有効化'),'link')]))}
function edit(k){modal(`<h2>${k?.id||'New knowledge'}</h2><form id="save" data-id="${k?.id||''}"><select name="cat">${opts(d.categories,k?.cat)}</select>${['q','a','cn','keys','scope','date'].map((f,i)=>`<label>${l(['日语问题','标准答案','中文说明','关键词（逗号分隔）','适用条件','生效日期'],['質問','回答','中国語','キーワード','適用条件','開始日'])[i]}${i===1?`<textarea required name="a">${html(k?.a)}</textarea>`:`<input required name="${f}" type="${i===5?'date':'text'}" value="${html(k?.[f]??(i===5?new Date().toISOString().slice(0,10):''))}">`}</label>`).join('')}<button class="primary">${l('保存','保存')}</button></form>`)}
function workflows(){
 const t=d.logs.find(x=>x.id===selected&&x.flow===flow)||d.logs.findLast(x=>x.flow===flow)
 return box(l('业务分支','分岐'),labels().map((n,i)=>btn('flow'+i,n,i===flow?'active':'')).join(''))+
 `<div class="grid">${box(labels()[flow]+' · '+(t?t.time:l('未执行','未実行')),path(t))}${box(l('分支条件','分岐条件'),pre(['FAQ → KB → top score → source / conflict','SL + PIN → verify → order → tracking','verify → ≤ 7 days + unused + ≤ ¥10,000 → confirm → ticket','damage / anger → apology → ticket','miss / human / repeat → handoff'][flow])+btn('nav1',l('体验客服','接客デモ'),'primary')+(t?pre(t):''))}</div>`
}
function tools(){
 return box(l('模拟数据库','デモDB'),['Products','Orders','Shipping','Customers','Refunds','Tickets'].map((n,i)=>tag(n+' '+d.counts[i])).join(' ')+pre('product(name) · order(SL, PIN) · tracking(SL, PIN)\neligibility(order) → request(はい) → ticket / handoff')+scenarios.slice(1,6).map((x,i)=>btn('ask'+(i+1),x)).join('')+
 ['products','tickets','refunds'].map(k=>`<details><summary>${k}</summary>${pre(d[k])}</details>`).join(''))+
 box(l('风险策略 · 每轮记录 flag','リスク管理 · flag'),table(l('Flag|触发|策略|日语示例|转接','Flag|条件（中文）|対策（中文）|応答例|転送'),d.risks.map(([f,c,s,a,h])=>[f,c,s,a,h?'✓':'—'])))
}
function promptPage(){
 return box('Prompt · '+l('在线候选选择','オンライン候補選択'),[1,2,3].map(v=>btn('ver'+v,'V'+v,v===version?'active':'')).join('')+
 pre(d.changes[version-1])+table(l('类型|提示词','種類|指示'),d.prompts.map(([k,x],i)=>[l(k,['システム','意図','知識','敬語','感情','転送','検査'][i]),x]))+
 '<p>'+l('线上仅 V3 使用七段组合提示词筛选 FAQ 话术。以下只测离线配套策略，未测模型效果。','オンラインはV3のFAQ候補選択のみ。下表はルール評価であり、モデルは未検証です。')+'</p>'+
 table(l('版本|问题 / 修改原因|离线回归','版|課題と変更|ルール評価'),d.changes.map((x,i)=>{const r=d.runs.findLast(r=>r.version===i+1&&r.results.length===d.cases.length);return ['V'+(i+1),['基準版 · 完全一致','表記揺れ → 同義語','競合・反復 → 転送'][i],r?percent(r.results.map(c=>c.ok)):'—']}))+btn('compare',l('运行三版对比','3版を評価'),'primary'))
}
function tests(){
 const r=d.runs.at(runIndex),a=r?.results||d.cases,b=a.filter(x=>x.ok===false)
 return box(l('日语回归测试','日本語回帰テスト')+' · '+d.cases.length+btn('batch',l('批量运行 V3','一括実行 V3'),'primary'),`<div class="row"><select id="history">${d.runs.map((x,i)=>`<option value="${i}" ${x===r?'selected':''}>V${x.version} · ${x.time} · ${x.results.filter(c=>c.ok).length}/${x.results.length}</option>`).reverse().join('')}</select>${btn('fail',l('仅失败','失敗のみ')+' '+b.length,failed?'active':'')}${b.length?btn('retry',l('失败复测 V3','再試行 V3')):''}</div>
 ${table(l('用例|输入|预期|实际|结果|详情','ID|入力|期待値|実測|判定|詳細'),(failed?b:a).map(c=>[c.id+'<br>'+c.scene,c.q,c.intent+' · '+c.status+'<br>'+c.expect,html(c.actual||'—'),tag(c.ok===undefined?'—':c.ok?'PASS':'FAIL'),btn('case'+c.id,'↗')]))}`)
}
function analytics(){
 const a=d.logs
 return box(l('指标口径','集計方法'),table(l('指标|实测|公式|来源','指標|実測|式|取得元'),metrics()))+
 `<div class="grid">${box(l('高频咨询','頻出質問'),bars(a.map(t=>t.input)))}${box(l('未解决分布','未解決'),bars(a.filter(t=>!['answered','ineligible'].includes(t.status)).map(t=>t.flag==='ok'?t.status:t.flag)))}</div>`+
 box(l('待补充知识','追加候補'),bars(a.filter(t=>['miss','conflict'].includes(t.flag)||t.rate===-1).map(t=>t.input))+btn('nav2',names()[2])+btn('nav6',names()[6]))+
 box(l('对话记录','会話履歴'),table('Time · UTC|Input|Flag|Status|Trace',a.slice().reverse().map(t=>[t.time,html(t.input),t.flag,t.status,btn('open'+t.id,'↗')])))
}
function draw(){
 document.documentElement.lang=j?'ja':'zh'
 $('aside').innerHTML=`<div class="brand">${logo}Sakura AI</div><p>${l('工作空间','ワークスペース')}</p>${names().map((n,i)=>(i===5?'<p>'+l('评估与管理','評価と管理')+'</p>':'')+btn('nav'+i,icon(i)+n,i===page?'active':'')).join('')}<footer>${btn('reset',icon(10)+l('重置演示数据','初期化'))}</footer>`
 $('header').innerHTML=`<b>${names()[page]}</b><div>${tag(window.sakuraDemo?l('公开演示 · 本页存储','デモ · タブ内保存'):d.enabled?l('在线 · FAQ 选句','オンライン · FAQ'):l('离线 · 本地规则','オフライン · ルール'))} ${btn('lang',j?'中文':'日本語')}</div>`
 $('article').innerHTML=[dashboard,chat,knowledge,workflows,tools,promptPage,tests,analytics,()=>box(names()[8],d.docs.map((f,i)=>btn('doc'+i,icon(8)+html(f),'file')).join(''))][page]()
 if($('#thread'))$('#thread').scrollTop=$('#thread').scrollHeight
}
async function send(q){
 if(!q.trim()||document.body.inert)return
 document.body.inert=true
 try{d=await api('chat',{q,session});page=1;selected=null;draw();$('#send input').focus()}finally{document.body.inert=false}
}
document.onsubmit=async e=>{
 e.preventDefault()
 if(e.target.id==='send')return send($('#send input').value)
 const k=d.kb.find(x=>x.id===e.target.dataset.id)
 d=await api('save',{k:{active:true,...k,...Object.fromEntries(new FormData(e.target))}})
 $('dialog').close();query=cat='';draw()
}
document.oninput=e=>{if(e.target.id==='query'){query=e.target.value;$('#list').innerHTML=list()}}
document.onchange=e=>{
 if(e.target.id==='cat'){cat=e.target.value;draw()}
 if(e.target.id==='history'){runIndex=+e.target.value;failed=false;draw()}
}
document.onclick=async e=>{
 const action=e.target.closest('[data-a]')?.dataset.a
 if(!action)return
 const [,a,x]=action.match(/^(trace|open|[a-z]+)(.*)$/)
 const k=d.kb.find(k=>k.id===x)
 switch(a){
 case 'close':return $('dialog').close()
 case 'nav':page=+x;window.scrollTo(0,0);if(page===3)flow=(d.logs.find(t=>t.id===selected)||d.logs.findLast(t=>t.session===session))?.flow??0;break
 case 'lang':j=!j;localStorage.j=+j;break
 case 'edit':return edit(k)
 case 'toggle':d=await api('save',{k:{...k,active:!k.active}});break
 case 'search':{const r=await api('search',{q:query});return modal('<h2>'+html(query)+'</h2>'+ (r.length?r.map(k=>pre(k.id+' · '+k.score+'\n'+k.q+'\n'+k.a)).join(''):empty()))}
 case 'ask':return send(scenarios[x])
 case 'new':session=localStorage.s=crypto.randomUUID();selected=null;break
 case 'open':session=localStorage.s=d.logs.find(t=>t.id===x).session;page=1;selected=x;break
 case 'trace':selected=x;break
 case 'rate':{const [rate,id]=x.split(':');d=await api('rate',{rate:+rate,id});break}
 case 'flow':flow=+x;selected=null;break
 case 'ver':version=+x;break
 case 'batch':case 'compare':case 'retry':
 d=await api('test',{versions:a==='compare'?[1,2,3]:[3],only:a==='retry'?d.runs.at(runIndex).results.filter(c=>!c.ok).map(c=>c.id):undefined});runIndex=-1;failed=false;break
 case 'fail':failed=!failed;break
 case 'case':return modal(pre((d.runs.at(runIndex)?.results||d.cases).find(c=>c.id===x))+btn('single'+x,l('单条复测','再試行')))
 case 'single':d=await api('test',{versions:[3],only:[x]});$('dialog').close();failed=false;runIndex=-1;break
 case 'doc':return modal(pre(await api('doc',{file:d.docs[x]})))
 case 'reset':if(!confirm(l('恢复初始知识与模拟数据，并清除全部对话、工单变更和测试历史？','全履歴と変更を消去して初期化しますか？')))return
 d=await api('reset');page=0;runIndex=-1;query=cat='';failed=false;break
 }
 draw()
}
d=await api('data');draw()
