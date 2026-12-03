import '@fontsource/atkinson-hyperlegible-next/400.css';
import '@fontsource/atkinson-hyperlegible-next/700.css';
import '@fontsource/atkinson-hyperlegible-next/800.css';
import * as THREE from 'three';
import { profile, orderedMilestones } from './data/cvData.js';
import { layoutPlanet } from './game/layout.js';
import { DISTRICTS } from './game/districts.js';
import { Progress } from './game/Progress.js';
import { Input } from './game/Input.js';
import { angularDistance, bearing, tangentToward } from './game/sphere.js';
import { World } from './world/World.js';
import { FIND_RADIUS, NEAR_RADIUS, PLANET_RADIUS as R } from './world/constants.js';
import { Hud } from './ui/Hud.js';
import { Panel } from './ui/Panel.js';
import { Codex } from './ui/Codex.js';
import { TextCv } from './ui/TextCv.js';
import { Intro, Help } from './ui/Intro.js';
import { Touch } from './ui/Touch.js';
import { linkHtml } from './ui/format.js';
import { Sfx } from './audio/Sfx.js';

const LABEL_RANGE = 46;

/**
 * The game: drive a nanocar over a C60 molecule and find every beacon.
 *
 * `World` draws, `Progress` remembers, the `ui/` modules talk to the visitor.
 * This class holds the rules: what counts as finding a beacon, where the
 * compass points, and which overlay owns the keyboard.
 */
class Game {
  constructor() {
    this.milestones = orderedMilestones();
    this.layout = layoutPlanet(this.milestones);
    this.beacons = this.layout.beacons.map((b, index) => ({ ...b, index }));
    this.districts = DISTRICTS.filter((d) => this.beacons.some((b) => b.district.id === d.id));
    this.progress = new Progress(this.beacons.map((b) => ({ id: b.milestone.id, district: b.district.id })));

    this.calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.lowPower =
      (window.matchMedia?.('(pointer: coarse)').matches ?? false) || (navigator.hardwareConcurrency ?? 8) <= 4;

    this.state = 'intro';
    this.guided = -1;
    this.nearIndex = -1;
    this.glow = new Map();
    this.clock = new THREE.Clock();
    this.sfx = new Sfx();

    this.textCv = new TextCv(document.getElementById('text-cv'), profile, this.beacons, this.districts);
  }

