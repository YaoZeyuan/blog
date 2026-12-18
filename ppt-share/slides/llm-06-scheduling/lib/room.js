import { onBeforeUnmount, onMounted } from 'vue'
import { useIsSlideActive, useSlideContext, useNav } from '@slidev/client'
import { computed } from 'vue'

// Slidev may mount the next step on the same presenter screen. Only the
// audience and the current presenter frame should run timers or send events.
export function useLive() {
  const active = useIsSlideActive()
  const { $renderContext } = useSlideContext()
  const { isPrintMode } = useNav()
  return computed(() => active.value && ['slide','presenter'].includes($renderContext.value) && !isPrintMode.value)
}

export function useRoom(props, live, receive) {
  let channel
  onMounted(() => {
    if (!('BroadcastChannel' in window)) return
    try {
      channel = new BroadcastChannel('llm-timing-03:' + location.pathname)
      channel.onmessage = ({data}) => {
        if (live.value && props.page === data?.page && props.step === data.step) receive(data.value)
      }
    } catch { /* In isolated frames the local controls still work. */ }
  })
  onBeforeUnmount(() => channel?.close())
  return value => {
    if (live.value) channel?.postMessage({ page:props.page, step:props.step, value })
  }
}
