import { onMounted, onBeforeUnmount, reactive } from 'vue'
import { voteOptions } from './experiment.mjs'

// Manual poll choices are local to these open tabs. Slidev handles navigation.
// The presenter may also render the following step, so only explicit actions emit.
export const votes = reactive({ first: '', second: '' })
export function useRoom(props, onControl = () => {}) {
  let channel
  const send = value => channel?.postMessage(value)
  onMounted(() => {
    if (!('BroadcastChannel' in window)) return
    try {
      channel = new BroadcastChannel('llm-evaluation-02:' + location.pathname)
      channel.onmessage = ({data}) => {
        if (data?.type === 'vote' && ['first','second'].includes(data.round)
            && (data.choice==='' || voteOptions.includes(data.choice))) {
          votes[data.round] = data.choice
        } else if (data?.type === 'demo' && props.page===data.page && props.step===data.step) {
          onControl(data.value)
        }
      }
    } catch { /* A sandboxed preview can still use the local controls. */ }
  })
  onBeforeUnmount(() => channel?.close())
  function vote(round,choice) {
    votes[round] = choice
    send({type:'vote',round,choice})
  }
  function relay(value) {
    send({type:'demo',page:props.page,step:props.step,value})
  }
  return { vote, relay }
}
