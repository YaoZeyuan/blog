// Both positions use the same w. Target vs. rest has logits [z, 0].
export function evaluate(w) {
  const rows = [
    ['逗号', Math.log(4), 3],
    ['最大的', Math.log(1.5), -1],
  ].map(([target, offset, feature]) => {
    const z = offset + feature * w
    const p = 1 / (1 + Math.exp(-z))
    return { target, p, loss: -Math.log(p), gradient: (p - 1) * feature }
  })
  const average = key => (rows[0][key] + rows[1][key]) / 2
  return { w, rows, loss: average('loss'), gradient: average('gradient') }
}

export const base = evaluate(0)
export const afterSGD = evaluate(base.w - base.gradient)

// The probability ratio A/B is 1:3 for the reference and 1:k for the policy.
// Beta = 1. Flipping the label only changes which likelihood we train on.
export function preference(k, chosen = 'A') {
  const lift = 3 / k
  const pA = lift / (1 + lift)
  const loss = -Math.log(chosen === 'A' ? pA : 1 - pA)
  return { lift, pA, loss }
}

export function signed(x, digits = 3) {
  const s = Math.abs(x).toFixed(digits)
  return (Number(s) === 0 ? '' : x < 0 ? '−' : '+') + s
}
