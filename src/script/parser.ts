import { VideoScript, SceneData, SceneRuntime, Theme } from "./types";

/**
 * 根据场景内容自动估算合适的时长（秒）
 */
export function autoDuration(scene: SceneData): number {
  switch (scene.type) {
    case "title":
      // 检查入场动画类型（兼容新旧格式）
      if (typeof scene.animation === "object" && scene.animation?.entrance?.type === "zoom") return 5;
      return 4;
    case "bullets": {
      const itemsPerGroup = scene.columns === 2 ? Math.ceil(scene.items.length / 2) : scene.items.length;
      return Math.max(4, itemsPerGroup * 1.8);
    }
    case "chart":
      return 8;
    case "timeline":
      return Math.max(8, scene.items.length * 2.5);
    case "quote":
      return 6;
    case "imageText":
      return 5;
    case "compare":
      return Math.max(6, Math.max(scene.leftSide.items.length, scene.rightSide.items.length) * 2);
    case "stat":
      return 5;
    case "pieChart":
      return Math.max(6, scene.segments.length * 1.5);
    case "code": {
      const total = scene.code.reduce((a, l) => a + l.length + 1, 0);
      return Math.max(5, Math.ceil(total / 10) + 2);
    }
    case "steps":
      return Math.max(6, scene.steps.length * 2.5);
    case "cardGrid":
      return Math.max(5, Math.ceil(scene.cards.length / (scene.columns || 3)) * 3);
    case "tree": {
      // 估算节点数
      function countNodes(n: any): number {
        return 1 + (n.children ? n.children.reduce((a: number, c: any) => a + countNodes(c), 0) : 0);
      }
      return Math.max(6, countNodes(scene.root) * 1.5);
    }
    case "table":
      return Math.max(5, scene.rows.length * 1.5 + 2);
    case "map":
      return Math.max(7, scene.locations.length * 1.8 + (scene.connections?.length || 0) * 0.5);
    case "network":
      return Math.max(7, (scene.nodes.length + scene.edges.length) * 1.2);
    default:
      return 5;
  }
}

/**
 * 解析视频脚本，计算每个场景的帧范围
 */
export function parseScript(script: VideoScript): {
  scenes: SceneRuntime[];
  totalDurationInFrames: number;
  fps: number;
  theme: Theme;
} {
  const fps = script.meta.fps || 30;

  let currentFrame = 0;
  const scenes: SceneRuntime[] = script.scenes.map((scene) => {
    const durationSec = scene.duration ?? autoDuration(scene);
    const durationInFrames = Math.round(durationSec * fps);
    const runtime: SceneRuntime = {
      scene,
      startFrame: currentFrame,
      durationInFrames,
      totalFrames: 0, // will fill below
    };
    currentFrame += durationInFrames;
    return runtime;
  });

  // 填充 totalFrames
  scenes.forEach((s) => {
    s.totalFrames = currentFrame;
  });

  return {
    scenes,
    totalDurationInFrames: currentFrame,
    fps,
    theme: script.theme,
  };
}
