import { useEffect, useRef, useState } from 'react'

export const useCountUp = (target: number, duration = 1200, enabled = true) => {
  const [value, setValue] = useState(0)
  const currentValueRef = useRef(0)

  useEffect(() => {
    if (!enabled) {
      return
    }

    let frame = 0
    const startedAt = performance.now()
    const originValue = currentValueRef.current

    const tick = (timestamp: number) => {
      const progress = Math.min((timestamp - startedAt) / duration, 1)
      const nextValue = originValue + (target - originValue) * (1 - (1 - progress) ** 3)
      currentValueRef.current = nextValue
      setValue(nextValue)

      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [duration, enabled, target])

  return enabled ? value : target
}
