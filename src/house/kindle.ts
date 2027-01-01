// The two buttons on the Kindle in the archive. Each is a piece of its picture; pressed, it flashes the other way around, like e-ink.
import * as T from "three"

export type Press = "start" | "dock"
const BUTTONS: Record<Press, [left: number, right: number]> = { start: [0.047, 0.637], dock: [0.65, 0.955] },
  LOW = 0.038,
  HIGH = 0.158

export class Kindle {
  private screen?: T.Mesh<T.PlaneGeometry>
  private flash = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneMinusDstColorFactor,
      blendDst: T.ZeroFactor,
    }),
  )
  /** model: the Kindle in the house, if it is there. Its screen is its only picture. */
  constructor(model?: T.Object3D) {
    this.screen = model?.children.find(
      (m): m is T.Mesh<T.PlaneGeometry> => m instanceof T.Mesh && !!(m.material as T.MeshBasicMaterial).map,
    )
    this.flash.visible = false
    this.screen?.add(this.flash)
  }
  /** Which button the pointer is on, with some room around it for fingers. */
  at(pointer: T.Raycaster): Press | null {
    const uv = this.screen && pointer.intersectObject(this.screen, false)[0]?.uv
    return uv && uv.y < HIGH + 0.03 ? (uv.x < 0.643 ? "start" : "dock") : null
  }
  press(name: Press, redraw: () => void) {
    if (!this.screen) return
    const { width: w, height: h } = this.screen.geometry.parameters,
      [a, b] = BUTTONS[name]
    this.flash.scale.set((b - a) * w, (HIGH - LOW) * h, 1)
    this.flash.position.set(((a + b) / 2 - 0.5) * w, ((LOW + HIGH) / 2 - 0.5) * h, 0.01)
    this.flash.visible = true
    setTimeout(() => {
      this.flash.visible = false
      redraw()
    }, 220)
  }
}
