import React, { useMemo } from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, ChartSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

export const ChartScene: React.FC<{
  data: ChartSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();

  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { labels, values, unit } = data;
  const maxValue = Math.max(...values);
  const chartHeight = 400;
  const barWidth = 80;
  const gap = 30;
  const barStartFrame = 30;
  const defaultStagger = 8;

  // --- 基于每个柱子的 duration 计算各自的起始帧（累计） ---
  const barFrames = useMemo(() => {
    const frames: number[] = new Array(values.length);
    let cursor = barStartFrame;
    for (let i = 0; i < values.length; i++) {
      frames[i] = cursor;
      const step = data.durations?.[i] != null ? data.durations![i] * fps : defaultStagger;
      cursor += step;
    }
    return frames;
  }, [values.length, barStartFrame, data.durations, fps, defaultStagger]);

  const colors = data.colors || [
    theme.primaryColor, theme.secondaryColor, "#10b981", "#f59e0b", "#ec4899",
  ];

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "40px", fontSize: "36px", textAlign: "center" }}>
          {data.title}
        </h2>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: `${gap}px`, height: `${chartHeight + 80}px`, padding: "0 20px", position: "relative" }}>
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
            <div key={ratio} style={{ position: "absolute", left: "0", right: "0", bottom: `${80 + ratio * chartHeight}px`, borderTop: `1px solid ${theme.primaryColor}15`, zIndex: 0 }} />
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
            <div key={`l-${ratio}`} style={{ position: "absolute", left: "-10px", bottom: `${75 + ratio * chartHeight}px`, color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.5)", fontSize: "14px", fontWeight: 600, fontFamily: "system-ui, -apple-system, sans-serif", transform: "translateY(50%)" }}>
              {Math.round(maxValue * ratio)}
            </div>
          ))}

          {values.map((value, i) => {
            const barStart = barFrames[i];
            const progress = interpolate(frame, [barStart, barStart + 25], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const barH = (value / maxValue) * chartHeight * progress;
            const color = colors[i % colors.length];
            const valueOpacity = interpolate(frame, [barStart + 15, barStart + 25], [0, 1], { extrapolateLeft: "clamp" });

            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 1 }}>
                <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "18px", fontWeight: 700, color: theme.textColor || "#fff", marginBottom: "8px", opacity: valueOpacity }}>
                  {value}{unit || ""}
                </div>
                <div style={{ width: `${barWidth}px`, height: `${barH}px`, background: `linear-gradient(180deg, ${color} 0%, ${color}88 100%)`, borderRadius: "10px 10px 0 0", boxShadow: `0 0 30px ${color}40` }} />
                <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "15px", fontWeight: 600, color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.7)", marginTop: "12px", textAlign: "center", opacity: progress }}>
                  {labels[i]}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneContainer>
  );
};
