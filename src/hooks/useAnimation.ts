// ============================================================
// 使用说明：
// 动画逻辑已拆分为 src/hooks/animations/ 目录下的独立模块。
// 此文件作为 barrel 导出，保持向后兼容。
// ============================================================
export {
  useFadeIn,
  useFadeOutExit,
  useScaleIn,
  useBlurIn,
  useBlurOut,
  useFlipIn,
  useFlipOut,
  useSceneAnimation,
  useItemEntrance,
  useItemExit,
} from "./animations";
export type { AnimationResult } from "./animations";
