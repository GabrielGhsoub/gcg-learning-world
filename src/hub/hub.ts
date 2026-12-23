/** The island view: terrain, sea, sky, portals, sparks, monument and the explorer. */
import * as THREE from 'three';
import type { View, Engine } from '../core/engine';
import type { Input } from '../core/input';
import type { SceneId } from '../core/progress';
import { progress } from '../core/progress';
import { settings } from '../core/settings';
import { t } from '../core/i18n';
import { World, PORTALS, SPAWN, SPARK_SPOTS, WATER_Y, PLAZA, CENTER, type PortalSpot } from './world';
import { buildChunks } from './mesher';
import { createSky, createStars, createClouds, FOG } from './sky';
import { Player } from './player';
import { portalMaterial, topicIcon, signSprite, updateSign, sparkMesh, monument, glowSprite } from './props';
import { SCENE_INFO } from '../scenes/info';

export interface HubCallbacks {
  onPrompt(p: { title: string; sub: string } | null): void;
  onEnter(id: SceneId): void;
  onSpark(index: number): void;
}

interface PortalObj {
  spot: PortalSpot;
  mat: THREE.ShaderMaterial;
  icon: THREE.Group;
  sign: THREE.Sprite;
  trigger: THREE.Vector3;
}

interface SparkObj {
  index: number;
  group: THREE.Group;
  pos: THREE.Vector3;
  taken: boolean;
}

export class Hub implements View {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
  readonly world = new World();
  readonly player: Player;
  mode: 'intro' | 'play' = 'intro';
  /** False while a science scene is open or loading: no prompts, no pickups. */
  active = true;
  private sky: THREE.Mesh;
  private stars: THREE.Points;
  private clouds: THREE.Mesh;
  private portals: PortalObj[] = [];
  private sparks: SparkObj[] = [];
  private mono: ReturnType<typeof monument>;
  private near: PortalSpot | null = null;
  private time = 0;
  private sun: THREE.DirectionalLight;
  private offPress: () => void;
  private offProgress: () => void;

