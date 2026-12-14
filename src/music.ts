// Original arrangement. Each bar has a bass note, a soft chord and a short
// melody. Zero leaves room for the forest between phrases.
const harmony = [
  [38, 53, 57, 60, 64],
  [43, 53, 57, 59, 62],
  [36, 52, 55, 59, 62],
  [45, 52, 55, 60, 64],
  [41, 52, 57, 60, 67],
  [40, 52, 55, 59, 62],
  [38, 53, 57, 60, 64],
  [43, 53, 57, 60, 62],
]
const melody = [
  [69, 0, 72, 0, 76, 74, 0, 0],
  [0, 67, 0, 69, 71, 0, 0, 0],
  [67, 0, 0, 64, 0, 62, 64, 0],
  [0, 0, 60, 0, 0, 0, 0, 0],
  [64, 0, 67, 69, 0, 0, 72, 0],
  [71, 0, 67, 0, 0, 64, 0, 0],
  [0, 65, 0, 69, 72, 0, 69, 0],
  [67, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 65, 69, 0, 72, 0, 76],
  [74, 0, 0, 71, 0, 67, 0, 0],
  [0, 64, 67, 0, 71, 0, 74, 0],
  [72, 0, 0, 0, 0, 0, 0, 0],
  [69, 0, 0, 67, 0, 64, 0, 0],
  [0, 62, 0, 64, 67, 0, 0, 0],
  [65, 0, 64, 62, 0, 60, 0, 0],
  [0, 0, 62, 0, 0, 0, 0, 0],
]

export class CabinMusic {
  private tick = 0
  private next = 0
  private piano
  private pad
  private echo
  constructor(
    private ctx: AudioContext,
    private output: GainNode,
  ) {
    this.piano = ctx.createPeriodicWave(
      new Float32Array(8),
      new Float32Array([0, 1, 0.26, 0.13, 0.058, 0.017, 0.014, 0.009]),
    )
    this.pad = ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.125, 0.044, 0.02]))
    this.echo = ctx.createDelay(1)
    this.echo.delayTime.value = 0.643
    const soft = ctx.createBiquadFilter(),
      wet = ctx.createGain()
    soft.frequency.value = 1730
    wet.gain.value = 0.21
    this.echo.connect(soft).connect(wet)
    wet.connect(output)
    wet.connect(this.echo)
  }
  private note(midi: number, start: number, gain: number, pan: number, pad = false) {
    const c = this.ctx,
      osc = c.createOscillator(),
      amp = c.createGain(),
      stereo = c.createStereoPanner()
    osc.setPeriodicWave(pad ? this.pad : this.piano)
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    stereo.pan.value = pan
    const attack = pad ? 0.57 : 0.019
    const end = start + (pad ? 4.9 : 3.2)
    amp.gain.setValueAtTime(0, start)
    amp.gain.linearRampToValueAtTime(gain, start + attack)
    amp.gain.exponentialRampToValueAtTime(gain * (pad ? 0.58 : 0.21), start + (pad ? 2.71 : 0.91))
    amp.gain.exponentialRampToValueAtTime(0.00001, end)
    osc.connect(amp).connect(stereo).connect(this.output)
    if (!pad) stereo.connect(this.echo)
    osc.onended = () => {
      osc.disconnect()
      amp.disconnect()
      stereo.disconnect()
    }
    osc.start(start)
    osc.stop(end + 0.02)
  }
  update(enabled: boolean, station: number) {
    const now = this.ctx.currentTime
    if (!enabled) {
      this.next = 0
      return
    }
    // Schedule against the audio clock, including during uneven rendering.
    if (this.next < now) {
      this.next = now + 0.025
      this.tick -= this.tick % 8
    }
    const second = station === 2
    const eighth = 30 / (second ? 62 : 70)
    const transpose = second ? -3 : 0
    while (this.next < now + 0.48) {
      const bar = Math.floor(this.tick / 8),
        beat = this.tick % 8
      const chord = harmony[bar % harmony.length]
      const t = this.next + (beat % 2 ? 0.024 : 0)
      if (beat === 0) {
        this.note(chord[0] + transpose, t, 0.117, 0, true)
        for (let j = 1; j <= 4; j++)
          this.note(chord[j] + transpose, t + j * 0.034, 0.038, (j - 2.5) * 0.22, true)
      }
      if (beat === 2 || beat === 5)
        this.note(chord[beat === 2 ? 2 : 3] + transpose, t, 0.046, beat === 2 ? -0.35 : 0.31)
      const key = melody[(bar + (second ? 8 : 0)) % melody.length][beat]
      if (key) this.note(key + transpose, t, 0.103 - 0.012 * (beat % 3), 0.14 * Math.sin(bar))
      this.next += eighth
      this.tick = (this.tick + 1) % (8 * melody.length)
    }
  }
}
