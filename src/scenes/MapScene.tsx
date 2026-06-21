import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, MapSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

// ============================================================
// 地图可视化场景
//
// 视觉效果：抽象风格网格地图背景，定位点逐一弹出
//           点间连线弧形脉冲动画
//           适合展示全球化布局 / 数据分布 / 网络覆盖
// ============================================================

const MAP_COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#3b82f6", "#a855f7", "#14b8a6"];

export const MapScene: React.FC<{
  data: MapSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { locations, connections } = data;

  const titleFadeIn = 20;
  const locationStagger = 18;
  const locationFadeDuration = 15;
  const pulseDuration = 30;
  const connectionDelay = 8;

  // SVG 尺寸
  const svgW = 900;
  const svgH = 500;
  const pad = 50;

  function mapX(lx: number): number {
    return pad + lx * (svgW - pad * 2);
  }
  function mapY(ly: number): number {
    return pad + ly * (svgH - pad * 2);
  }

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%", position: "relative" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "16px", fontSize: "34px", textAlign: "center" }}>
          {data.title}
        </h2>

        <div style={{ transform: "scale(1.5)", transformOrigin: "center top" }}>
        {data.mapLabel && (
          <div style={{
            textAlign: "center", fontFamily: "system-ui, sans-serif",
            fontSize: "13px", color: theme.secondaryTextColor || "rgba(199,210,254,0.5)",
            marginBottom: "12px",
          }}>
            {data.mapLabel}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "center" }}>
          <svg width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`}>
            {/* 网格背景 - 经纬线 */}
            {Array.from({ length: 7 }).map((_, i) => (
              <line
                key={`h${i}`}
                x1={pad} y1={pad + (svgH - pad * 2) * (i / 6)}
                x2={svgW - pad} y2={pad + (svgH - pad * 2) * (i / 6)}
                stroke={theme.primaryColor}
                strokeOpacity={0.08}
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            ))}
            {Array.from({ length: 9 }).map((_, i) => (
              <line
                key={`v${i}`}
                x1={pad + (svgW - pad * 2) * (i / 8)}
                y1={pad}
                x2={pad + (svgW - pad * 2) * (i / 8)}
                y2={svgH - pad}
                stroke={theme.primaryColor}
                strokeOpacity={0.08}
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            ))}

            {/* 大陆轮廓示意 - 抽象多边形 */}
            <path
              d="M 120 180 Q 180 100, 280 120 Q 350 140, 380 200 Q 400 280, 340 340 Q 280 400, 200 380 Q 120 360, 100 280 Z"
              fill={theme.primaryColor}
              fillOpacity={0.04}
              stroke={theme.primaryColor}
              strokeOpacity={0.12}
              strokeWidth="1"
            />
            <path
              d="M 450 150 Q 520 80, 620 100 Q 720 120, 780 180 Q 820 260, 780 340 Q 720 400, 620 380 Q 520 360, 480 300 Z"
              fill={theme.primaryColor}
              fillOpacity={0.04}
              stroke={theme.primaryColor}
              strokeOpacity={0.12}
              strokeWidth="1"
            />
            <path
              d="M 650 380 Q 700 340, 760 360 Q 800 400, 780 450 Q 740 480, 680 460 Z"
              fill={theme.primaryColor}
              fillOpacity={0.04}
              stroke={theme.primaryColor}
              strokeOpacity={0.12}
              strokeWidth="1"
            />
            <path
              d="M 200 420 Q 260 390, 320 420 Q 360 460, 300 480 Q 240 490, 180 460 Z"
              fill={theme.primaryColor}
              fillOpacity={0.04}
              stroke={theme.primaryColor}
              strokeOpacity={0.12}
              strokeWidth="1"
            />

            {/* 连接线（在定位点下方绘制） */}
            {connections?.map((conn, ci) => {
              const from = locations[conn.from];
              const to = locations[conn.to];
              if (!from || !to) return null;

              const fromStart = titleFadeIn + 10 + conn.from * locationStagger;
              const toStart = titleFadeIn + 10 + conn.to * locationStagger;
              const connStart = Math.max(fromStart, toStart) + connectionDelay;

              const connProgress = interpolate(frame, [connStart, connStart + 25], [0, 1], {
                extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic),
              });
              const connOpacity = interpolate(frame, [connStart + 10, connStart + 20], [0, 0.5], {
                extrapolateLeft: "clamp",
              });

              const x1 = mapX(from.x);
              const y1 = mapY(from.y);
              const x2 = mapX(to.x);
              const y2 = mapY(to.y);

              // 弧线
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2 - 60;
              const pathD = `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`;
              const lineLen = 600;

              return (
                <g key={`conn-${ci}`} opacity={connOpacity}>
                  {/* 发光底层 */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={conn.color || theme.secondaryColor}
                    strokeWidth="4"
                    strokeOpacity={0.15}
                    strokeDasharray={`${connProgress * lineLen} ${lineLen}`}
                    strokeLinecap="round"
                  />
                  {/* 实线 */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={conn.color || theme.secondaryColor}
                    strokeWidth="2"
                    strokeOpacity={0.6}
                    strokeDasharray={`${connProgress * lineLen} ${lineLen}`}
                    strokeLinecap="round"
                  />
                  {/* 脉冲光点 */}
                  {connProgress > 0 && connProgress < 1 && (
                    <circle
                      r="4"
                      fill={conn.color || theme.secondaryColor}
                      opacity={0.8}
                      filter={`drop-shadow(0 0 6px ${conn.color || theme.secondaryColor})`}
                    >
                      <animateMotion
                        dur="0.01s"
                        repeatCount="1"
                        path={pathD}
                        begin="0s"
                        keyPoints={`${connProgress};${connProgress}`}
                        keyTimes="0;1"
                        calcMode="linear"
                        fill="freeze"
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* 定位点 */}
            {locations.map((loc, i) => {
              const locStart = titleFadeIn + 10 + i * locationStagger;
              const locOpacity = interpolate(frame, [locStart, locStart + locationFadeDuration], [0, 1], {
                extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic),
              });
              const locScale = interpolate(frame, [locStart, locStart + locationFadeDuration], [0, 1], {
                extrapolateLeft: "clamp", easing: Easing.out(Easing.back),
              });
              const labelOpacity = interpolate(frame, [locStart + 8, locStart + locationFadeDuration + 8], [0, 1], {
                extrapolateLeft: "clamp",
              });

              // 脉冲环
              const pulsePhase = (frame - locStart) % pulseDuration;
              const pulseScale = interpolate(pulsePhase, [0, pulseDuration], [1, 2.5], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              const pulseOpacity = interpolate(pulsePhase, [0, pulseDuration], [0.6, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });

              const x = mapX(loc.x);
              const y = mapY(loc.y);
              const color = loc.color || MAP_COLORS[i % MAP_COLORS.length];
              const dotRadius = Math.max(6, (loc.value ? Math.min(loc.value / 50, 16) : 8));

              return (
                <g key={`loc-${i}`} opacity={locOpacity}>
                  {/* 脉冲环 */}
                  <circle
                    cx={x} cy={y}
                    r={dotRadius * pulseScale}
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    opacity={pulseOpacity * 0.5}
                  />
                  {/* 外发光 */}
                  <circle
                    cx={x} cy={y}
                    r={dotRadius * 2.5}
                    fill={color}
                    opacity={0.08}
                    transform={`scale(${locScale})`}
                    style={{ transformOrigin: `${x}px ${y}px` }}
                  />
                  {/* 定位点 */}
                  <circle
                    cx={x} cy={y}
                    r={dotRadius}
                    fill={color}
                    opacity={0.3}
                    transform={`scale(${locScale})`}
                    style={{ transformOrigin: `${x}px ${y}px` }}
                  />
                  <circle
                    cx={x} cy={y}
                    r={dotRadius * 0.5}
                    fill={color}
                    transform={`scale(${locScale})`}
                    style={{ transformOrigin: `${x}px ${y}px` }}
                    filter={`drop-shadow(0 0 8px ${color})`}
                  />
                  {/* 标签 */}
                  <text
                    x={x}
                    y={y + dotRadius + 18}
                    textAnchor="middle"
                    fill={theme.textColor || "#fff"}
                    fontFamily="system-ui, sans-serif"
                    fontSize="13"
                    fontWeight={600}
                    opacity={labelOpacity}
                  >
                    {loc.name}
                  </text>
                  {/* 描述 */}
                  {loc.description && (
                    <text
                      x={x}
                      y={y + dotRadius + 34}
                      textAnchor="middle"
                      fill={theme.secondaryTextColor || "rgba(199,210,254,0.6)"}
                      fontFamily="system-ui, sans-serif"
                      fontSize="11"
                      opacity={labelOpacity}
                    >
                      {loc.description}
                    </text>
                  )}
                  {/* 数值 */}
                  {loc.value !== undefined && (
                    <text
                      x={x}
                      y={y - dotRadius - 8}
                      textAnchor="middle"
                      fill={color}
                      fontFamily="system-ui, sans-serif"
                      fontSize="16"
                      fontWeight={800}
                      opacity={labelOpacity}
                    >
                      {loc.value.toLocaleString()}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        </div>
      </div>
    </SceneContainer>
  );
};
