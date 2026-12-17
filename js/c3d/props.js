// Huff n Puff 3D — exercise props (bench, bar, barbell, dumbbells, kettlebell, rope...).
import {
  Group, Vector3, BufferGeometry, CylinderGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3,
} from '../vendor/three.js';
import { clay, capsule, sphere, roundedBox, mesh, lumpify, placeSeg, Y } from './kit.js';

const tmpA = new Vector3(), tmpB = new Vector3();
const V = (x, y, z = 0) => new Vector3(x, y, z);
const METAL = '#5b5f7a', WOOD = '#c98b55';

export function propMats() {
  return {
    metal: clay(METAL, { rough: 0.4, sheen: 0.2, bump: 1.2, gloss: 0.4, tex: 'knurl' }), wood: clay(WOOD, { rough: 0.75, tex: 'wood', bump: 1.5 }),
    plate: clay('#2b2340', { rough: 0.6, tex: 'rubber', bump: 2 }), db: clay('#ff8a3d', { tex: 'rubber', bump: 1.6 }), kb: clay('#3a3550', { rough: 0.5, gloss: 0.2, tex: 'rubber', bump: 2 }),
    pad: clay('#ff6b57', { tex: 'weave', bump: 1.2, sheen: 0.3 }), wall: clay('#f4a259', { rough: 0.85 }), mat: clay('#8f7cff', { rough: 0.85, tex: 'weave', bump: 2.2, unique: true }), rope: clay('#2b2340', { bump: 1.5, tex: 'weave' }),
    // gym kit: painted machine frames, black belts and cables, a canvas sandbag, a squishy wall ball, foam
    frame: clay('#3f4a6b', { rough: 0.45, gloss: 0.25, bump: 0.8 }), belt: clay('#26222e', { rough: 0.8, tex: 'rubber', bump: 1.4 }),
    cable: clay('#1d1b22', { rough: 0.5, bump: 0.4 }), canvas: clay('#7a6a4a', { rough: 0.9, tex: 'weave', bump: 2 }),
    ball: clay('#2ec4b6', { rough: 0.7, tex: 'rubber', bump: 1.8 }), foam: clay('#4f9dff', { rough: 0.9, tex: 'weave', bump: 2.5 }),
    battle: clay('#ffd23f', { rough: 0.8, tex: 'weave', bump: 1.6 }), screen: clay('#9ee6ff', { rough: 0.3, gloss: 0.5 }),
  };
}

