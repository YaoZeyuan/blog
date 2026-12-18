<script setup>
import { computed } from 'vue'

const props = defineProps({ step: Number, n: Number })
const emit = defineEmits(['choose'])
const r = computed(() => props.n>=10 ? Math.floor(props.n/100) : [1,2,3,4].includes(props.n) ? props.n : Math.min(4, 1 + (props.step || 0)))
const eye = Array.from({length:4}, (_,i) => [0,1,2,3].map(j => Number(i === j)))
// Each extra direction contributes a column of B and a row of A.
const B = computed(() => eye.map(row => row.slice(0, r.value)))
const A = computed(() => eye.slice(0, r.value))
const product = computed(() => B.value.map(row =>
  [0,1,2,3].map(j => row.reduce((sum,v,k) => sum + v * A.value[k][j], 0))))
const missing = computed(() => product.value.flat().filter((v,i) => v !== eye[Math.floor(i/4)][i%4]).length)
const cell = computed(()=>props.n>=100 ? [Math.floor(props.n%100/10),props.n%10] : null)
const pos = computed(() => cell.value || (props.step === 4 && r.value === 4
  ? [3,1] : [r.value-1, r.value-1]))
const row = computed(() => pos.value[0])
const col = computed(() => pos.value[1])
const matrices = computed(() => [
  {label:'B', cells:B.value, sign:'×'},
  {label:'A', cells:A.value, sign:'='},
  {label:'乘积 BA', cells:product.value},
  {label:'目标调整量', cells:eye},
])
const message = computed(() => {
  if (props.step === 4 && r.value === 4) return '这里只演示一种分解。训练时模型会学习 A、B 中的数值，方向也会随之改变。'
  return [
    '目标有 4 个独立方向。这次只取第 1 个，增加一个方向能补上哪一格？',
    '两块矩阵一共 16 个参数，和直接训练 4 × 4 矩阵一样多，仍然缺两个方向。',
    '现在有 24 个可训练参数。沿着最后一个红框看，还缺哪个方向？',
    '现在能精确表示这个目标，代价是 32 个参数。直接训练 4 × 4 矩阵只用 16 个。',
  ][r.value-1]
})
</script>

<template>
  <div class="stage rank-lab">
    <div class="rank-controls">
      <label class="rank-dial">
        <strong class="gold">r = {{ r }}</strong>
        <span class="hint">1</span>
        <input type="range" min="1" max="4" step="1" :value="r" aria-label="LoRA 的秩上限"
          @input="emit('choose', Number($event.target.value))" @click.stop @change="$event.target.blur()">
        <span class="hint">4</span>
      </label>
      <span>可训练参数　4 × {{ r }} + {{ r }} × 4 = <b class="gold">{{ 8*r }}</b></span>
      <b aria-live="polite" :class="missing ? 'coral' : 'green'">{{ missing ? '还差 '+missing+' 格' : '完全匹配' }}</b>
    </div>
    <div class="rank-product">
      <div v-for="(m,t) in matrices" :key="m.label" class="rank-matrix">
        <div class="rank-label"><b :class="{sky:t===0,gold:t===1}">{{ m.label }}</b>
          <span v-if="t<2">{{ m.cells.length }} × {{ m.cells[0].length }}</span>
        </div>
        <div class="rank-field">
          <div v-for="(line,i) in m.cells" :key="i" class="rank-row">
            <template v-for="(v,j) in line" :key="j">
              <button v-if="t===2" type="button" class="rank-cell" :class="{lit:v, gapcell:v!==eye[i][j]}"
                :aria-pressed="row===i && col===j" :aria-label="'第'+(i+1)+'行第'+(j+1)+'列，值为'+v"
                @click.stop="emit('choose',100*r+10*i+j)">{{ v }}</button>
              <span v-else class="rank-cell" :class="{lit:v, brow:t===0 && row===i, acol:t===1 && col===j}">{{ v }}</span>
            </template>
          </div>
        </div>
        <span v-if="m.sign" class="rank-sign">{{ m.sign }}</span>
      </div>
    </div>
    <div class="rank-sum" aria-live="polite">
      <span class="hint">点选乘积中的格子</span>
      <span><b class="sky">B 第 {{ row+1 }} 行</b> 和 <b class="gold">A 第 {{ col+1 }} 列</b> 的点积</span>
      <div>
        <template v-for="(b,k) in B[row]" :key="k">
          <span v-if="k" class="muted"> + </span><b class="sky">{{ b }}</b> × <b class="gold">{{ A[k][col] }}</b>
        </template>
        = <b>{{ product[row][col] }}</b>
      </div>
    </div>
    <p class="caption">{{ message }}</p>
  </div>
</template>

<style scoped>
.rank-controls,.rank-dial,.rank-sum,.rank-product,.rank-row,.rank-label {display:flex;align-items:center}
.rank-controls,.rank-product {justify-content:space-between}
.rank-controls {line-height:44px;font-size:26px}
.rank-controls>b {width:130px;text-align:right}
.rank-dial {gap:13px}
.rank-dial strong {font-size:32px;width:90px}
.rank-dial input {width:246px}
.rank-product {padding:0 7px;margin:21px 0 18px}
.rank-matrix {width:222px;position:relative}
.rank-label {justify-content:center;gap:19px;height:34px;margin-bottom:11px;font-size:24px}
.rank-label span,.rank-sign {color:var(--muted)}
.rank-sign {position:absolute;top:115px;left:100%;width:82px;text-align:center;font-size:36px}
.rank-field {height:200px;display:flex;flex-direction:column;justify-content:center;gap:4px}
.rank-row {justify-content:center;gap:4px}
.rank-lab .rank-cell {display:grid;place-items:center;width:47px;height:47px;padding:0;border:0;border-radius:0;background:#1a2835;color:var(--muted);font-size:25px;font-weight:500;line-height:1}
.rank-lab .rank-cell.lit {background:#31516a;color:var(--paper);font-weight:700}
.rank-lab .rank-cell.brow {background:#234e6c;color:var(--sky);box-shadow:inset 0 -3px var(--sky)}
.rank-lab .rank-cell.acol {background:#463c22;color:var(--gold);box-shadow:inset 0 -3px var(--gold)}
.rank-lab .rank-cell.gapcell {border:2px dashed var(--coral);color:var(--coral)}
.rank-lab button.rank-cell[aria-pressed=true],.rank-lab button.rank-cell:hover {outline:2px solid var(--paper);outline-offset:0}
.rank-lab button.rank-cell:focus-visible {outline:3px solid var(--gold);outline-offset:0}
.rank-sum {gap:34px;font-size:23px;border-top:1px solid var(--line);height:68px;white-space:nowrap}
.rank-sum>div {font-size:25px}
</style>
