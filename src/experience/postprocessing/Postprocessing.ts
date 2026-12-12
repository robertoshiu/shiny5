import type * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { SMAAPass } from "three/examples/jsm/postprocessing/SMAAPass.js";
import type Experience from "../Experience";

/**
 * Composer pipeline (SCENE_SPEC §6, minus the RGB-offset and glitch passes — spec §8-3):
 *   RenderPass -> [SMAAPass when dpr<=1]
 * EffectComposer auto-routes renderToScreen to the last enabled pass.
 */
export default class Postprocessing {
  composer: EffectComposer;

  private experience: Experience;

  constructor(experience: Experience, renderer: THREE.WebGLRenderer) {
    this.experience = experience;
    const { sizes, scene, camera } = experience;

    this.composer = new EffectComposer(renderer);
    this.composer.setPixelRatio(sizes.pixelRatio);
    this.composer.setSize(sizes.width, sizes.height);

    this.composer.addPass(new RenderPass(scene, camera.instance));

    // SMAA only on non-retina (SCENE_SPEC §6). Optional — skip if unavailable.
    if (window.devicePixelRatio <= 1) {
      try {
        this.composer.addPass(new SMAAPass());
      } catch {
        /* SMAA textures unavailable — fine, skip AA */
      }
    }
  }

  render(): void {
    this.composer.render();
  }

  resize(): void {
    const { sizes } = this.experience;
    this.composer.setPixelRatio(sizes.pixelRatio);
    this.composer.setSize(sizes.width, sizes.height);
  }

  destroy(): void {
    this.composer.dispose();
  }
}
