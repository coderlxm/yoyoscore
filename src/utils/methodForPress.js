const bindings = new WeakMap()

export default {
  mounted(element, { value }) {
    let pressed = false
    let timer

    function cancel() {
      clearTimeout(timer)
      pressed = false
    }

    function start(event) {
      if (pressed || (event.type === 'mousedown' && event.button !== 0)) return
      pressed = true
      if (value.long) timer = setTimeout(() => value.action(), 1000)
    }

    function release(event) {
      if (!pressed || (event.type === 'mouseup' && event.button !== 0)) return
      cancel()
      if (!value.long) {
        // Consume the release before navigation so it cannot click through to the next page.
        event.stopPropagation()
        event.preventDefault()
        value.action()
      }
    }

    const events = {
      mousedown: start,
      touchstart: start,
      mouseup: release,
      touchend: release,
      mouseleave: cancel,
      touchcancel: cancel
    }
    for (const [type, handler] of Object.entries(events)) element.addEventListener(type, handler)

    bindings.set(element, {
      update(next) {
        if (next.long !== value.long) cancel()
        value = next
      },
      dispose() {
        cancel()
        for (const [type, handler] of Object.entries(events)) element.removeEventListener(type, handler)
      }
    })
  },
  updated(element, { value }) {
    bindings.get(element).update(value)
  },
  unmounted(element) {
    bindings.get(element).dispose()
    bindings.delete(element)
  }
}
