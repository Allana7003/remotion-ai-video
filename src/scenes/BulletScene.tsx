import React, { useMemo } from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, BulletSceneData } from "../script/types";
import { SceneContainer, titleStyle, subtitleStyle } from "../components/Background";
import { useFadeIn, useItemEntrance, useItemExit } from "../hooks/useAnimation";

const bulletIcons: Record<string, string> = {
  dot: "●",
  number: "",
  check: "✓",
};

export const BulletScene: React.FC<{
  data: BulletSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();

  const { items } = data;
  const cols = data.columns || 1;
  const style = data.bulletStyle || "dot";
  const timing = data.itemTiming || {};
  const perItemDelay = timing.staggerDelay ?? 8;
  const startOffset = timing.startOffset ?? 30;

  // --- 基于每个 item 的 duration 计算各自的起始帧（累计） ---
  const itemFrames = useMemo(() => {
    const frames: number[] = new Array(items.length);
    const stepFor = (item: typeof items[0]) => {
      return item.duration != null ? item.duration * fps : perItemDelay;
    };
    if (cols === 2) {
      const half = Math.ceil(items.length / 2);
      let cursor = startOffset;
      for (let i = 0; i < half; i++) {
        frames[i] = cursor;
        cursor += stepFor(items[i]);
      }
      cursor = startOffset;
      for (let i = half; i < items.length; i++) {
        frames[i] = cursor;
        cursor += stepFor(items[i]);
      }
    } else {
      let cursor = startOffset;
      for (let i = 0; i < items.length; i++) {
        frames[i] = cursor;
        cursor += stepFor(items[i]);
      }
    }
    return frames;
  }, [items, cols, startOffset, perItemDelay, fps]);

  // --- 标题淡入 ---
  const titleOpacity = useFadeIn(frame, 0, 20);

  // --- 集体退场计算（取最晚出现的 item） ---
  const lastItemRevealFrame = useMemo(() => {
    const lastFrame = Math.max(...itemFrames);
    return lastFrame + Math.round(0.5 * fps);
  }, [itemFrames]);

  const holdFrames = timing.holdFrames ?? 15;
  const exitStartFrame = lastItemRevealFrame + holdFrames;
  const exitDurationFrames = 25;

  // 防止退场起始帧超出场景总时长（item 累计时长 > duration 时）
  const clampedExitStart = Math.min(exitStartFrame, durationInFrames - 1);
  const isExiting = frame >= clampedExitStart;
  const exitProgress = interpolate(
    frame,
    [clampedExitStart, Math.min(clampedExitStart + exitDurationFrames, durationInFrames)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );
  const groupOpacity = interpolate(exitProgress, [0, 1], [1, 0]);

  return (
    <SceneContainer theme={theme}>
      <div style={{ width: "100%", opacity: isExiting ? groupOpacity : 1 }}>
        <h2
          style={{
            ...titleStyle(theme),
            marginBottom: "32px",
            fontSize: "38px",
            opacity: titleOpacity,
          }}
        >
          {data.title}
        </h2>

        <div
          style={{
            display: "flex",
            flexDirection: cols === 2 ? "row" : "column",
            gap: cols === 2 ? "40px" : "0",
            flexWrap: "wrap",
          }}
        >
          {items.map((item, i) => {
            const itemStartFrame = itemFrames[i];
            const itemIndex = i;

            // --- 入场动画（继承场景级 animation） ---
            const entrance = useItemEntrance(frame, itemStartFrame, item.animation?.entrance, fps, data.animation?.entrance);

            // --- 独立退场（继承场景级 animation） ---
            const itemExitDelay = 3;
            const itemExitFrame = clampedExitStart + i * itemExitDelay;
            const exitStyle = useItemExit(frame, itemExitFrame, item.animation?.exit, fps, data.animation?.exit);

            // 合并动画
            let finalOpacity = entrance.opacity;
            let finalTransform = entrance.transform;
            let finalFilter = entrance.filter;
            if (exitStyle) {
              finalOpacity = Math.min(entrance.opacity, exitStyle.opacity);
              finalTransform = exitStyle.transform;
              if (exitStyle.filter && exitStyle.filter !== "none") {
                finalFilter = exitStyle.filter;
              }
            }

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  padding: "14px 0",
                  flex: cols === 2 ? "0 0 calc(50% - 20px)" : "0 0 auto",
                  opacity: finalOpacity,
                  transform: finalTransform,
                  filter: finalFilter,
                }}
              >
                <div
                  style={{
                    minWidth: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: `${theme.primaryColor}30`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: theme.primaryColor,
                    fontSize: style === "check" ? "16px" : "14px",
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {style === "number" ? (itemIndex + 1) : bulletIcons[style] || "●"}
                </div>

                <span
                  style={{
                    ...subtitleStyle(theme),
                    fontSize: "20px",
                    lineHeight: 1.6,
                    paddingTop: "3px",
                  }}
                >
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </SceneContainer>
  );
};
