import * as THREE from "three";
import { color } from "@/theme";
import type Experience from "./Experience";
import Postprocessing from "./postprocessing/Postprocessing";

/**
 * WebGL renderer (SCENE_SPEC §2). alpha + depth, no stencil, clear colour = the
 * `bg` token (spec §8-5). With options.postFx, frames are drawn through the
 * EffectComposer (RenderPass + SMAA on dpr ≤ 1); otherwise rendered directly.
 * Color management is disabled so authored hex colors map 1:1 to the framebuffer,
 * matching the original r95 build (no sRGB output encoding).
 */
export default class Renderer {
  instance: THREE.WebGLRenderer;
  post: Postprocessing | null;
  private experience: Experience;

  constructor(experience: Experience) {
    this.experience = experience;
    const { canvas, sizes, options } = experience;

    this.instance = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      stencil: false,
      depth: true,
      antialias: false,
    });
    this.instance.sortObjects = true;
    this.instance.setClearColor(color.bg, 1);
    this.instance.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.instance.setPixelRatio(sizes.pixelRatio);
    this.instance.setSize(sizes.width, sizes.height);

    this.post = options.postFx ? new Postprocessing(experience, this.instance) : null;
  }

  resize(): void {
    const { sizes } = this.experience;
    this.instance.setPixelRatio(sizes.pixelRatio);
    this.instance.setSize(sizes.width, sizes.height);
    this.post?.resize();
  }

  update(): void {
    const { scene, camera } = this.experience;
    if (this.post) this.post.render();
    else this.instance.render(scene, camera.instance);
  }

  destroy(): void {
    this.post?.destroy();
    this.instance.dispose();
  }
}
