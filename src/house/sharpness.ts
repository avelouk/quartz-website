// Draws with fewer pixels on devices that can't keep up. Strong ones never notice it.
const SLOW = 24 // milliseconds per frame: below about 42 frames a second
const WARM_UP = 40,
  SAMPLE = 45 // frames

export class Sharpness {
  /** pixels per CSS pixel, as a share of the best this screen can do */
  share = 1
  private times: number[] = []
  private skip = WARM_UP
  private before = 0 // the frame time that made it take the last step; 0 when there was none
  private settled = false
  /** ms: the time since the last frame. Says true when `share` changed. */
  frame(ms: number, lowest: number): boolean {
    if (this.settled || ms > 250) return false // longer than that is a tab that was away
    if (this.skip > 0) {
      this.skip--
      return false
    }
    if (this.times.push(ms) < SAMPLE) return false
    const typical = this.times.sort((a, b) => a - b)[SAMPLE >> 1]
    this.times = []
    // Fewer pixels didn't help: the limit is somewhere else (an iPhone in Low Power Mode draws 30 frames whatever we do). Back to sharp, for good.
    if (this.before && typical > this.before * 0.9) {
      this.settled = true
      this.share = Math.min(1, this.share / 0.75)
      return true
    }
    this.before = 0
    if (typical < SLOW || this.share <= lowest) return false
    this.before = typical
    this.share = Math.max(lowest, this.share * 0.75)
    this.skip = 10
    return true
  }
}
