import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, PieChartSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

// ============================================================
// 环形图 / 饼图场景
//
// 视觉效果：SVG 环形图，扇区逐一展开（stroke-dasharray 动画）
//            + 标签跟随淡入 + 中心显示总数
//
// 技术方案：使用 SVG circle + stroke-dasharray / stroke-dashoffset
//           每个扇区是一个完整的圆，通过 dash 属性裁剪可见部分
//           避免了弧线路径在多扇区衔接时的端点计算偏差
// ============================================================

const COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#f43f5e", "#3b82f6", "#a855f7"];

export const PieChartScene: React.FC<{
  data: PieChartSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { segments, showLabels = true, donut = true, showTotal = true } = data;
  const size = 400;
  const radius = donut ? 140 : 160;
  const cx = size / 2;
  const cy = size / 2;
  const strokeWidth = 40;
  const innerRadius = radius - strokeWidth / 2;
  const circumference = 2 * Math.PI * innerRadius;

  const total = segments.reduce((s, seg) => s + seg.value, 0);

  // 扇区依次展开：每个扇区的延迟
  const segmentDelay = 25; // 帧
  const segmentAnimDuration = 20;

  // 计算累计百分比
  let accumulatedPercent = 0;
  const segmentsWithAngles = segments.map((seg, i) => {
    const percent = seg.value / total;
    const startPercent = accumulatedPercent;
    accumulatedPercent += percent;
    return { ...seg, percent, startPercent, color: seg.color || COLORS[i % COLORS.length] };
  });

  // 中心总数动画
  const totalStart = segments.length * segmentDelay + segmentAnimDuration;
  const totalOpacity = interpolate(frame, [totalStart, totalStart + 15], [0, 1], { extrapolateLeft: "clamp" });

  // 标签列表的淡入
  const labelListOpacity = interpolate(frame, [totalStart + 10, totalStart + 25], [0, 1], { extrapolateLeft: "clamp" });

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "20px", fontSize: "36px", textAlign: "center" }}>
          {data.title}
        </h2>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "50px" }}>
          {/* SVG 环形图 */}
          <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
              {/* 从 12 点钟方向开始（默认 SVG 圆从 3 点开始） */}
              <g transform={`rotate(-90 ${cx} ${cy})`}>
                {/* 背景圆环 */}
                <circle
                  cx={cx} cy={cy} r={innerRadius}
                  fill="none"
                  stroke={`${theme.primaryColor}15`}
                  strokeWidth={strokeWidth}
                />
                {/* 扇区 — 使用 stroke-dasharray 裁剪 */}
                {segmentsWithAngles.map((seg, i) => {
                  const segStartFrame = i * segmentDelay;
                  const progress = interpolate(
                    frame,
                    [segStartFrame, segStartFrame + segmentAnimDuration],
                    [0, 1],
                    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
                  );

                  const visibleLength = circumference * seg.percent * progress;
                  const dashArray = `${Math.max(visibleLength, 1)} ${circumference}`;
                  const dashOffset = -circumference * seg.startPercent;
                  const glowOpacity = interpolate(frame, [segStartFrame, segStartFrame + segmentAnimDuration], [0, 0.6], { extrapolateLeft: "clamp" });

                  return (
                    <circle
                      key={i}
                      cx={cx} cy={cy} r={innerRadius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={strokeWidth}
                      strokeLinecap="butt"
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      style={{ filter: `drop-shadow(0 0 8px ${seg.color}${Math.round(glowOpacity * 80).toString(16).padStart(2, "0")})` }}
                    />
                  );
                })}
              </g>
            </svg>

            {/* 中心总数 */}
            {donut && showTotal && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  textAlign: "center",
                  opacity: totalOpacity,
                }}
              >
                <div style={{ fontFamily: "system-ui, sans-serif", fontSize: "40px", fontWeight: 900, color: theme.textColor || "#fff" }}>
                  {total.toLocaleString()}
                </div>
                <div style={{ fontFamily: "system-ui, sans-serif", fontSize: "14px", color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.5)", marginTop: "4px" }}>
                  总计
                </div>
              </div>
            )}
          </div>

          {/* 图例列表 */}
          {showLabels && (
            <div style={{ opacity: labelListOpacity, minWidth: "200px" }}>
              {segmentsWithAngles.map((seg, i) => {
                const segStartFrame = i * segmentDelay;
                const labelOpacity = interpolate(frame, [segStartFrame + 10, segStartFrame + 20], [0, 1], { extrapolateLeft: "clamp" });

                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      marginBottom: "14px",
                      opacity: labelOpacity,
                    }}
                  >
                    <div
                      style={{
                        width: "14px",
                        height: "14px",
                        borderRadius: "4px",
                        background: seg.color,
                        boxShadow: `0 0 10px ${seg.color}60`,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: "16px", fontWeight: 600, color: theme.textColor || "#fff" }}>
                        {seg.label}
                      </div>
                      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: "14px", color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.6)", marginTop: "2px" }}>
                        {seg.value.toLocaleString()} ({(seg.percent * 100).toFixed(1)}%)
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SceneContainer>
  );
};
