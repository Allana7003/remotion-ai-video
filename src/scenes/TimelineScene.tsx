import React, { useMemo } from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, TimelineSceneData } from "../script/types";
import { SceneContainer, cardStyle, titleStyle } from "../components/Background";
import { useFadeIn, useItemEntrance, useItemExit } from "../hooks/useAnimation";

// =================================================================

export const TimelineScene: React.FC<{
  data: TimelineSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();

  const { items } = data;
  const timing = data.itemTiming || {};
  const staggerDelay = timing.staggerDelay ?? 15;
  const startOffset = timing.startOffset ?? 35;
  const itemEntranceFrames = 10;

  // --- 基于每个 item 的 duration 计算各自的起始帧（累计） ---
  const itemFrames = useMemo(() => {
    const frames: number[] = new Array(items.length);
    let cursor = startOffset;
    for (let i = 0; i < items.length; i++) {
      frames[i] = cursor;
      const step = items[i].duration != null ? items[i].duration! * fps : staggerDelay;
      cursor += step;
    }
    return frames;
  }, [items, startOffset, staggerDelay, fps]);

  // 计算入场和集体退场的时间轴
  const { lastItemRevealFrame, exitStartFrame, exitDurationFrames } = useMemo(() => {
    const lastFrame = itemFrames[itemFrames.length - 1] ?? startOffset;
    const lastReveal = lastFrame + itemEntranceFrames;
    const holdFrames = timing.holdFrames ?? 20;
    const exitStart = lastReveal + holdFrames;
    const exitDur = 30;
    return {
      lastItemRevealFrame: lastReveal,
      exitStartFrame: exitStart,
      exitDurationFrames: exitDur,
    };
  }, [itemFrames]);

  // --- 标题淡入 ---
  const titleOpacity = useFadeIn(frame, 0, 20);

  // --- 集体退场（只有没有独立退场的 item 才走这里） ---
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
            marginBottom: "30px",
            fontSize: "36px",
            opacity: titleOpacity,
          }}
        >
          {data.title}
        </h2>

        <div style={{ position: "relative", paddingLeft: "30px", marginTop: "10px" }}>
          {/* 时间轴竖线 */}
          <div
            style={{
              position: "absolute",
              left: "8px",
              top: "0",
              bottom: "0",
              width: "3px",
              background: `linear-gradient(180deg, ${theme.primaryColor}40, ${theme.primaryColor}80, ${theme.primaryColor}40)`,
              borderRadius: "2px",
            }}
          />

          {items.map((item, i) => {
            const itemStart = itemFrames[i];
            const show = frame >= itemStart;

            // --- 入场动画（继承场景级 animation） ---
            const entrance = useItemEntrance(frame, itemStart, item.animation?.entrance, fps, data.animation?.entrance);

            // --- 独立退场（继承场景级 animation） ---
            const itemExitDelay = 4; // 每个 item 退场错开 4 帧
            const itemExitFrame = clampedExitStart + i * itemExitDelay;
            const exitStyle = useItemExit(frame, itemExitFrame, item.animation?.exit, fps, data.animation?.exit);

            // 合并：如果 item 有独立退场就用它，否则用集体退场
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

            if (!show) return null;

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: "20px",
                  marginBottom: "20px",
                  opacity: finalOpacity,
                  transform: finalTransform,
                  filter: finalFilter,
                }}
              >
                {/* 时间轴圆点 */}
                <div style={{
                  position: "absolute", left: "0", width: "19px", height: "19px",
                  borderRadius: "50%", background: theme.backgroundColor,
                  border: `3px solid ${theme.primaryColor}`,
                  boxShadow: `0 0 12px ${theme.primaryColor}50`,
                  zIndex: 1, transform: "translateX(-8px)", marginTop: "4px"
                }} />
                <div style={{ minWidth: "70px", fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "18px", fontWeight: 700, color: theme.primaryColor, paddingTop: "2px", paddingLeft: "20px" }}>
                  {item.date}
                </div>
                <div style={{ ...cardStyle(theme), padding: "16px 24px", flex: 1 }}>
                  <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "18px", fontWeight: 700, color: theme.textColor || "#ffffff", marginBottom: "4px" }}>
                    {item.title}
                  </div>
                  <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "15px", fontWeight: 400, color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.7)", lineHeight: 1.5 }}>
                    {item.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneContainer>
  );
};