  init() {
    const canvas = document.getElementById('canvas');
    try {
      this.world = new World(canvas, this.layout, { lowPower: this.lowPower });
    } catch (error) {
      console.error('3D view unavailable:', error);
      document.body.classList.add('no-webgl');
      document.getElementById('notice').hidden = false;
      this.textCv.open({ standalone: true });
      return;
    }

    this.input = new Input();
    this.hud = new Hud(document.getElementById('hud'), profile, this.districts);
    this.panel = new Panel(document.getElementById('panel'));
    this.codex = new Codex(document.getElementById('codex'), this.beacons, this.districts);
    this.intro = new Intro(document.getElementById('intro'), profile);
    this.help = new Help(document.getElementById('help'));
    this.touch = new Touch(document.getElementById('touch'), this.input);
    this.complete = document.getElementById('complete');

    this.#wireUi();
    this.#wirePointer(canvas);
    window.addEventListener('keydown', (e) => this.#onKey(e));
    window.addEventListener('resize', () => this.world.resize());
    window.addEventListener('hashchange', () => this.#applyDeepLink());

    for (const b of this.beacons) {
      if (this.progress.has(b.milestone.id)) this.world.beacons.setFound(b.index, true);
    }
    for (const d of this.districts) {
      if (this.progress.isDistrictComplete(d.id)) this.glow.set(d.id, { level: 0.22, pulse: 0 });
    }
    this.hud.setProgress(this.progress);
    this.hud.setSound(this.sfx.enabled);
    this.hud.setVisible(false);

    if (!this.#applyDeepLink()) {
      this.intro.show({ found: this.progress.count, total: this.progress.total });
    }
    this.#syncInput();
    document.body.classList.add('is-ready');
    this.#loop();
  }

  // ---------------------------------------------------------------- wiring

  #wireUi() {
    this.intro.onStart = () => this.#startDriving();
    this.intro.onText = () => this.#openText();
    this.intro.onReset = () => {
      this.progress.reset();
      for (const b of this.beacons) this.world.beacons.setFound(b.index, false);
      this.glow.clear();
      for (const d of this.districts) this.world.planet.setDistrictGlow(d.id, 0);
      this.hud.setProgress(this.progress);
      this.intro.show({ found: 0, total: this.progress.total });
    };

    this.hud
      .on('codex', () => this.#toggleCodex())
      .on('text', () => this.#openText())
      .on('sound', () => this.hud.setSound(this.sfx.toggle()))
      .on('help', () => this.#openHelp())
      .on('district', (id) => this.#toggleCodex(id))
      .on('read', (index) => this.#read(index))
      .on('read-near', () => this.#read(this.nearIndex));

    this.panel.onClose = () => {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      this.#syncInput();
    };
    this.panel.onGuide = (index) => this.#guide(index);

    this.codex.onRead = (index) => {
      this.codex.close();
      this.#read(index);
    };
    this.codex.onGuide = (index) => this.#guide(index);
    this.codex.onClose = () => this.#syncInput();

    this.textCv.onClose = () => this.#syncInput();
    this.help.onClose = () => this.#syncInput();

    this.complete.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="close"]')) {
        this.complete.hidden = true;
        this.#syncInput();
      }
    });
  }

  #wirePointer(canvas) {
    let down = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (this.state !== 'driving' || e.pointerType === 'touch') return;
      down = { x: e.clientX, y: e.clientY, moved: 0 };
      this.world.rig.dragging = true;
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      down.moved += Math.abs(dx) + Math.abs(dy);
      down.x = e.clientX;
      down.y = e.clientY;
      const rig = this.world.rig;
      rig.yawOffset = THREE.MathUtils.clamp(rig.yawOffset - dx * 0.006, -Math.PI, Math.PI);
      rig.pitchOffset = THREE.MathUtils.clamp(rig.pitchOffset + dy * 0.004, -0.5, 1.2);
    });
    const up = (e) => {
      if (!down) return;
      const click = down.moved < 6;
      down = null;
      this.world.rig.dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
      if (click && !this.#overlayOpen()) {
        const index = this.world.pick({
          x: (e.clientX / window.innerWidth) * 2 - 1,
          y: -(e.clientY / window.innerHeight) * 2 + 1
        });
        if (index >= 0) this.#read(index);
      }
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener(
      'wheel',
      (e) => {
        if (this.state !== 'driving') return;
        e.preventDefault();
        this.world.rig.zoom = THREE.MathUtils.clamp(this.world.rig.zoom + e.deltaY * 0.0012, 0.6, 2.2);
      },
      { passive: false }
    );
  }

  #onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();

    if (key === 'escape') {
      if (this.complete && !this.complete.hidden) {
        this.complete.hidden = true;
        this.#syncInput();
      } else if (this.help.isOpen) this.help.close();
      else if (this.panel.isOpen) this.panel.close();
      else if (this.codex.isOpen) this.codex.close();
      else if (this.textCv.isOpen) this.textCv.close();
      return;
    }
    if (this.state !== 'driving' || this.textCv.isOpen || this.help.isOpen) return;
    if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return;

    if (key === 'c') {
      e.preventDefault();
      this.#toggleCodex();
      return;
    }
    if (this.#overlayOpen()) return;

    if ((key === 'e' || key === 'enter') && this.nearIndex >= 0) {
      if (key === 'enter' && e.target instanceof HTMLElement && e.target.closest('button, a')) return;
      e.preventDefault();
      this.#read(this.nearIndex);
    } else if (key === 't') {
      this.#openText();
    } else if (key === 'm') {
      this.hud.setSound(this.sfx.toggle());
    } else if (key === 'h' || key === '?') {
      this.#openHelp();
    } else if (key === 'g') {
      this.guided = -1;
    }
  }

  // ----------------------------------------------------------------- flow

  #overlayOpen() {
    return (
      this.panel.isOpen ||
      this.codex.isOpen ||
      this.textCv.isOpen ||
      this.help.isOpen ||
      (this.complete && !this.complete.hidden) ||
      this.intro.isOpen
    );
  }

