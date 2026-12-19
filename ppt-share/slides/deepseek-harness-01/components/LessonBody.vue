<script setup>
import {computed} from 'vue'
const props=defineProps({info:Object,step:Number,lines:Object,src:Function})
const emit=defineEmits(['seek','show'])
const v=computed(()=>props.info.view), n=computed(()=>props.step), L=props.lines
const levels=[47,50,53,55,61]
const questionGroups=[[[121,122],[123,124],[125,126,127,128,129],[130,131,132,133,134,135]],[[136,137,138,139],[141,142,143],[144,145],[146,147],[148,149]]]
const tools=['skill','web_search','pwsh']
const invoke=[[204,295],[205,206],[207,208]]
const raw= L[112].split(/(?=\{ "type": "tool-call")/)
const issues=computed(()=>questionGroups[props.info.group])
const split=computed(()=>L[63].split(/ (?=其次，|最后，|这部分会)/))
const seg=L[281].split(' ')
const parts=[seg[0],seg.slice(1,3).join(' '),seg.slice(3).join(' ')]
const modules=L[358].split(' - ')
const topRows=[['Qwen3-30B-A3B-Instruct-2507',69,16],['Qwen3.6-35B-A3B',52,8],['DeepSeek-V4-Flash-0731',30,5]]
const levelsText=[[48,49],[51],[54],[56],[62]]
const sample={
 224:"const surface = events.filter(event => {\n  return [\n    'system/message', 'developer/message',\n    'user/message', 'assistant/message', 'tool/result'\n  ].includes(event.type)\n})",
 279:"const messages = [\n  systemPrompt,\n  ...需要压缩的历史消息,\n  {\n    role: 'user',\n    content: '请将上述对话整理成结构化摘要……'\n  }\n]\nconst summary = await llm.generate({\n  messages, tools: 原来的工具定义\n})",
 361:"while (true) {\n  const response = await llm.generate(messages)\n  if (!response.toolCalls.length) {\n    return response.text\n  }\n  const results = await executeTools(response.toolCalls)\n  messages.push(response, ...results)\n}",
 364:"while (true) {\n  await loadSkills()\n  await injectTime()\n  await injectWorkspaceContext()\n  await checkCompaction()\n  await prepareTools()\n  const response = await llm.generate(messages)\n  await recordUsage()\n  await saveLog()\n  for (const tool of response.toolCalls) {\n    await checkPermission(tool)\n    await checkSandbox(tool)\n    await executeTool(tool)\n  }\n  // 越来越多的业务逻辑……\n}"
}
function rows(s){return s.split('\n')}
function show(i){emit('show',i)}
</script>
<template>
<div class="lesson">
  <div v-if="v==='levels'" class="pair">
    <div class="stack levels"><button v-for="(k,i) in levels" :key="k" class="rule" :class="{sel:n===i}" @click="emit('seek',i)"><b>{{L[k].slice(0,2)}}</b>{{L[k].slice(3)}}</button></div>
    <div class="stack" :key="n"><p v-if="n===0" class="lead">{{L[45]}}</p><p v-for="j in levelsText[n]" :key="j" :class="j===48?'sky big':'copy'">{{L[j]}}</p></div>
  </div>
  <div v-else-if="v==='feature'" :class="info.wide?'feature wide':'feature'">
    <div :key="n" class="feature-copy"><p v-for="id in info.steps[n]" :key="id">{{L[id]}}</p></div>
    <button class="art" @click="show(info.images[0])"><img :src="src(info.images[0])" :alt="info.title"/></button>
  </div>
  <div v-else-if="v==='depth'" class="stack depth">
    <p class="gold lead">{{L[62]}}</p>
    <p :key="n" class="copy">{{split[n]}}</p>
    <button v-if="n<2" class="art" @click="show(3)"><img :src="src(3)" :alt="info.title"/></button>
    <p v-else class="muted">{{split[3]}}</p>
  </div>
  <div v-else-if="v==='gallery'" class="gallery" :class="{single:!info.labels}">
    <div v-for="(id,i) in info.images" :key="id">
      <p v-if="info.labels">{{info.labels[i]}}</p>
      <button class="art" @click="show(id)"><img :src="src(id)" :alt="info.labels?.[i] || info.title"/></button>
    </div>
  </div>
  <div v-else-if="v==='choice'" class="stack">
    <p class="lead">{{L[79]}}</p><p class="copy">{{L[81]}}</p>
    <div class="duo"><button v-for="(j,i) in [82,84]" :key="j" @click="emit('seek',i+1)" :class="{'selected':n===i+1}"><b class="big">{{L[j]}}</b><p v-if="n>=i+1">{{L[j+1]}}</p></button></div>
  </div>
  <div v-else-if="v==='calls'" class="feature">
    <div class="stack"><p class="copy">{{L[109]}}</p>
     <button class="rule" v-for="(k,i) in tools" :key="k" :class="{sel:n===i+1}" @click="emit('seek',i+1)"><b>0{{i+1}}</b>{{k}}</button>
    </div>
    <button class="art" @click="show(10)"><img :src="src(10)" alt="工具调用"/></button>
  </div>
  <div v-else-if="v==='raw'" class="raw">
   <nav><button v-for="(s,i) in ['reasoning',...tools]" :key="s" :class="{sel:n===i}" @click="emit('seek',i)">{{s}}</button></nav>
   <pre :key="n" @wheel.stop>{{raw[n]}}</pre>
  </div>
  <div v-else-if="v==='beat'" class="stack" :key="n">
   <p v-for="(id,i) in info.steps[n]" :key="id" :class="[i?'copy muted':'big',n===2?'gold':'']">{{L[id]}}</p>
  </div>
  <div v-else-if="v==='issues'" class="stack issues">
    <button v-for="([q,...answers],i) in issues" :key="q" class="rule" :class="{sel:n===i}" @click="emit('seek',i)">
      <span>{{L[q]}}</span><span class="reply" v-show="n===i">{{answers.map(t=>L[t]).join('　')}}</span>
    </button>
  </div>
  <div v-else-if="v==='chapter'" class="stack chapter">
    <p class="copy" v-if="info.start===282">{{L[283]}}</p>
    <p v-if="info.start===282" class="muted">{{L[284]}}</p>
    <button v-for="(id,i) in info.items" :key="id" @click="emit('seek',i)" class="rule" :class="{sel:i===n}"><b>0{{i+1}}</b>{{L[id]}}</button>
    <p class="muted" v-if="info.start===150">{{L[154]}}</p>
  </div>
  <div v-else-if="v==='memory'" class="feature">
   <div class="stack"><p class="sky">{{L[157]}}</p><p class="lead">{{L[158]}}</p><p v-if="n<2" class="muted">{{L[159]}}</p>
     <p v-for="id in [160,161]" v-show="n>0" :key="id">{{L[id]}}</p>
   </div>
   <div class="stack" v-if="n===2"><p>{{L[162]}}</p><button class="art" style="height:275px" @click="show(11)"><img :src="src(11)" alt="上下文长度与模型表现"/></button></div>
   <p v-else class="big gold">1M</p>
  </div>
  <div v-else-if="v==='benchmark'" class="stack bench">
    <p class="copy">{{L[170].slice(L[170].indexOf('使用1000'))}}</p>
    <div class="benchrow muted"><span></span><span>bad case 数</span><span>逻辑错误数</span></div>
    <div class="benchrow" v-for="(a,i) in topRows" :key="a[0]" :class="{dim:i>n}">
      <button @click="emit('seek',i)">{{a[0]}}</button>
      <div v-for="j in [1,2]" :key="j"><i :style="{width:(i>n?0:a[j]*3.2)+'px',background:j===1?'var(--sky)':'var(--gold)'}"></i>{{a[j]}}</div>
    </div>
    <p class="green" v-if="n===2">{{L[167]}}　{{L[168]}}</p>
  </div>
  <div v-else-if="v==='quote'" class="stack">
    <p v-for="i in info.items" :class="L[i].length<60?'big':'lead'" :key="i">{{L[i]}}</p>
    <div class="links-small" v-if="info.links"><a v-for="a in info.links" :href="a[1]" :key="a[1]" target="_blank" rel="noreferrer">{{a[0]}}</a></div>
  </div>
  <div v-else-if="v==='goals'" class="stack">
    <div class="duo">
      <button v-for="(id,i) in [174,175]" :key="id" :class="{selected:n===i}" @click="emit('seek',i)"><b class="big">{{L[id].split('：')[0]}}</b><p>{{L[id].split('：')[1]}}</p></button>
    </div>
    <p v-if="n===2" class="gold lead">{{L[177]}}</p><p v-else>{{L[176]}}</p>
  </div>
  <div v-else-if="v==='terms'" class="stack terms">
    <button class="rule" v-for="(id,i) in [181,182,183]" :class="{sel:n===i}" :key="id" @click="emit('seek',i)"><span>{{L[id].split(' => ')[0]}}</span><span>{{L[id].split(' => ')[1]}}</span></button>
    <p class="muted" :key="n">{{['Session Event Log　会话事件日志　记录发生过什么','Session Surface　会话的有序投影　记录当前应该使用哪些事件构建模型历史，以及它们的排列顺序','deriveMessages()　Message[]'][n]}}</p>
  </div>
  <div v-else-if="v==='invoke'" class="stack invoke">
    <nav><button v-for="(ids,i) in invoke" :key="i" :class="{sel:i===n}" @click="emit('seek',i)">{{L[ids[0]]}}</button></nav>
    <pre :key="n">{{L[invoke[n][1]]}}</pre>
    <p v-if="n===2" class="muted">{{L[209]}}</p>
  </div>
  <div v-else-if="v==='code'" class="stack">
    <template v-if="n===0"><p class="lead">{{L[info.caption]}}</p><pre class="code">{{sample[info.code]}}</pre></template>
    <div v-else class="prompt" @wheel.stop>{{L[280].split(' ## ').join('\n\n## ')}}</div>
  </div>
  <div v-else-if="v==='recap'" class="stack">
    <button class="rule line" v-for="(s,i) in parts" :key="s" :class="{sel:i===n}" @click="emit('seek',i)">{{s}}</button>
  </div>
  <div v-else-if="v==='whatis'" class="stack">
    <p class="lead">{{L[289]}}</p>
    <button class="rule" v-for="([q,id],i) in [[290,291],[293,294],[296,297]]" :key="q" @click="emit('seek',i)" :class="{sel:n===i}"><span style="width:520px">{{L[q]}}</span><span>{{L[id]}}</span></button>
    <pre class="code-tiny" :key="n">{{L[[292,295,298][n]]}}</pre>
  </div>
  <div v-else-if="v==='references'" class="references">
   <a v-for="[title,href,cover] in info.links" :key="href" :href="href" :class="{illustrated:cover}" target="_blank" rel="noreferrer">
    <img v-if="cover" :src="src(cover)" alt=""/>
    <span>{{title}}<i aria-hidden="true">↗</i></span>
   </a>
  </div>
  <div v-else-if="v==='links'" class="links">
   <div class="stack">
    <strong v-if="info.hero" class="gold lead">{{L[324]}}　{{L[325]}}</strong>
    <a v-for="(a,i) in info.links" :key="a[1]" :href="a[1]" target="_blank" rel="noreferrer"><span>{{a[0]}}</span><i>↗</i></a>
   </div>
  </div>
  <div v-else-if="v==='modules'" class="stack modules">
    <button v-for="i in 3" class="rule" :class="{sel:n===i-1}" :key="i" @click="emit('seek',i-1)">
       <span v-for="a in modules.slice(i*3-3,i*3)" :key="a">{{a}}</span>
    </button>
  </div>
  <div v-else-if="v==='compare'" class="compare">
    <div v-for="(id,i) in [361,364]" :key="id" :class="{dim:n!==i}" @click="emit('seek',i)">
     <p :class="{gold:n===i}">{{L[id-1]}}</p>
     <pre><span v-for="(a,j) in rows(sample[id])" :key="j" :class="{green:i && n && /await/.test(a) && !a.includes('llm.generate')}">{{a}}</span></pre>
    </div>
  </div>
  <div v-else-if="v==='answer'" class="stack">
    <p class="lead">{{L[366].split('。')[1]}}</p>
    <p class="big gold" v-if="n" style="font-size:38px">{{L[367]}}</p>
  </div>
  <div v-else-if="v==='closing'" class="stack">
    <div class="duo"><div v-for="id in [378,381]" :key="id"><b class="lead sky">{{L[id]}}</b><p v-for="i in (id===378?2:3)" :key="i">{{L[id+i]}}</p></div></div>
    <p class="lead">{{L[377]}}</p>
  </div>
</div>
</template>
<style scoped>
.lesson {height:100%;width:100%}
.lesson p {font-size:26px;line-height:1.63}
.lesson .big {font-size:40px;font-weight:600;line-height:1.55;text-wrap:balance}
.lesson .lead {font-size:33px;line-height:1.6;text-wrap:balance}
.lesson .copy {font-size:28px;line-height:1.67}
.stack {display:flex;flex-direction:column;justify-content:center;gap:22px;height:100%}
.lesson .stack>p,.lesson .feature-copy,.lesson pre,.lesson .reply {animation:reading .32s ease-out both}
@keyframes reading{from{opacity:.1;transform:translateY(9px)}to{opacity:1;transform:none}}
.pair,.feature,.gallery,.duo,.compare {display:grid;grid-template-columns:1fr 1fr;gap:52px;height:100%;align-items:center}
.pair {grid-template-columns:360px 1fr;gap:60px}
.lesson .rule {border-top:1px solid var(--line);display:flex;align-items:center;gap:34px;width:100%;text-align:left;min-height:78px;padding:12px 0;color:var(--muted);font-size:30px;line-height:1.4}
.lesson .rule b {font:25px Consolas,monospace;color:var(--sky)}
.lesson .sel,.lesson button.selected,.lesson .rule.sel b {color:var(--gold)}
.lesson .levels,.lesson .issues,.lesson .chapter,.lesson .terms {gap:0}
.lesson .chapter .rule {min-height:96px;font-size:36px}
.lesson .chapter p {margin:8px 0 16px}
.lesson .feature {grid-template-columns:1fr 1fr}
.lesson .feature-copy p {font-size:30px;line-height:1.72}
.lesson .feature.wide {display:flex;gap:24px;flex-direction:column-reverse;justify-content:center}
.lesson .feature.wide .art {width:100%;height:270px}.feature.wide .feature-copy{min-height:127px;width:100%}
.lesson .feature.wide p {font-size:26px;line-height:1.58;text-wrap:pretty}
.lesson .art {display:flex;align-items:center;justify-content:center;width:100%;height:470px;cursor:zoom-in;border:0}
.lesson .art img {display:block;object-fit:contain;width:100%;height:100%;max-height:100%;max-width:100%}
.lesson .depth .art {height:216px}
.gallery {gap:22px;grid-template-columns:repeat(2,minmax(0,1fr))}
.gallery .art {height:415px}
.gallery.single {display:block}
.gallery.single .art {height:474px}
.gallery p {font-size:23px;color:var(--sky);margin-bottom:10px}
.duo {height:225px;align-items:stretch}
.lesson .duo>* {text-align:left;border-top:1px solid #506073;padding:22px 0;display:flex;gap:8px;flex-direction:column}
.lesson .duo p {color:var(--ink);line-height:1.52}
.lesson .issues .rule {font-size:24px;min-height:78px;padding:13px 0}
.issues .rule>span:first-child {max-width:720px}
.issues .reply {margin-left:auto;width:410px;font-size:22px;color:var(--green)}
.lesson .terms .rule {min-height:107px;font-size:27px}
.lesson .terms .rule>span:first-child {width:198px;font:30px Consolas,monospace}
.lesson .terms p {font-size:22px;margin-top:26px}
.lesson .bench {gap:14px}
.benchrow {display:grid;grid-template-columns:490px 340px 250px;gap:35px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}
.benchrow i {display:block;height:19px;transition:width .48s ease}
.benchrow>div {display:flex;gap:17px;align-items:center}
.benchrow button {text-align:left}
.benchrow.muted {font-size:21px}
.lesson .dim {opacity:.4}
.lesson nav {display:flex;gap:46px;border-bottom:1px solid var(--line);padding:0 0 19px;color:var(--muted);font-size:25px}
.lesson pre {background:transparent;color:var(--sky);line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;border:0;border-radius:0;tab-size:2;padding:0 0 0 4px;font:26px/1.43 Consolas,"Microsoft YaHei",monospace;}
.lesson .raw pre,.lesson .prompt {font-size:22px;line-height:1.58;max-height:392px;overflow-y:auto;overscroll-behavior:contain;padding:0 14px 0 0;margin-top:19px;scrollbar-color:#516d83 transparent}
.lesson .prompt {font-size:24px;white-space:pre-wrap;max-height:464px}
.lesson .code {font-size:25px;line-height:1.34}
.lesson .code-tiny {font-size:22px;line-height:1.4;min-height:62px}
.lesson .line {font-size:34px;line-height:1.48;min-height:104px}
.lesson .links {height:100%}
.lesson .links .stack {gap:0}
.lesson .links strong {margin-bottom:12px}
.lesson .links a {display:flex;justify-content:space-between;text-align:left;gap:22px;align-items:center;color:var(--ink);padding:13px 0;font-size:25px;line-height:1.4;border-bottom:1px solid var(--line)}
.lesson .links i {font-style:normal;color:var(--sky)}
.lesson .links a:hover {color:var(--gold)}
.lesson .links-small {display:flex;gap:30px;font-size:22px}
.lesson .references {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 56px}
.lesson .references a {grid-column:1/-1;font-size:27px;color:var(--ink);border-bottom:1px solid var(--line);padding:2px 0 15px}
.lesson .references a.illustrated {grid-column:auto;border:0;padding:0}
.lesson .references img {width:100%;aspect-ratio:16/9;display:block;object-fit:contain;background-color:#f5f7fb;border-radius:6px;margin-bottom:14px}
.lesson .references span {display:flex;align-items:center;gap:12px}
.lesson .references i {font-style:normal;color:var(--sky)}
.lesson .references a:hover,.lesson .references a:focus-visible {color:var(--gold)}
.lesson .modules button {display:grid;grid-template-columns:repeat(3,1fr);min-height:111px;font-size:33px}
.lesson .compare {align-items:start;gap:32px}
.lesson .compare>div {cursor:pointer}
.lesson .compare pre {font-size:19.5px;line-height:1.31;white-space:pre}
.lesson .compare pre span {display:block}
.lesson .compare p {margin-bottom:10px}
</style>
