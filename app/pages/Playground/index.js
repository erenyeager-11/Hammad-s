import Page from "classes/Page";
import gsap from "gsap";
import NormalizeWheel from "normalize-wheel";
import Prefix from "prefix";
import { clamp, lerp } from "utils/math";
import Reveal from "classes/Reveal";

const DRAG_THRESHOLD = 8;

export default class Playground extends Page {
  constructor() {
    super({
      element: ".playground",
      id: "playground",
      elements: {
        projectWrapper: ".playground__projects__wrapper",
        title: ".playground__heading__text",
        track: ".playground__heading__track",
        titleSpans: ".playground__heading__text span",
        body: ".playground__body",
        projects: ".playground__project",
      },
    });
  }

  /** Life Cycle */
  create() {
    super.create();
    this.scroll = { current: 0, target: 0, velocity: 0, limit: 0 };
    this.drag = { active: false, moved: 0, lastX: 0, lastY: 0 };
    this.marqueeX = 0;
    this.lastTime = performance.now();
    this.transformPrefix = Prefix("transform");
    this.reCalculate();
    this.createPalletes();
    this.Revealer = new Reveal({
      elements: { images: ".playground__project__image" },
      threshold: 0.2,
    });
  }

  update() {
    const now = performance.now();
    const dt = Math.min(now - this.lastTime, 50);
    this.lastTime = now;
    this.smoothScroll(dt);
    this.movetext(dt);
  }

  destroy() {
    this.Revealer?.observer.disconnect();
    this.removeEventListeners();
  }

  reCalculate() {
    this.isMobile = innerWidth < 768;
    const { projectWrapper, track, titleSpans } = this.elements;
    // keep the user's position when the browser only fires a resize
    // (e.g. mobile address bar showing / hiding)
    this.scroll.limit = Math.max(
      0,
      projectWrapper.scrollWidth - window.innerWidth
    );
    this.scroll.target = clamp(0, this.scroll.limit, this.scroll.target);
    this.scroll.current = clamp(0, this.scroll.limit, this.scroll.current);

    const first = Array.isArray(titleSpans) || titleSpans?.length
      ? titleSpans[0]
      : titleSpans;
    this.spanWidth = this.isMobile && first ? first.offsetWidth : 0;
    if (!this.isMobile && track) track.style[this.transformPrefix] = "";
  }

  /** Input */
  onWheel(event) {
    const { pixelX, pixelY } = NormalizeWheel(event);
    this.addToTarget(pixelX + pixelY);
  }

  onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    this.drag.active = true;
    this.drag.moved = 0;
    this.drag.lastX = event.clientX;
    this.drag.lastY = event.clientY;
    this.scroll.velocity = 0;
  }

  onPointerMove(event) {
    if (!this.drag.active) return;
    const dx = this.drag.lastX - event.clientX;
    const dy = this.drag.lastY - event.clientY;
    this.drag.lastX = event.clientX;
    this.drag.lastY = event.clientY;
    this.drag.moved += Math.abs(dx) + Math.abs(dy);
    // dominant axis only, so a slightly diagonal swipe doesn't jitter
    const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    this.scroll.velocity = delta;
    this.addToTarget(delta * (this.isMobile ? 1.15 : 1));
  }

  onPointerUp() {
    if (!this.drag.active) return;
    this.drag.active = false;
    // a little momentum on release feels native on phones
    this.addToTarget(this.scroll.velocity * 12);
    this.scroll.velocity = 0;
  }

  onClickCapture(event) {
    // don't open a project when the gesture was a swipe
    if (this.drag.moved > DRAG_THRESHOLD) {
      event.preventDefault();
      event.stopPropagation();
      this.drag.moved = 0;
    }
  }

  onKeyDown(event) {
    const step = innerWidth * 0.4;
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      this.addToTarget(step);
    if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      this.addToTarget(-step);
  }

  addToTarget(value) {
    this.scroll.target = clamp(0, this.scroll.limit, this.scroll.target + value);
  }

  /** Frame */
  smoothScroll(dt) {
    const ease = 1 - Math.pow(1 - 0.12, dt / 16.67); // frame-rate independent
    let current = lerp(this.scroll.current, this.scroll.target, ease);
    if (Math.abs(current - this.scroll.target) < 0.05) current = this.scroll.target;
    this.scroll.current = current;
    this.elements.projectWrapper.style[
      this.transformPrefix
    ] = `translate3d(${-current.toFixed(2)}px,0,0)`;
  }

  movetext(dt) {
    const { track } = this.elements;
    if (!track || !this.isMobile || !this.spanWidth) return;
    this.marqueeX = (this.marqueeX + dt * 0.06) % this.spanWidth;
    track.style[this.transformPrefix] = `translate3d(${-this.marqueeX.toFixed(2)}px,0,0)`;
  }

  createPalletes() {
    const { body, projects } = this.elements;
    projects.forEach((project) => {
      project.onmouseover = () => this.changeColor(project);
      project.onmouseleave = () => this.changeColor(body);
    });
  }
  changeColor(element) {
    gsap.to(this.elements.body, {
      background: element.getAttribute("data-color"),
      duration: 1,
      ease: "expo",
      overwrite: true,
    });
  }

  addEventListeners() {
    this.handlers = {
      wheel: this.onWheel.bind(this),
      down: this.onPointerDown.bind(this),
      move: this.onPointerMove.bind(this),
      up: this.onPointerUp.bind(this),
      click: this.onClickCapture.bind(this),
      key: this.onKeyDown.bind(this),
    };
    const h = this.handlers;
    window.addEventListener("wheel", h.wheel, { passive: true });
    window.addEventListener("pointerdown", h.down, { passive: true });
    window.addEventListener("pointermove", h.move, { passive: true });
    window.addEventListener("pointerup", h.up, { passive: true });
    window.addEventListener("pointercancel", h.up, { passive: true });
    window.addEventListener("click", h.click, true);
    window.addEventListener("keydown", h.key);
  }
  removeEventListeners() {
    const h = this.handlers;
    if (!h) return;
    window.removeEventListener("wheel", h.wheel);
    window.removeEventListener("pointerdown", h.down);
    window.removeEventListener("pointermove", h.move);
    window.removeEventListener("pointerup", h.up);
    window.removeEventListener("pointercancel", h.up);
    window.removeEventListener("click", h.click, true);
    window.removeEventListener("keydown", h.key);
    this.handlers = null;
  }
}