  /** Driving input is live only when nothing else owns the keyboard. */
  #syncInput() {
    const live = this.state === 'driving' && !this.#overlayOpen();
    this.input.setEnabled(live);
    this.touch.setVisible(live);
    this.hud.setVisible(this.state === 'driving' && !this.textCv.isOpen);
  }

  #startDriving({ instant = false } = {}) {
    if (this.state === 'driving') return;
    this.state = 'driving';
    this.intro.dismiss();
    this.world.rig.start(this.calm || instant);
    this.sfx.tick();
    this.#syncInput();
  }

  #openText() {
    this.textCv.open();
    this.#syncInput();
  }

  #openHelp() {
    this.help.open();
    this.#syncInput();
  }

  #toggleCodex(district) {
    if (this.codex.isOpen && !district) {
      this.codex.close();
      return;
    }
    if (this.panel.isOpen) this.panel.close();
    this.codex.open(this.progress, { district });
    this.#syncInput();
  }

  #read(index) {
    const beacon = this.beacons[index];
    if (!beacon) return;
    this.panel.open(beacon, { found: this.progress.has(beacon.milestone.id) });
    window.history.replaceState(null, '', `#${beacon.milestone.id}`);
    this.sfx.tick();
    this.#syncInput();
  }

  #guide(index) {
    const beacon = this.beacons[index];
    if (!beacon) return;
    this.guided = this.progress.has(beacon.milestone.id) ? -1 : index;
    this.#syncInput();
  }

  /** `#milestone-id` drops the car next to that beacon and opens it. */
  #applyDeepLink() {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    if (!id) return false;
    const beacon = this.beacons.find((b) => b.milestone.id === id);
    if (!beacon) return false;
    const away = this.#parkingSpot(beacon);
    this.world.rover.place(away, tangentToward(away, beacon.dir));
    this.#startDriving({ instant: true });
    this.#read(beacon.index);
    return true;
  }

  /** A point a short drive from `beacon`, as far from atoms and other beacons as possible. */
  #parkingSpot(beacon) {
    const atoms = this.world.planet.structure.atoms;
    const ref = Math.abs(beacon.dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const side = new THREE.Vector3().crossVectors(beacon.dir, ref).normalize();
    let best = null;
    let bestClearance = -Infinity;
    for (let k = 0; k < 12; k++) {
      const axis = side.clone().applyAxisAngle(beacon.dir, (k / 12) * Math.PI * 2);
      const spot = beacon.dir.clone().applyAxisAngle(axis, 7.5 / R).normalize();
      let clearance = Infinity;
      for (const a of atoms) clearance = Math.min(clearance, angularDistance(spot, a) * R - 3.4);
      for (const b of this.beacons) {
        if (b !== beacon) clearance = Math.min(clearance, angularDistance(spot, b.dir) * R - FIND_RADIUS);
      }
      if (clearance > bestClearance) {
        bestClearance = clearance;
        best = spot;
      }
    }
    return best;
  }

  #find(beacon) {
    if (!this.progress.mark(beacon.milestone.id)) return;
    const d = beacon.district;
    this.world.beacons.setFound(beacon.index, true);
    this.world.effects.burst(beacon.dir, d.color, this.calm);
    this.sfx.found(this.districts.indexOf(d) * 2);
    this.hud.setProgress(this.progress);
    if (this.guided === beacon.index) this.guided = -1;

    this.hud.toast({
      title: `Found ${beacon.milestone.title}`,
      detail: `${d.name}: ${this.progress.countIn(d.id)} of ${this.progress.totalIn(d.id)}`,
      color: d.color,
      action: { index: beacon.index, label: 'Read it' }
    });

    if (this.progress.isDistrictComplete(d.id)) {
      this.glow.set(d.id, { level: 0.22, pulse: 1 });
      this.sfx.complete();
      this.hud.toast({ title: `${d.name} complete`, detail: 'Its faces are lit now.', color: d.color });
    }
    if (this.progress.complete) this.#celebrate();
  }

  #celebrate() {
    const keep = profile.links.filter((l) => /mail|linkedin|github/i.test(l.label));
    this.complete.innerHTML = `
      <div class="sheet-head"><h2 id="complete-title">All ${this.progress.total} beacons found</h2></div>
      <p>The whole molecule is lit. Thank you for driving all the way round. If you would like to talk about any of it:</p>
      <ul class="complete-links">${keep.map((l) => `<li>${linkHtml(l, 'button')}</li>`).join('')}</ul>
      <button class="button button-quiet" type="button" data-action="close">Keep driving</button>
    `;
    this.complete.hidden = false;
    this.complete.querySelector('a, button')?.focus();
    this.#syncInput();
  }

  // ----------------------------------------------------------------- frame

  #loop() {
    requestAnimationFrame(() => this.#loop());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.elapsedTime;

    const driving = this.state === 'driving' && !this.#overlayOpen();
    const input = this.input.read(dt);
    this.world.update(dt, time, { input, focusIndex: this.nearIndex, calm: this.calm, driving });

    if (this.state === 'driving') this.#updateGame();
    this.#updateGlow(dt, time);
    this.world.render();
  }

  #updateGame() {
    const rover = this.world.rover;
    let near = -1;
    let nearDist = Infinity;
    let nearestUnfound = -1;
    let nearestUnfoundDist = Infinity;
    const labels = [];

    for (const b of this.beacons) {
      const dist = angularDistance(rover.pos, b.dir) * R;
      const found = this.progress.has(b.milestone.id);
      if (!found && dist < FIND_RADIUS && !this.world.rig.swooping) this.#find(b);
      if (dist < NEAR_RADIUS && dist < nearDist) {
        near = b.index;
        nearDist = dist;
      }
      if (!this.progress.has(b.milestone.id) && dist < nearestUnfoundDist) {
        nearestUnfound = b.index;
        nearestUnfoundDist = dist;
      }
      if (dist < LABEL_RANGE) {
        const p = this.world.project(this.world.beacons.topOf(b.index));
        if (p.visible) {
          labels.push({
            index: b.index,
            x: p.x,
            y: p.y,
            dist,
            title: b.milestone.title,
            found: this.progress.has(b.milestone.id),
            color: b.district.color,
            opacity: THREE.MathUtils.clamp((LABEL_RANGE - dist) / 14, 0, 1)
          });
        }
      }
    }

    labels.sort((a, b) => a.dist - b.dist);
    this.hud.setLabels(this.#overlayOpen() || this.world.rig.swooping ? [] : labels);
    this.nearIndex = near;
    this.hud.setPrompt(near >= 0 && !this.#overlayOpen() ? this.beacons[near] : null, this.touch.active);

    const targetIndex = this.guided >= 0 ? this.guided : nearestUnfound;
    const target = this.beacons[targetIndex];
    if (target) {
      this.hud.setCompass({
        title: target.milestone.title,
        bearing: bearing(rover.pos, rover.fwd, target.dir),
        distance: angularDistance(rover.pos, target.dir) * R,
        color: target.district.color,
        guided: this.guided >= 0
      });
      rover.setBeadColor(target.district.color);
    } else {
      this.hud.setCompass(null);
    }
  }

  #updateGlow(dt, time) {
    for (const [id, g] of this.glow) {
      g.pulse = Math.max(0, g.pulse - dt * 0.5);
      const breathe = this.calm ? 0 : 0.06 * Math.sin(time * 1.6);
      this.world.planet.setDistrictGlow(id, g.level + breathe + g.pulse * 0.55);
    }
  }
}

const game = new Game();
game.init();

// Exposed for debugging in the console; not used by the page itself.
window.__cvGame = game;