  constructor(
    engine: Engine,
    private input: Input,
    private cb: HubCallbacks,
  ) {
    const s = this.scene;
    s.fog = new THREE.Fog(FOG, 55, 170);
    s.background = FOG.clone();

    const sunDir = new THREE.Vector3(-0.85, 0.4, 0.3).normalize();
    this.sky = createSky(sunDir);
    this.stars = createStars();
    this.clouds = createClouds();
    s.add(this.sky, this.stars, this.clouds);

    s.add(new THREE.HemisphereLight(0xd8dcff, 0x8a6a50, 1.55));
    this.sun = new THREE.DirectionalLight(0xffe2bd, 3.4);
    this.sun.position.set(CENTER.x, 0, CENTER.z).addScaledVector(sunDir, 70);
    this.sun.target.position.set(CENTER.x, 0, CENTER.z);
    s.add(this.sun, this.sun.target);
    if (!engine.lowQuality) {
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(2048, 2048);
      const sc = this.sun.shadow.camera;
      sc.left = sc.bottom = -42;
      sc.right = sc.top = 42;
      sc.near = 10;
      sc.far = 160;
      this.sun.shadow.bias = -0.0006;
      this.sun.shadow.normalBias = 0.03;
    }

    // Terrain.
    const terrainMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    for (const g of buildChunks(this.world)) {
      const m = new THREE.Mesh(g, terrainMat);
      m.castShadow = m.receiveShadow = !engine.lowQuality;
      s.add(m);
    }

    // Sea, with a dark floor so the sky never shows through.
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(700, 700),
      new THREE.MeshPhongMaterial({ color: 0x22b3b0, specular: 0xffd7a8, shininess: 70, transparent: true, opacity: 0.82 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(CENTER.x, WATER_Y, CENTER.z);
    water.receiveShadow = !engine.lowQuality;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshBasicMaterial({ color: 0x0c4a66 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(CENTER.x, 0.5, CENTER.z);
    s.add(floor, water);

    // Portals.
    for (const spot of PORTALS) {
      const mat = portalMaterial(spot.id);
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 5.9), mat);
      plane.position.set(spot.x, PLAZA + 1 + 2.95, spot.z);
      if (spot.span === 'z') plane.rotation.y = Math.PI / 2;
      s.add(plane);
      const base = glowSprite(TOPIC_GLOW[spot.id], 7, 0.35);
      base.position.set(spot.x, PLAZA + 2, spot.z);
      s.add(base);
      const icon = topicIcon(spot.id);
      icon.position.set(spot.x, PLAZA + 1 + 13.2, spot.z);
      s.add(icon);
      const info = SCENE_INFO[spot.id];
      const sign = signSprite(info.title, info.subjects, this.signText(spot.id));
      sign.position.set(spot.x, PLAZA + 1 + 10.4, spot.z);
      s.add(sign);
      const n = 2.4 * spot.facing;
      const trigger = new THREE.Vector3(spot.x + (spot.span === 'z' ? n : 0), PLAZA + 1, spot.z + (spot.span === 'x' ? n : 0));
      this.portals.push({ spot, mat, icon, sign, trigger });
    }

    // Monument and lamps.
    this.mono = monument();
    this.mono.group.position.set(CENTER.x + 0.5, PLAZA + 3 + 4.6, CENTER.z + 0.5);
    s.add(this.mono.group);
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd36b });
    for (const l of this.world.lamps) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), lampMat);
      m.position.set(l.x, l.y - 0.15, l.z);
      const g = glowSprite(0xfbb61b, 3.2, 0.5);
      g.position.copy(m.position);
      s.add(m, g);
    }

    // Sparks.
    SPARK_SPOTS.forEach(([x, z], index) => {
      const top = this.world.columnTop(x, z);
      const group = sparkMesh();
      const pos = new THREE.Vector3(x + 0.5, top + 2, z + 0.5);
      group.position.copy(pos);
      const taken = progress.isFound(`spark:${index}`);
      group.visible = !taken;
      s.add(group);
      this.sparks.push({ index, group, pos, taken });
    });

    // Flowers: tiny cubes on grass, one draw call.
    this.addFlowers();

    // Explorer.
    this.player = new Player(this.world);
    s.add(this.player.group, this.player.shadowMesh);
    this.player.spawn(SPAWN.x, SPAWN.z, 0);

    this.offPress = input.onPress((code) => {
      if (this.mode !== 'play' || !this.active) return;
      if ((code === 'KeyE' || code === 'Enter' || code === 'NumpadEnter') && this.near) this.cb.onEnter(this.near.id);
    });
    this.offProgress = progress.on(() => this.refreshSigns());
  }

  private signText(id: SceneId) {
    const total = 3;
    const got = Math.round(progress.sceneProgress(id) * total);
    return got === total ? t('Complete ✓', 'Terminé ✓') : got === 0 ? t('Step in to explore', 'Entrez pour explorer') : t(`Badges ${got} of ${total}`, `Badges ${got} sur ${total}`);
  }

  refreshSigns() {
    for (const p of this.portals) {
      const info = SCENE_INFO[p.spot.id];
      updateSign(p.sign, info.title, info.subjects, this.signText(p.spot.id));
    }
    this.sparks.forEach((sp) => {
      sp.taken = progress.isFound(`spark:${sp.index}`);
      sp.group.visible = !sp.taken;
    });
  }

  /** Put the explorer in front of a portal (used when coming back from a scene). */
  placeAtPortal(id: SceneId) {
    const p = this.portals.find((q) => q.spot.id === id);
    if (!p) return;
    const n = 4.2 * p.spot.facing;
    const x = p.spot.x + (p.spot.span === 'z' ? n : 0);
    const z = p.spot.z + (p.spot.span === 'x' ? n : 0);
    // Look away from the portal, towards the plaza.
    const yaw = Math.atan2(x - p.spot.x, z - p.spot.z) + Math.PI;
    this.player.spawn(x, z, yaw);
  }

  respawn() {
    this.player.spawn(SPAWN.x, SPAWN.z, 0);
  }

  get sparkCount() {
    return this.sparks.filter((s) => s.taken).length;
  }

  private addFlowers() {
    const spots: THREE.Vector3[] = [];
    const cols: number[] = [];
    const palette = [0xfbb61b, 0xffffff, 0xb9a3ff, 0xff8a7a, 0xefe3c8];
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1400 && spots.length < 170; i++) {
      const x = Math.floor(rnd() * 64);
      const z = Math.floor(rnd() * 64);
      const top = this.world.columnTop(x, z);
      if (top !== this.world.groundTop(x, z)) continue;
      if (this.world.get(x, top, z) !== 1 /* grass */) continue;
      spots.push(new THREE.Vector3(x + 0.2 + rnd() * 0.6, top + 1.2, z + 0.2 + rnd() * 0.6));
      cols.push(palette[Math.floor(rnd() * palette.length)]);
    }
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), new THREE.MeshLambertMaterial(), spots.length);
    const stemMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), new THREE.MeshLambertMaterial({ color: 0x2c8a70 }), spots.length);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    spots.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.setHex(cols[i]));
      m.makeTranslation(p.x, p.y - 0.14, p.z);
      stemMesh.setMatrixAt(i, m);
    });
    this.scene.add(mesh, stemMesh);
  }

  update(dt: number) {
    this.time += dt;
    const reduce = settings.reducedMotion;
    const t = reduce ? 0 : this.time;
    for (const p of this.portals) {
      p.mat.uniforms.uTime.value = reduce ? 1.0 : this.time;
      p.icon.rotation.y = t * 0.5;
      p.icon.position.y = PLAZA + 1 + 13.2 + Math.sin(t * 1.3) * 0.25;
    }
    this.mono.spin(reduce ? 0.6 : this.time);
    this.clouds.position.x = reduce ? 0 : Math.sin(this.time * 0.01) * 12;
    for (const sp of this.sparks) {
      if (sp.taken) continue;
      sp.group.rotation.y = t * 1.5;
      sp.group.position.y = sp.pos.y + Math.sin(t * 2 + sp.index) * 0.18;
    }

    if (this.mode === 'intro') {
      const a = reduce ? 0.9 : 0.9 + this.time * 0.045;
      this.camera.position.set(CENTER.x + Math.sin(a) * 46, 27, CENTER.z + Math.cos(a) * 46);
      this.camera.lookAt(CENTER.x, 7, CENTER.z);
      this.input.consumeLook();
      this.input.consumeZoom();
    } else if (this.active) {
      this.player.update(dt, this.input);
      this.player.updateCamera(this.camera, dt);
      this.checkNear();
      this.checkSparks();
    }
    this.sky.position.copy(this.camera.position);
    this.stars.position.copy(this.camera.position);
  }

  private checkNear() {
    const pp = this.player.pos;
    let best: PortalObj | null = null;
    let bd = 3.1;
    for (const p of this.portals) {
      const d = Math.hypot(pp.x - p.trigger.x, pp.z - p.trigger.z);
      if (d < bd && Math.abs(pp.y - p.trigger.y) < 2.5) {
        bd = d;
        best = p;
      }
    }
    const spot = best ? best.spot : null;
    if (spot !== this.near) {
      this.near = spot;
      this.cb.onPrompt(spot ? { title: SCENE_INFO[spot.id].enter, sub: SCENE_INFO[spot.id].teaser } : null);
    }
  }

  private checkSparks() {
    const pp = this.player.pos;
    for (const sp of this.sparks) {
      if (sp.taken) continue;
      const dx = pp.x - sp.pos.x;
      const dz = pp.z - sp.pos.z;
      const dy = pp.y + 0.9 - sp.pos.y;
      if (dx * dx + dz * dz < 1.3 * 1.3 && Math.abs(dy) < 1.8) {
        sp.taken = true;
        sp.group.visible = false;
        this.cb.onSpark(sp.index);
      }
    }
  }

  clearPrompt() {
    this.near = null;
    this.cb.onPrompt(null);
  }

  dispose() {
    this.offPress();
    this.offProgress();
  }
}

const TOPIC_GLOW: Record<SceneId, number> = { solar: 0x7a7aff, atom: 0x5fd0d3, cell: 0x8fe0b0 };
