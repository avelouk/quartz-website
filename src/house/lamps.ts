// The workshop at dusk: the room gets darker, then its two lamps switch on, one after the other, with one short flicker.
import * as T from "three"
import { light } from "./ink"
import { LAMPS } from "./models"

const DARK = new T.Color(0.52, 0.47, 0.68),
  WAIT = [0, 0.5] // seconds before each lamp follows

export class Lamps {
  private on = false
  private since = 9 // seconds since the last switch
  constructor(ground: number) {
    LAMPS.forEach((p, n) => light.lampAt.value[n].set(p.x, p.y + ground, p.z))
  }
  update(dt: number, still: boolean) {
    const night = light.night.value
    light.dusk.value.copy(light.inside.value).lerp(DARK, T.MathUtils.smoothstep(night, 0.1, 0.8))
    const on = this.on ? night > 0.3 : night > 0.42 // a small gap between the two, so it never switches back and forth
    if (on !== this.on) {
      this.on = on
      this.since = still ? 9 : 0
    } else this.since += dt
    const level = WAIT.map((w) => {
      const t = this.since - w
      return this.on
        ? t < 0
          ? 0
          : t < 0.09
            ? 0.75
            : t < 0.2
              ? 0.2
              : Math.min(1, 0.2 + (t - 0.2) * 3)
        : Math.min(1, Math.max(0, 1 - t * 5))
    })
    light.lampOn.value.set(level[0], level[1])
  }
}
