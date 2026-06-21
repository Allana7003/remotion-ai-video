import React from "react";
import { Theme, SceneData } from "../script/types";
import { TitleScene } from "./TitleScene";
import { BulletScene } from "./BulletScene";
import { ChartScene } from "./ChartScene";
import { QuoteScene } from "./QuoteScene";
import { TimelineScene } from "./TimelineScene";
import { ImageTextScene } from "./ImageTextScene";
import { CompareScene } from "./CompareScene";
import { StatScene } from "./StatScene";
import { PieChartScene } from "./PieChartScene";
import { CodeScene } from "./CodeScene";
import { StepScene } from "./StepScene";
import { CardGridScene } from "./CardGridScene";
import { TreeScene } from "./TreeScene";
import { TableScene } from "./TableScene";
import { MapScene } from "./MapScene";
import { NetworkScene } from "./NetworkScene";

/**
 * 场景注册表：type → 组件映射
 * 新增场景类型时，只需在此注册 + 创建组件
 */
const sceneRegistry: Record<
  string,
  React.FC<{
    data: any;
    theme: Theme;
    durationInFrames: number;
    fps?: number;
  }>
> = {
  title: TitleScene,
  bullets: BulletScene,
  chart: ChartScene,
  quote: QuoteScene,
  timeline: TimelineScene,
  imageText: ImageTextScene,
  compare: CompareScene,
  stat: StatScene,
  pieChart: PieChartScene,
  code: CodeScene,
  steps: StepScene,
  cardGrid: CardGridScene,
  tree: TreeScene,
  table: TableScene,
  map: MapScene,
  network: NetworkScene,
};

/**
 * 场景调度器：根据 type 自动分发到对应的组件
 */
export const SceneDispatcher: React.FC<{
  scene: SceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ scene, theme, durationInFrames, fps }) => {
  const Component = sceneRegistry[scene.type];

  if (!Component) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f0f1a",
          color: "#ff6b6b",
          fontFamily: "system-ui, sans-serif",
          fontSize: "24px",
        }}
      >
        未知场景类型: {scene.type}
      </div>
    );
  }

  return (
    <Component
      data={scene}
      theme={theme}
      durationInFrames={durationInFrames}
      fps={fps}
    />
  );
};
