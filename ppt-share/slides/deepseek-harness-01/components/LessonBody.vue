<script setup>
import { SlideText, plainText } from '../lib/paragraphMarkdown.js'
import { computed } from 'vue'

const props = defineProps({
  info: { type: Object, required: true },
  step: { type: Number, required: true },
  src: { type: Function, required: true },
})
const emit = defineEmits(['seek', 'show'])
const view = computed(() => props.info.view)
const n = computed(() => props.step)
const current = computed(() => props.info.steps?.[n.value])
</script>

<template>
  <div class="lesson">
    <div v-if="view === 'levels'" class="pair">
      <div class="stack levels">
        <button v-for="(item, i) in info.levels" :key="item.level" class="rule" :class="{sel: n === i}"
          :aria-pressed="n === i" @click="emit('seek', i)">
          <b><SlideText :text="item.level" label-only /></b><SlideText :text="item.label" label-only />
        </button>
      </div>
      <div :key="n" class="stack level-detail">
        <p class="sky big"><SlideText :text="info.levels[n].highlight" /></p>
        <p class="copy"><SlideText :text="info.levels[n].explanation" /></p>
      </div>
    </div>

    <div v-else-if="view === 'feature'" class="feature" :class="{wide: info.wide}">
      <div :key="n" class="feature-copy">
        <p v-for="text in current.paragraphs" :key="text"><SlideText :text="text" /></p>
      </div>
      <button class="art" @click="emit('show', info.image)"><img :src="src(info.image)" :alt="plainText(info.title)"/></button>
    </div>

    <div v-else-if="view === 'depth'" class="stack depth">
      <p class="gold lead"><SlideText :text="info.lead" /></p>
      <p :key="n" class="copy"><SlideText :text="current.text" /></p>
      <button v-if="current.image" class="art" @click="emit('show', current.image)">
        <img :src="src(current.image)" :alt="plainText(info.title)"/>
      </button>
      <p v-if="current.summary" class="muted"><SlideText :text="current.summary" /></p>
    </div>

    <div v-else-if="view === 'gallery'" class="gallery" :class="{single: info.figures.length === 1}">
      <div v-for="figure in info.figures" :key="figure.image">
        <p v-if="figure.label"><SlideText :text="figure.label" /></p>
        <button class="art" @click="emit('show', figure.image)">
          <img :src="src(figure.image)" :alt="plainText(figure.label || info.title)"/>
        </button>
      </div>
    </div>

    <div v-else-if="view === 'choice'" class="stack">
      <p class="lead"><SlideText :text="info.lead" /></p>
      <p class="copy"><SlideText :text="info.context" /></p>
      <div class="duo">
        <button v-for="(choice, i) in info.choices" :key="choice.label" :class="{selected: n === i+1}" @click="emit('seek', i+1)">
          <b class="big"><SlideText :text="choice.label" label-only /></b>
          <p v-if="n >= i+1"><SlideText :text="choice.explanation" label-only /></p>
        </button>
      </div>
    </div>

    <div v-else-if="view === 'calls'" class="feature">
      <div class="stack">
        <p class="copy"><SlideText :text="info.summary" /></p>
        <button v-for="(tool, i) in info.tools" :key="tool" class="rule" :class="{sel: n === i+1}" @click="emit('seek', i+1)">
          <b>0{{ i+1 }}</b><SlideText :text="tool" label-only />
        </button>
      </div>
      <button class="art" @click="emit('show', info.image)"><img :src="src(info.image)" alt="工具调用"/></button>
    </div>

    <div v-else-if="view === 'raw' || view === 'invoke'" :class="view === 'raw' ? 'raw' : 'stack invoke'">
      <nav>
        <button v-for="(tab, i) in info.tabs" :key="tab.label" :class="{sel: n === i}" @click="emit('seek', i)">
          <SlideText :text="tab.label" label-only />
        </button>
      </nav>
      <pre :key="n" @wheel.stop>{{ info.tabs[n].content }}</pre>
      <p v-if="info.tabs[n].caption" class="muted"><SlideText :text="info.tabs[n].caption" /></p>
    </div>

    <div v-else-if="view === 'beat'" :key="n" class="stack">
      <p class="big" :class="{gold: current.accent}"><SlideText :text="current.heading" /></p>
      <p v-for="detail in current.details" :key="detail" class="copy muted"><SlideText :text="detail" /></p>
    </div>

    <div v-else-if="view === 'issues'" class="stack issues">
      <button v-for="(item, i) in info.questions" :key="item.question" class="rule" :class="{sel: n === i}" @click="emit('seek', i)">
        <span><SlideText :text="item.question" label-only /></span>
        <span v-show="n === i" class="reply"><SlideText :text="item.answers.join('　')" label-only /></span>
      </button>
    </div>

    <div v-else-if="view === 'chapter'" class="stack chapter">
      <p v-if="info.intro" class="copy"><SlideText :text="info.intro" /></p>
      <p v-if="info.context" class="muted"><SlideText :text="info.context" /></p>
      <button v-for="(item, i) in info.items" :key="item" class="rule" :class="{sel: i === n}" @click="emit('seek', i)">
        <b>0{{ i+1 }}</b><SlideText :text="item" label-only />
      </button>
      <p v-if="info.summary" class="muted"><SlideText :text="info.summary" /></p>
    </div>

    <div v-else-if="view === 'memory'" class="feature">
      <div class="stack">
        <p class="sky"><SlideText :text="info.label" /></p>
        <p class="lead"><SlideText :text="info.heading" /></p>
        <p v-if="n < 2" class="muted"><SlideText :text="info.context" /></p>
        <p v-for="detail in info.details" v-show="n > 0" :key="detail"><SlideText :text="detail" /></p>
      </div>
      <div v-if="n === 2" class="stack">
        <p><SlideText :text="info.explanation" /></p>
        <button class="art" style="height:275px" @click="emit('show', info.image)">
          <img :src="src(info.image)" :alt="plainText(info.alt)"/>
        </button>
      </div>
      <p v-else class="big gold"><SlideText :text="info.limit" /></p>
    </div>

    <div v-else-if="view === 'benchmark'" class="stack bench">
      <p class="copy"><SlideText :text="info.description" /></p>
      <div class="benchrow muted">
        <span></span><span v-for="column in info.columns" :key="column"><SlideText :text="column" /></span>
      </div>
      <div v-for="(model, i) in info.models" :key="model.name" class="benchrow" :class="{dim: i > n}">
        <button @click="emit('seek', i)"><SlideText :text="model.name" label-only /></button>
        <div v-for="(count, j) in [model.badCases, model.logicErrors]" :key="j">
          <i :style="{width:(i>n ? 0 : count*3.2)+'px',background:j===0 ? 'var(--sky)' : 'var(--gold)'}"></i>{{ count }}
        </div>
      </div>
      <p v-if="n === info.models.length-1" class="green"><SlideText :text="info.conclusion" /></p>
    </div>

    <div v-else-if="view === 'quote'" class="stack">
      <p v-for="text in info.paragraphs" :key="text" :class="plainText(text).length<60 ? 'big' : 'lead'"><SlideText :text="text" /></p>
      <div v-if="info.links" class="links-small">
        <a v-for="link in info.links" :key="link.label" :href="link.url" target="_blank" rel="noreferrer"><SlideText :text="link.label" label-only /></a>
      </div>
    </div>

    <div v-else-if="view === 'goals'" class="stack">
      <div class="duo">
        <button v-for="(goal, i) in info.goals" :key="goal.label" :class="{selected: n === i}" @click="emit('seek', i)">
          <b class="big"><SlideText :text="goal.label" label-only /></b>
          <p><SlideText :text="goal.explanation" label-only /></p>
        </button>
      </div>
      <p v-if="n === info.goals.length" class="gold lead"><SlideText :text="info.conclusion" /></p>
      <p v-else><SlideText :text="info.context" /></p>
    </div>

    <div v-else-if="view === 'terms'" class="stack terms">
      <button v-for="(row, i) in info.terms" :key="row.term" class="rule" :class="{sel: n === i}" @click="emit('seek', i)">
        <span><SlideText :text="row.term" label-only /></span><span><SlideText :text="row.definition" label-only /></span>
      </button>
      <p :key="n" class="muted"><SlideText :text="info.terms[n].detail" /></p>
    </div>

    <div v-else-if="view === 'code'" class="stack">
      <template v-if="n === 0">
        <p class="lead"><SlideText :text="info.caption" /></p>
        <pre class="code">{{ info.code }}</pre>
      </template>
      <div v-else class="prompt" @wheel.stop>{{ info.prompt }}</div>
    </div>

    <div v-else-if="view === 'recap'" class="stack">
      <button v-for="(text, i) in info.items" :key="text" class="rule line" :class="{sel: i === n}" @click="emit('seek', i)"><SlideText :text="text" label-only /></button>
    </div>

    <div v-else-if="view === 'whatis'" class="stack">
      <p class="lead"><SlideText :text="info.lead" /></p>
      <button v-for="(item, i) in info.examples" :key="item.question" class="rule" :class="{sel: n === i}" @click="emit('seek', i)">
        <span style="width:520px"><SlideText :text="item.question" label-only /></span><span><SlideText :text="item.tool" label-only /></span>
      </button>
      <pre :key="n" class="code-tiny">{{ info.examples[n].arguments }}</pre>
    </div>

    <div v-else-if="view === 'references'" class="references">
      <a v-for="link in info.links" :key="link.label" :href="link.url" :class="{illustrated:link.cover}" target="_blank" rel="noreferrer">
        <img v-if="link.cover" :src="src(link.cover)" alt=""/>
        <span><SlideText :text="link.label" label-only /><i aria-hidden="true">↗</i></span>
      </a>
    </div>

    <div v-else-if="view === 'links'" class="links">
      <div class="stack">
        <strong v-if="info.hero" class="gold lead"><SlideText :text="info.hero" /></strong>
        <p v-for="(text, i) in info.paragraphs" :key="i" class="copy"><SlideText :text="text" /></p>
        <a v-for="link in info.links" :key="link.label" :href="link.url" target="_blank" rel="noreferrer">
          <span><SlideText :text="link.label" label-only /></span><i>↗</i>
        </a>
      </div>
    </div>

    <div v-else-if="view === 'modules'" class="stack modules">
      <button v-for="(group, i) in info.groups" :key="i" class="rule" :class="{sel: n === i}" @click="emit('seek', i)">
        <span v-for="item in group" :key="item"><SlideText :text="item" label-only /></span>
      </button>
    </div>

    <div v-else-if="view === 'compare'" class="compare">
      <div v-for="(example, i) in info.examples" :key="example.label" :class="{dim: n !== i}" @click="emit('seek', i)">
        <p :class="{gold: n === i}"><SlideText :text="example.label" /></p>
        <pre><span v-for="(line, j) in example.code.split('\n')" :key="j" :class="{green: i && n && /await/.test(line) && !line.includes('llm.generate')}">{{ line }}</span></pre>
      </div>
    </div>

    <div v-else-if="view === 'answer'" class="stack">
      <p class="lead"><SlideText :text="info.question" /></p>
      <p v-if="n" class="big gold" style="font-size:38px"><SlideText :text="info.answer" /></p>
    </div>

    <div v-else-if="view === 'closing'" class="stack">
      <div class="duo">
        <div v-for="topic in info.topics" :key="topic.heading">
          <b class="lead sky"><SlideText :text="topic.heading" /></b>
          <p v-for="item in topic.items" :key="item"><SlideText :text="item" /></p>
        </div>
      </div>
      <p class="lead"><SlideText :text="info.conclusion" /></p>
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
.level-detail {display:grid;grid-template-columns:1fr;grid-template-rows:1fr 1fr;align-items:start}
.level-detail .big {align-self:end}
.level-detail .copy {text-wrap:balance;white-space:pre-line}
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
.lesson .links .stack > :is(strong, p) {margin-bottom:12px}
.lesson .links .stack > a {display:flex;justify-content:space-between;text-align:left;gap:22px;align-items:center;color:var(--ink);padding:13px 0;font-size:25px;line-height:1.4;border-bottom:1px solid var(--line)}
.lesson .links i {font-style:normal;color:var(--sky)}
.lesson .links .stack > a:hover {color:var(--gold)}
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
