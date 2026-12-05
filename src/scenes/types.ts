import type { View, Engine } from '../core/engine';
import type { Input } from '../core/input';
import type { ScenePanel } from '../ui/panel';

export interface SceneContext {
  engine: Engine;
  input: Input;
  panel: ScenePanel;
  /** Container for HTML labels that follow 3D objects. */
  labels: HTMLElement;
  canvas: HTMLCanvasElement;
}

export type ScienceScene = View;
export type SceneFactory = (ctx: SceneContext) => ScienceScene;
