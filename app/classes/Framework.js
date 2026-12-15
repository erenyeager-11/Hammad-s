import Router from "classes/Router";
import Preloader from "components/Preloader";
import Navigation from "components/Navigation";
import Canvas from "components/Canvas";

export default class Framework {
  constructor() {
    this.lastWidth = innerWidth;
    this.setViewportHeight();
    this.reCalculate();
    this.createCanvas();
    this.createPreloader();
    this.createContent();
    this.addEventListeners();
    this.createNavigation();
    this.createRouter();
  }

  reCalculate() {
    this.isMobile = innerWidth < 768;
    this.setViewportHeight();
    this.canvas?.reCalculate();
  }

  // 100vh lies on phones (address bar); this var is the real visible height
  setViewportHeight() {
    document.documentElement.style.setProperty(
      "--vh",
      `${window.innerHeight * 0.01}px`
    );
  }

  createPreloader() {
    this.preloader = new Preloader();
    this.preloader.addEventListener("preloaded", this.onPreloaded.bind(this));
  }
  onPreloaded() {
    this.createPages();
    this.page.create();
  }

  createNavigation() {
    this.navigation = new Navigation();
    this.navigation.addEventListener("completed", this.onNavigate.bind(this));
  }
  async onNavigate({ event, push = true }) {
    const [html, template] = await this.router.go(event);
    this.page.destroy();
    this.content.innerHTML = html;
    this.content.setAttribute("data-template", template);
    this.createContent();
    push && history.pushState({}, "", template);
    this.page = this.pages[this.template];
    this.page.create();
  }
  async onBack() {
    const params = { target: { href: window.location.pathname } };
    this.onNavigate({ event: params, push: false });
  }

  createCanvas() {
    this.canvas = new Canvas();
  }

  createContent() {
    this.content = document.querySelector(".content");
    this.template = this.content.getAttribute("data-template");
  }

  createRouter() {
    this.router = new Router();
  }

  onResize() {
    // phones fire resize all the time (address bar, keyboard): debounce it
    clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => this.applyResize(), 120);
  }

  applyResize() {
    const widthChanged = innerWidth !== this.lastWidth;
    const wasMobile = this.lastWidth < 768;
    this.lastWidth = innerWidth;
    this.reCalculate();
    this.page?.reCalculate && this.page.reCalculate();
    // rebuilding the menu timelines mid-use breaks the open/close state,
    // so only do it when the layout really changed
    if (widthChanged && wasMobile !== this.isMobile)
      this.navigation.reCalculate && this.navigation.reCalculate();
  }

  addEventListeners() {
    window.addEventListener("resize", this.onResize.bind(this));
    window.addEventListener("orientationchange", this.onResize.bind(this));
    window.addEventListener("popstate", this.onBack.bind(this));
  }
}
