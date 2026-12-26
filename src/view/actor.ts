/** Someone on the battlefield: a sprite that knows which way it faces, a ring in the colour of its side, and its ways of moving. */
import * as THREE from 'three';
import { FRAMES, type Frame } from '../art/figure';
import type { Dir, Field, Side, Unit } from '../rules/types';
import { STEP } from '../rules/types';
import { Sprite3D } from '../gfx/sprite';
import { figure, frameAt } from './figures';
import { topOf } from './space';
import { buildProp } from './relics';

export const TEAM: Record<Side, number> = { hero: 0x4a9cf0, foe: 0xe8503c, guest: 0x58c878 };

let ringTex: THREE.Texture | null = null;
function ringTexture() {
  if (ringTex) return ringTex;
  const n = 64;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d')!;
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(32, 32, 21, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.28)';
  g.fill();
  // the arrow points up the picture: north
  g.fillStyle = '#fff';
  g.beginPath();
  g.moveTo(32, 1);
  g.lineTo(41, 13);
  g.lineTo(23, 13);
  g.fill();
  ringTex = new THREE.CanvasTexture(c);
  ringTex.magFilter = THREE.NearestFilter;
  return ringTex;
}

export class Actor {
  group = new THREE.Group();
  sprite: Sprite3D | null = null;
  ring: THREE.Mesh;
  dir: Dir;
  x: number;
  y: number;
  /** what the card and the bar show: it lags behind the rules while events play */
  hp: number;
  mhp: number;
  side: Side;
  tall = 1.5;
  id: string;
  look: string;
  down = false;
  private pose: Frame | null = null;
  private walking = false;
  private t = Math.random() * 900;
  private hop = 0;
  private wet = false;
  /** a slow pulse: poisoned, stunned and the like */
  aura: number | null = null;

  constructor(u: Unit, private f: () => Field) {
    this.id = u.id;
    this.dir = u.dir;
    this.x = u.x;
    this.y = u.y;
    this.hp = u.hp;
    this.mhp = u.mhp;
    this.side = u.side;
    this.look = u.look;
    if (u.look.startsWith('thing:')) {
      const p = buildProp(u.look);
      this.group.add(p.group);
      this.tall = p.tall;
    } else {
      const fig = figure(u.look);
      this.sprite = new Sprite3D(fig.sheet, { self: 0.2, blob: 0.72 });
      this.tall = fig.tall;
      this.sprite.ghost(TEAM[u.side]);
      this.group.add(this.sprite);
    }
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.ring = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: ringTexture(), color: TEAM[u.side], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, opacity: 0.85 }));
    this.ring.position.y = 0.03;
    this.ring.renderOrder = 2;
    this.group.add(this.ring);
    this.settle();
    if (u.hp <= 0) this.fall();
  }
  setLook(look: string) {
    if (look === this.look || !this.sprite) return;
    this.look = look;
    this.sprite.setSheet(figure(look).sheet, 0.72);
  }
  setSide(side: Side) {
    this.side = side;
    (this.ring.material as THREE.MeshBasicMaterial).color.set(TEAM[side]);
    this.sprite?.team(TEAM[side]);
  }
  /** Stands on its tile. */
  settle() {
    const [x, y] = [this.x, this.y];
    this.group.position.set(x + 0.5, topOf(this.f(), x, y), y + 0.5);
    const i = y * this.f().w + x;
    this.wet = this.f().t[i] === 'shallow' && this.f().fx[i]?.id !== 'ice';
  }
  at(x: number, h: number, z: number) {
    this.group.position.set(x, h, z);
  }
  strike(k: Frame | null) {
    this.pose = k;
  }
  walk(on: boolean) {
    this.walking = on;
  }
  jump(h: number) {
    this.hop = h;
  }
  fall() {
    this.down = true;
    this.pose = 'ko';
    this.ring.visible = false;
  }
  rise() {
    this.down = false;
    this.pose = null;
    this.ring.visible = true;
  }
  /** `outline`: shows through whatever stands in front */
  tick(ms: number, yaw: number, alive: boolean, outline = false) {
    this.t += ms;
    const [dx, dy] = STEP[this.dir];
    this.ring.rotation.y = -this.dir * (Math.PI / 2);
    const s = this.sprite;
    if (!s) return;
    s.rotation.y = yaw;
    const right = dx * Math.cos(yaw) - dy * Math.sin(yaw);
    const toward = dx * Math.sin(yaw) + dy * Math.cos(yaw);
    let k: Frame = this.pose ?? (this.walking ? FRAMES[2 + (Math.floor(this.t / 105) % 4)] : Math.floor(this.t / 620) % 2 ? 'idle1' : 'idle0');
    if (this.down) k = 'ko';
    s.setFrame(frameAt(k, toward < -0.05), right < 0);
    s.lift(this.hop);
    if (this.glow) s.flash(0xff3020, 0.34 + 0.12 * Math.sin(this.t / 200));
    else if (this.aura !== null && !this.down && alive) s.flash(this.aura, 0.16 + 0.12 * Math.sin(this.t / 260));
    s.blob.visible = !this.wet && !this.down;
    s.outline = outline && !this.down;
  }
  private glow = false;
  /** glows red: could hit whoever stands on the tile that is pointed at */
  threatens(on: boolean) {
    if (on === this.glow) return;
    this.glow = on;
    if (!on) this.flash(0xffffff, 0);
  }
  /** a wash of colour, 0..1 */
  flash(color: number, a: number) {
    this.sprite?.flash(color, a);
  }
  alpha(a: number) {
    this.sprite?.alpha(a);
    (this.ring.material as THREE.MeshBasicMaterial).opacity = 0.85 * a;
  }
  dispose() {
    this.sprite?.dispose();
    this.ring.geometry.dispose();
    this.group.removeFromParent();
  }
}
