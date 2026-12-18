import { onBeforeUnmount, onMounted } from 'vue'

// Slidev synchronizes page and click numbers. Relay only manual actions
// between presenter and audience windows of this talk on the same origin.
export function useLessonControls(props, receive) {
  let channel
  onMounted(() => {
    if (!('BroadcastChannel' in window)) return
    try {
      channel = new BroadcastChannel('llm-training-01:' + location.pathname)
      channel.onmessage = ({ data }) => {
        if (data?.page === props.page && data?.step === props.step) receive(data.value)
      }
    } catch {
      // Sandboxed previews can restrict storage. Local controls still work.
    }
  })
  onBeforeUnmount(() => channel?.close())
  return value => channel?.postMessage({ page: props.page, step: props.step, value })
}
