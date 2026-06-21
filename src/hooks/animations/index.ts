// ============================================================
// 动画模块统一导出
// ============================================================

// Primitive 动画
export { useFadeIn, useFadeOutExit } from "./fade";

export { useScaleIn } from "./scale";
export { useBlurIn, useBlurOut } from "./blur";
export { useFlipIn, useFlipOut } from "./flip";

// 新增动画
export { useParticleExit } from "./particle";
export { useMaskSlideIn, useMaskSlideOut } from "./maskReveal";

// Compositors（组合调度）
export { useSceneAnimation, useItemEntrance, useItemExit } from "./compositors";
export type { AnimationResult } from "./compositors";