export class Props {
  constructor(anim, fit, mats) {
    this.anim = anim;
    this.fit = fit;
    this.M = mats;
    this.group = new Group();
    this.dyn = new Group();
    this.group.add(this.dyn);
    const cx = (fit.bbox.x0 + fit.bbox.x1) / 2;
    const X = (x) => x - cx, H = (y) => fit.G - y;
    for (const pr of anim.props || []) {
      if (pr.type === 'mat') {
        const x0 = X(fit.bbox.x0 - 6), x1 = X(fit.bbox.x1 + 6);
        const m = mesh(roundedBox(x1 - x0, 3, 64, 1.4), mats.mat, false);
        m.position.set((x0 + x1) / 2, 1.5, 0);
        this.matMesh = m;
        this.group.add(m);
      } else if (pr.type === 'bench') {
        const x0 = X(pr.x0), x1 = X(pr.x1), top = H(pr.top);
        const pad = mesh(roundedBox(x1 - x0, 10, 42, 4), mats.pad);
        pad.position.set((x0 + x1) / 2, top - 5, 0);
        this.group.add(pad);
        for (const lx of [x0 + 12, x1 - 12]) {
          const leg = mesh(new CylinderGeometry(3, 3.4, top - 10, 12), mats.metal);
          leg.position.set(lx, (top - 10) / 2, 0);
          this.group.add(leg);
          const foot = mesh(roundedBox(8, 4, 40, 1.8), mats.metal);
          foot.position.set(lx, 2, 0);
          this.group.add(foot);
        }
      } else if (pr.type === 'box') {
        const x0 = X(pr.x0), x1 = X(pr.x1), top = H(pr.top);
        const b = mesh(roundedBox(x1 - x0, top, 56, 5), mats.wood);
        b.position.set((x0 + x1) / 2, top / 2, -6);
        this.group.add(b);
      } else if (pr.type === 'wall') {
        const x = X(pr.x) + (pr.side === 'right' ? 10 : -10);
        // a right-hand wall must not stick out toward the lens
        const w = mesh(roundedBox(20, 240, pr.side === 'right' ? 96 : 110, 6), mats.wall);
        w.position.set(x, 120, pr.side === 'right' ? -44 : -20);
        this.group.add(w);
      } else if (pr.type === 'bar') {
        const y = H(pr.y ?? 0);
        const hx = X(0); // the bar sits where the hands grip it (the body hangs behind it)
        const bar = mesh(new CylinderGeometry(2.6, 2.6, 200, 16), mats.metal);
        bar.rotation.x = Math.PI / 2;
        bar.position.set(hx, y, 0);
        this.group.add(bar);
        this.barX = bar;
        for (const z of [-96, 96]) {
          const post = mesh(new CylinderGeometry(4.5, 5.5, y + 4, 14), mats.wood);
          post.position.set(hx, (y + 4) / 2, z);
          this.group.add(post);
        }
      } else this.gymProp(pr, X, H);
    }
    // hand-held props
    this.hold = anim.hold;
    if (anim.hold === 'dumbbells' || anim.hold === 'dumbbell') this.dbs = [this.dumbbell(), this.dumbbell()];
    if (anim.hold === 'dumbbell1') this.dbs = [this.dumbbell(true)];
    if (anim.hold === 'barbell' || anim.hold === 'barbellBack') this.bb = this.barbell();
    if (anim.hold === 'kettlebell' || anim.hold === 'goblet') this.kb = this.kettlebell();
    if (anim.hold === 'sandbag') { this.held = mesh(capsule(13, 34, 51, 1.1), mats.canvas); this.dyn.add(this.held); }
    if (anim.hold === 'ball') { this.held = mesh(sphere(14, 52, 0.5), mats.ball); this.dyn.add(this.held); }
    if (anim.hold === 'abwheel') { this.held = this.abWheel(); }
    if (anim.hold === 'band') { this.band = this.rodMesh(1.3, mats.battle); }
    if (anim.hold === 'trapbar') { this.trap = this.trapBar(); }
    if (anim.hold === 'landmine') { this.mine = this.rodMesh(1.9, mats.metal); this.minePivot = V(X(anim.pivot ?? 120), 3, 0); this.mineEnd = mesh(lumpify(new CylinderGeometry(16, 16, 5, 28), 0.3, 0.1, 44), mats.plate); this.dyn.add(this.mineEnd); }
    if (anim.rope) {
      this.rope = mesh(new BufferGeometry(), mats.rope);
      this.dyn.add(this.rope);
    }
  }
  // a unit-length cylinder (along Y) re-placed between two points each frame
  rodMesh(r, mat) {
    const m = mesh(new CylinderGeometry(r, r, 1, 10), mat);
    this.dyn.add(m);
    return m;
  }
  rodTo(m, a, b) {
    placeSeg(m, a, b);
    m.scale.set(1, Math.max(0.01, a.distanceTo(b)), 1);
  }
  // a static rod between two points
  rod(a, b, r, mat, parent = this.group) {
    const m = mesh(new CylinderGeometry(r, r, 1, 12), mat);
    placeSeg(m, a, b);
    m.scale.set(1, a.distanceTo(b), 1);
    parent.add(m);
    return m;
  }
  box(w, h, d, mat, x, y, z = 0, rz = 0, r = 3) {
    const m = mesh(roundedBox(w, h, d, r), mat);
    m.position.set(x, y, z);
    m.rotation.z = rz;
    this.group.add(m);
    return m;
  }
  // gym equipment, in rig coordinates (x forward, y down, ground at y = 0)
  gymProp(pr, X, H) {
    const M = this.M;
    if (pr.type === 'seat') {
      // a padded machine seat on a post, with an optional backrest [x bottom, y bottom, x top, y top]
      const x0 = X(pr.x0), x1 = X(pr.x1), top = H(pr.top);
      this.box(x1 - x0, 9, 40, M.pad, (x0 + x1) / 2, top - 4.5, 0, 0, 4);
      this.rod(V((x0 + x1) / 2, 0, 0), V((x0 + x1) / 2, top - 8, 0), 3.5, M.frame);
      this.box(Math.max(40, x1 - x0), 5, 46, M.frame, (x0 + x1) / 2, 2.5);
      if (pr.back) {
        const [bx0, by0, bx1, by1] = pr.back;
        const a = V(X(bx0), H(by0)), b = V(X(bx1), H(by1));
        const len = a.distanceTo(b);
        const bk = mesh(roundedBox(9, len, 38, 4), M.pad);
        placeSeg(bk, a, b);
        this.group.add(bk);
        this.rod(V(X(bx0) - 6, 0, 0), V(X(bx0) - 6, H(by0), 0), 3, M.frame);
      }
    } else if (pr.type === 'stack') {
      // a weight-stack tower: two rails, the plates, a cap and a pulley on top
      const x = X(pr.x), h = pr.h || 200, z = pr.z ?? -46;
      for (const dz of [-12, 12]) this.rod(V(x, 0, z + dz), V(x, h, z + dz), 2.2, M.metal);
      for (let i = 0; i < 9; i++) this.box(24, 5.4, 34, M.plate, x, 4 + i * 6.2, z, 0, 1.5);
      this.box(30, 8, 40, M.frame, x, h, z);
      this.box(40, 6, 52, M.frame, x, 3, z);
    } else if (pr.type === 'cable') {
      // a pulley the cable runs from (to the hands' handle, every frame)
      const p = V(X(pr.x), H(pr.y), pr.z || 0);
      const w = mesh(new TorusGeometry(5, 1.8, 8, 20), M.frame);
      w.position.copy(p);
      this.group.add(w);
      if (!pr.noColumn) {
        const cz = (pr.z || 0) + (pr.z ? Math.sign(pr.z) * 10 : -36);
        this.rod(V(p.x, 0, cz), V(p.x, Math.max(p.y + 20, 200), cz), 4.5, M.frame);
        this.rod(p, V(p.x, p.y, cz), 2.5, M.frame);
        this.box(36, 6, 36, M.frame, p.x, 3, cz);
      }
      (this.cables ||= []).push({ from: p, to: pr.to || 'hands', line: this.rodMesh(0.9, M.cable), handle: pr.handle ? this.handle(pr.handle) : null });
    } else if (pr.type === 'pad') {
      // a roller pad (axis across the body); with follow it rides on a joint (leg extension / curl)
      const m = mesh(capsule(pr.r || 7, pr.w || 30, 53, 0.4), M.pad);
      m.rotation.x = Math.PI / 2;
      if (pr.follow) (this.followers ||= []).push({ m, joint: pr.follow, dx: pr.dx || 0, dy: pr.dy || 0 });
      else m.position.set(X(pr.x), H(pr.y), 0);
      (pr.follow ? this.dyn : this.group).add(m);
    } else if (pr.type === 'plate') {
      // the leg press footplate, riding on the feet along its rails
      const m = mesh(roundedBox(8, 60, 64, 3), M.frame);
      (this.followers ||= []).push({ m, joint: 'feet', dx: pr.dx || 0, dy: pr.dy || 0, rz: (pr.ang || 0) * Math.PI / 180 });
      this.dyn.add(m);
      if (pr.rail) { const [ax, ay, bx, by] = pr.rail; for (const z of [-30, 30]) this.rod(V(X(ax), H(ay), z), V(X(bx), H(by), z), 3, M.metal); }
    } else if (pr.type === 'treadmill') {
      const x0 = X(pr.x0), x1 = X(pr.x1);
      this.box(x1 - x0, 7, 50, M.belt, (x0 + x1) / 2, 4, 0, 0, 3);
      for (const z of [-27, 27]) {
        this.box(x1 - x0 + 6, 9, 6, M.frame, (x0 + x1) / 2, 4.5, z, 0, 2);
        this.rod(V(x1 - 4, 8, z), V(x1 + 6, 118, z), 3, M.frame);
        this.rod(V(x1 + 6, 100, z), V(x1 - 24, 100, z), 2.5, M.frame);
      }
      this.box(14, 26, 58, M.frame, x1 + 8, 124, 0, -0.35, 4);
      this.box(3, 16, 40, M.screen, x1 + 1, 126, 0, -0.35, 1.5);
    } else if (pr.type === 'bike') {
      // seat post, handlebar stem and a flywheel (an air bike's is a big fan); seat and bars in rig coords
      const sx = X(pr.seat[0]), sy = H(pr.seat[1]), bx = X(pr.bars[0]), by = H(pr.bars[1]);
      this.box(28, 7, 30, M.pad, sx, sy - 3, 0, 0, 3.5);
      this.rod(V(sx - 4, 0, 0), V(sx, sy - 6, 0), 3.5, M.frame);
      this.rod(V(bx + 6, 0, 0), V(bx, by, 0), 3.5, M.frame);
      this.rod(V(bx, by, -20), V(bx, by, 20), 2.4, M.belt);
      this.rod(V(sx - 4, 6, 0), V(bx + 30, 6, 0), 4, M.frame);
      const fr = pr.fan ? 34 : 20;
      const fw = mesh(lumpify(new CylinderGeometry(fr, fr, pr.fan ? 14 : 8, 30), 0.3, 0.1, 54), pr.fan ? M.frame : M.metal);
      fw.rotation.x = Math.PI / 2;
      fw.position.set(bx + (pr.fan ? 18 : 24), fr + 4, 0);
      this.group.add(fw);
      this.box(60, 5, 46, M.frame, (sx + bx) / 2, 2.5);
    } else if (pr.type === 'rower') {
      // monorail, flywheel housing at the front, a seat that slides with the hips, a chain to the handle
      const x0 = X(pr.x0), x1 = X(pr.x1);
      this.box(x1 - x0, 6, 12, M.metal, (x0 + x1) / 2, 14, 0, 0, 2);
      this.rod(V(x0 + 6, 0, 0), V(x0 + 6, 12, 0), 2.5, M.frame);
      const fly = mesh(lumpify(new CylinderGeometry(24, 24, 20, 30), 0.3, 0.1, 55), M.frame);
      fly.rotation.x = Math.PI / 2;
      fly.position.set(x1 + 10, 30, 0);
      this.group.add(fly);
      for (const z of [-11, 11]) this.box(14, 4, 14, M.belt, x1 - 22, 18, z, -0.6, 2);
      this.rowSeat = mesh(roundedBox(26, 6, 26, 3), M.pad);
      this.dyn.add(this.rowSeat);
      this.rowSeatY = 21;
      (this.cables ||= []).push({ from: V(x1 - 6, 34, 0), to: 'hands', line: this.rodMesh(0.9, M.cable), handle: this.handle('bar') });
    } else if (pr.type === 'tower') {
      // a tall column with pulleys on top: ski trainer / functional trainer handles come down from it
      const x = X(pr.x), h = pr.h || 220;
      this.rod(V(x, 0, 0), V(x, h, 0), 6, M.frame);
      this.box(50, 6, 50, M.frame, x, 3);
      for (const z of [-14, 14]) {
        const p = V(x - 8, h - 6, z);
        this.rod(V(x, h - 6, z), p, 2, M.frame);
        (this.cables ||= []).push({ from: p, to: z < 0 ? 'lHand' : 'rHand', line: this.rodMesh(0.9, M.cable), handle: this.handle('grip') });
      }
    } else if (pr.type === 'sled') {
      // a sled on the floor with two upright poles to push on
      const x = X(pr.x), y = H(pr.y);
      this.box(56, 6, 50, M.metal, x + 10, 3, 0, 0, 2);
      this.box(30, 14, 34, M.plate, x + 18, 13, 0, 0, 3);
      for (const z of [-20, 20]) this.rod(V(x, 4, z), V(x - 6, y, z), 3.2, M.metal);
    } else if (pr.type === 'ghd') {
      // hip pad on a frame, with the feet locked under rollers behind
      const hx = X(pr.x), hy = H(pr.y), fx = X(pr.foot[0]), fy = H(pr.foot[1]);
      const pad = mesh(capsule(9, 26, 56, 0.4), M.pad);
      pad.rotation.x = Math.PI / 2;
      pad.position.set(hx, hy, 0);
      this.group.add(pad);
      this.rod(V(hx, 0, 0), V(hx, hy - 8, 0), 4, M.frame);
      this.rod(V(hx, 6, 0), V(fx, 6, 0), 4, M.frame);
      this.rod(V(fx, 0, 0), V(fx, fy, 0), 3.5, M.frame);
      for (const dy of [5, -9]) { const r = mesh(capsule(5, 24, 57, 0.3), M.pad); r.rotation.x = Math.PI / 2; r.position.set(fx + 2, fy + dy, 0); this.group.add(r); }
      this.box(Math.abs(hx - fx) + 40, 5, 50, M.frame, (hx + fx) / 2, 2.5);
    } else if (pr.type === 'dips') {
      // parallel bars at hand height, either side of the body
      const y = H(pr.y), x = X(pr.x ?? 0);
      for (const z of [-24, 24]) {
        this.rod(V(x - 34, y, z), V(x + 30, y, z), 2.8, M.metal);
        this.rod(V(x - 30, 0, z * 1.5), V(x - 30, y, z), 3.5, M.frame);
        this.rod(V(x + 26, 0, z * 1.5), V(x + 26, y, z), 3.5, M.frame);
      }
    } else if (pr.type === 'anchor') {
      // a fixed point the straps (suspension trainer) or battle ropes run to
      const a = V(X(pr.x), H(pr.y), 0);
      if (pr.kind === 'rope') {
        const post = mesh(capsule(6, 10, 58, 0.3), M.frame);
        post.position.copy(a);
        this.group.add(post);
        this.waves = { a, lines: [0, 1].map(() => { const l = mesh(new BufferGeometry(), M.battle); this.dyn.add(l); return l; }) };
      } else {
        this.box(26, 8, 26, M.frame, a.x, a.y + 4);
        for (const hnd of ['rHand', 'lHand']) (this.cables ||= []).push({ from: a, to: hnd, line: this.rodMesh(1.3, M.belt), handle: this.handle('grip') });
      }
    } else if (pr.type === 'elliptical') {
      // a long base, a front column, and two moving arms from a pivot to the hands
      const x = X(pr.x);
      this.box(170, 8, 40, M.frame, x - 70, 4);
      this.rod(V(x, 0, 0), V(x + 6, 130, 0), 5, M.frame);
      this.box(16, 22, 40, M.frame, x + 8, 132, 0, -0.3, 4);
      this.box(3, 14, 30, M.screen, x + 1, 134, 0, -0.3, 1.5);
      const fly = mesh(lumpify(new CylinderGeometry(20, 20, 14, 28), 0.3, 0.1, 64), M.frame);
      fly.rotation.x = Math.PI / 2;
      fly.position.set(x - 4, 26, 0);
      this.group.add(fly);
      for (const z of [-16, 16]) (this.cables ||= []).push({ from: V(x + 2, 70, z), to: z < 0 ? 'lHand' : 'rHand', line: this.rodMesh(2.6, M.frame), handle: this.handle('grip') });
    } else if (pr.type === 'smith') {
      // the Smith machine's guide rails, either side of the bar's path
      const x = X(pr.x ?? 8);
      for (const z of [-82, 82]) {
        this.rod(V(x, 0, z), V(x, 236, z), 4, M.frame);
        this.box(40, 6, 30, M.frame, x, 3, z);
      }
      this.rod(V(x, 236, -82), V(x, 236, 82), 4, M.frame);
    } else if (pr.type === 'roller') {
      // a foam roller under a joint
      const m = mesh(capsule(8, 30, 59, 0.6), M.foam);
      m.rotation.x = Math.PI / 2;
      (this.followers ||= []).push({ m, joint: pr.follow, dx: pr.dx || 0, dy: -(pr.under ?? 14), floor: 8 });
      this.dyn.add(m);
    }
  }
  handle(kind) {
    const M = this.M;
    if (kind === 'bar') { const b = mesh(new CylinderGeometry(1.6, 1.6, 1, 10), M.metal); this.dyn.add(b); return { kind, m: b }; }
    if (kind === 'rope') { const g = new Group(); for (const z of [-5, 5]) { const t = mesh(capsule(1.8, 14, 60, 0.2), M.rope); t.position.set(0, -7, z); g.add(t); } this.dyn.add(g); return { kind, m: g }; }
    const g = mesh(capsule(2.2, 8, 61, 0.2), M.belt);
    this.dyn.add(g);
    return { kind, m: g };
  }
  abWheel() {
    const g = new Group();
    const w = mesh(lumpify(new CylinderGeometry(11, 11, 8, 28), 0.3, 0.1, 62), this.M.belt);
    w.rotation.x = Math.PI / 2;
    g.add(w);
    const ax = mesh(new CylinderGeometry(1.4, 1.4, 34, 8), this.M.metal);
    ax.rotation.x = Math.PI / 2;
    g.add(ax);
    this.dyn.add(g);
    return g;
  }
  trapBar() {
    // a hexagonal frame around the lifter, handles at the hands, plates on the ends
    const g = new Group();
    const pts = [[-26, 0], [-14, 22], [14, 22], [26, 0], [14, -22], [-14, -22]].map(([x, z]) => V(x, 0, z));
    for (let i = 0; i < 6; i++) this.rod(pts[i], pts[(i + 1) % 6], 1.8, this.M.metal, g);
    for (const z of [-22, 22]) {
      this.rod(V(0, 0, z), V(0, 0, z + Math.sign(z) * 40), 1.8, this.M.metal, g);
      const p = mesh(lumpify(new CylinderGeometry(21, 21, 6, 32), 0.4, 0.1, 63), this.M.plate);
      p.rotation.x = Math.PI / 2;
      p.position.set(0, 0, z + Math.sign(z) * 34);
      g.add(p);
    }
    this.dyn.add(g);
    return g;
  }
  dumbbell(vertical = false) {
    const g = new Group();
    const M = this.M;
    // a handle long enough for a whole hand between the bells
    const handle = mesh(new CylinderGeometry(1.9, 1.9, 30, 10), M.metal);
    g.add(handle);
    for (const y of [-16.5, 16.5]) { const h = mesh(capsule(6.5, 3, 41, 0.3), M.db); h.position.y = y; g.add(h); }
    if (!vertical) g.rotation.x = Math.PI / 2;
    g.userData.vertical = vertical;
    this.dyn.add(g);
    return g;
  }
  barbell() {
    const g = new Group();
    const M = this.M;
    const bar = mesh(new CylinderGeometry(1.8, 1.8, 150, 12), M.metal);
    g.add(bar);
    for (const y of [-58, 58]) {
      const p = mesh(lumpify(new CylinderGeometry(21, 21, 6, 32), 0.4, 0.1, 42), M.plate);
      p.position.y = y; g.add(p);
      const c = mesh(new CylinderGeometry(3.6, 3.6, 4, 12), M.metal);
      c.position.y = y + (y > 0 ? -5 : 5); g.add(c);
    }
    g.rotation.x = Math.PI / 2;
    this.dyn.add(g);
    return g;
  }
  kettlebell() {
    const g = new Group();
    const body = mesh(sphere(12.5, 43, 0.3), this.M.kb);
    body.position.y = -16;
    g.add(body);
    const handle = mesh(new TorusGeometry(6.5, 1.9, 10, 24), this.M.kb);
    handle.position.y = -3;
    handle.rotation.y = Math.PI / 2;
    g.add(handle);
    this.kbHandle = handle;
    this.dyn.add(g);
    return g;
  }
  update(J, phase) {
    if (this.dbs) {
      if (this.dbs.length === 2) {
        this.dbs[0].position.copy(J.rHand);
        this.dbs[1].position.copy(J.lHand);
      } else {
        this.dbs[0].position.lerpVectors(J.rHand, J.lHand, 0.5);
        const d = tmpA.copy(J.rHand).sub(J.rElbow).normalize();
        this.dbs[0].quaternion.setFromUnitVectors(Y, d);
        this.dbs[0].position.addScaledVector(d, 4);
      }
    }
    if (this.bb) {
      if (this.hold === 'barbellBack') {
        const u = tmpA.copy(J.neck).sub(J.pelvis).normalize();
        this.bb.position.lerpVectors(J.shoulder, J.neck, 0.55).add(new Vector3(-u.y * 11, u.x * 11, 0));
      } else this.bb.position.set(J.rHand.x, J.rHand.y, 0);
    }
    if (this.kb) {
      this.kb.position.lerpVectors(J.rHand, J.lHand, 0.5);
      // the handle stretches to reach both fists
      this.kbHandle.scale.x = Math.max(1, Math.min(3, J.rHand.distanceTo(J.lHand) / 13 + 0.3));
      if (this.hold === 'goblet') this.kb.position.add(new Vector3(5, 14, 0));
      else this.kb.position.y -= 3.5; // the fists close round the top of the handle
    }
    const mid = tmpA.lerpVectors(J.rHand, J.lHand, 0.5);
    if (this.held) {
      if (this.hold === 'abwheel') this.held.position.set(mid.x + 6, Math.max(11, mid.y - 9), 0);
      else if (this.hold === 'ball') this.held.position.set(mid.x + 8, mid.y + 4, 0);
      else { this.held.position.set(mid.x + 6, mid.y, 0); this.held.rotation.set(Math.PI / 2, 0, 0); }
    }
    if (this.band) this.rodTo(this.band, J.rHand, J.lHand);
    if (this.trap) this.trap.position.set(J.pelvis.x, mid.y, 0);
    if (this.mine) { this.rodTo(this.mine, this.minePivot, mid); this.mineEnd.position.copy(mid).add(tmpB.copy(mid).sub(this.minePivot).normalize().multiplyScalar(-6)); this.mineEnd.quaternion.copy(this.mine.quaternion); }
    for (const f of this.followers || []) {
      const p = f.joint === 'feet' ? tmpB.lerpVectors(J.rToe, J.lToe, 0.5).lerp(tmpB.clone().lerpVectors(J.rHeel, J.lHeel, 0.5), 0.5)
        : f.joint === 'ankles' ? tmpB.lerpVectors(J.rAnkle, J.lAnkle, 0.5) : tmpB.copy(J[f.joint]);
      f.m.position.set(p.x + f.dx, Math.max(f.floor || -Infinity, p.y + f.dy), 0);
      if (f.rz != null) f.m.rotation.z = f.rz;
    }
    if (this.rowSeat) this.rowSeat.position.set(J.pelvis.x, this.rowSeatY, 0);
    for (const c of this.cables || []) {
      const to = c.to === 'hands' ? mid : J[c.to];
      if (c.handle) {
        c.handle.m.position.copy(to);
        if (c.handle.kind === 'bar') { c.handle.m.rotation.set(Math.PI / 2, 0, 0); c.handle.m.scale.set(1, Math.max(30, Math.abs(J.rHand.z - J.lHand.z) + 22), 1); }
      }
      this.rodTo(c.line, c.from, to);
    }
    if (this.waves) {
      const t = phase * Math.PI * 2;
      this.waves.lines.forEach((l, i) => {
        const h = i ? J.lHand : J.rHand;
        const a = tmpB.set(this.waves.a.x, this.waves.a.y, i ? -18 : 18);
        const pts = [];
        for (let k = 0; k <= 12; k++) {
          const u = k / 12;
          const amp = Math.sin(u * Math.PI) * 14 * (1 - u * 0.5);
          pts.push(new Vector3(h.x + (a.x - h.x) * u, h.y + (a.y - h.y) * u + amp * Math.sin(t * (i ? -1 : 1) - u * 9), h.z + (a.z - h.z) * u));
        }
        l.geometry.dispose();
        l.geometry = new TubeGeometry(new CatmullRomCurve3(pts), 36, 2.2, 6, false);
      });
    }
    if (this.rope) {
      const a = phase * Math.PI * 2 * (this.anim.ropeSpeed || 1);
      const cy = (J.head.y + Math.min(J.rToe.y, J.lToe.y)) / 2;
      const ry = (J.head.y - Math.min(J.rToe.y, J.lToe.y)) / 2 + 22;
      const ax = J.pelvis.x + Math.sin(a) * 46, ay = cy + Math.cos(a) * ry;
      const curve = new CatmullRomCurve3([
        J.rHand.clone(), new Vector3((J.rHand.x + ax) / 2 + Math.sin(a) * 8, (J.rHand.y + ay) / 2, 24),
        new Vector3(ax, ay, 0), new Vector3((J.lHand.x + ax) / 2 + Math.sin(a) * 8, (J.lHand.y + ay) / 2, -24), J.lHand.clone(),
      ]);
      this.rope.geometry.dispose();
      this.rope.geometry = new TubeGeometry(curve, 40, 1.2, 6, false);
    }
  }
}

