import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, NetworkSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

// ============================================================
// 网络关系图场景
//
// 视觉效果：节点-边关系网络拓扑图，节点依次弹出
//           边逐条描画，带方向脉冲光效
//           适合展示知识图谱 / 社交网络 / 系统架构
// ============================================================

const NODE_COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#3b82f6", "#a855f7", "#14b8a6"];
const NODE_ICONS: Record<string, string> = {
  brain: "🧠", data: "📊", code: "💻", chat: "💬",
  robot: "🤖", star: "⭐", target: "🎯", light: "💡",
  gear: "⚙️", lock: "🔒", globe: "🌍", book: "📚",
};

export const NetworkScene: React.FC<{
  data: NetworkSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { nodes, edges } = data;
  const titleFadeIn = 20;
  const nodeStagger = 15;
  const nodeFadeDuration = 14;
  const edgeStagger = 6;

  const svgW = 900;
  const svgH = 500;
  const pad = 60;

  function nx(ux: number): number { return pad + ux * (svgW - pad * 2); }
  function ny(uy: number): number { return pad + uy * (svgH - pad * 2); }

  // 计算边出场顺序——连接两个节点都显示后才画边
  function edgeVisibleFrame(edgeIdx: number): number {
    const e = edges[edgeIdx];
    const fromFrame = titleFadeIn + 10 + e.from * nodeStagger + nodeFadeDuration;
    const toFrame = titleFadeIn + 10 + e.to * nodeStagger + nodeFadeDuration;
    return Math.max(fromFrame, toFrame) + edgeStagger * edgeIdx;
  }

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%", position: "relative" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "16px", fontSize: "34px", textAlign: "center" }}>
          {data.title}
        </h2>

        <div style={{ transform: "scale(1.5)", transformOrigin: "center top" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <svg width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`}>
            {/* 背景点缀 - 极淡的径向渐变圆 */}
            {nodes.map((n, i) => (
              <circle
                key={`bg-${i}`}
                cx={nx(n.x)} cy={ny(n.y)}
                r="80"
                fill={n.color || NODE_COLORS[i % NODE_COLORS.length]}
                opacity={0.03}
              />
            ))}

            {/* 边 */}
            {edges.map((edge, ei) => {
              const from = nodes[edge.from];
              const to = nodes[edge.to];
              if (!from || !to) return null;

              const eStart = edgeVisibleFrame(ei);
              const eProgress = interpolate(frame, [eStart, eStart + 20], [0, 1], {
                extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic),
              });
              const eOpacity = interpolate(frame, [eStart, eStart + 10], [0, 0.7], {
                extrapolateLeft: "clamp",
              });

              const x1 = nx(from.x);
              const y1 = ny(from.y);
              const x2 = nx(to.x);
              const y2 = ny(to.y);
              const color = edge.color || theme.primaryColor;
              const width = edge.width || 2;
              const lineLen = 600;

              return (
                <g key={`edge-${ei}`} opacity={eOpacity}>
                  {/* 发光底层 */}
                  <line
                    x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={color}
                    strokeWidth={width + 4}
                    strokeOpacity={0.1}
                    strokeDasharray={`${eProgress * lineLen} ${lineLen}`}
                    strokeLinecap="round"
                  />
                  {/* 主线 */}
                  <line
                    x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={color}
                    strokeWidth={width}
                    strokeOpacity={0.6}
                    strokeDasharray={`${eProgress * lineLen} ${lineLen}`}
                    strokeLinecap="round"
                  />
                  {/* 标签（边中点） */}
                  {edge.label && eProgress > 0.8 && (
                    <text
                      x={(x1 + x2) / 2}
                      y={(y1 + y2) / 2 - 8}
                      textAnchor="middle"
                      fill={theme.secondaryTextColor || "rgba(199,210,254,0.5)"}
                      fontFamily="system-ui, sans-serif"
                      fontSize="11"
                      opacity={eOpacity * 0.8}
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* 节点 */}
            {nodes.map((node, i) => {
              const nStart = titleFadeIn + 10 + i * nodeStagger;
              const nOpacity = interpolate(frame, [nStart, nStart + nodeFadeDuration], [0, 1], {
                extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic),
              });
              const nScale = interpolate(frame, [nStart, nStart + nodeFadeDuration], [0, 1], {
                extrapolateLeft: "clamp", easing: Easing.out(Easing.back),
              });
              const labelOpacity = interpolate(frame, [nStart + 8, nStart + nodeFadeDuration + 8], [0, 1], {
                extrapolateLeft: "clamp",
              });
              const showEdgeLabels = node.size && node.size > 20;

              const x = nx(node.x);
              const y = ny(node.y);
              const color = node.color || NODE_COLORS[i % NODE_COLORS.length];
              const r = node.size || 22;
              const icon = node.icon ? NODE_ICONS[node.icon] || "🔹" : null;

              return (
                <g key={`node-${i}`} opacity={nOpacity}>
                  {/* 发光圈 */}
                  <circle
                    cx={x} cy={y}
                    r={r * 1.8}
                    fill={color}
                    opacity={0.06 * nScale}
                  />
                  {/* 外环 */}
                  <circle
                    cx={x} cy={y}
                    r={r * 1.15}
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    strokeOpacity={0.3}
                    transform={`scale(${nScale})`}
                    style={{ transformOrigin: `${x}px ${y}px` }}
                  />
                  {/* 节点主体 */}
                  <circle
                    cx={x} cy={y}
                    r={r}
                    fill={`${color}18`}
                    stroke={color}
                    strokeWidth="2.5"
                    transform={`scale(${nScale})`}
                    style={{ transformOrigin: `${x}px ${y}px` }}
                    filter={`drop-shadow(0 0 15px ${color}30)`}
                  />
                  {/* 节点内圆 */}
                  <circle
                    cx={x} cy={y}
                    r={r * 0.55}
                    fill={color}
                    opacity={0.8}
                    transform={`scale(${nScale})`}
                    style={{ transformOrigin: `${x}px ${y}px` }}
                  />
                  {/* Emoji 图标 */}
                  {icon && (
                    <text
                      x={x}
                      y={y + 6}
                      textAnchor="middle"
                      fontSize={r * 0.65}
                      transform={`scale(${nScale})`}
                      style={{ transformOrigin: `${x}px ${y}px` }}
                    >
                      {icon}
                    </text>
                  )}
                  {/* 标签 */}
                  <text
                    x={x}
                    y={y + r + (showEdgeLabels ? 20 : 18)}
                    textAnchor="middle"
                    fill={theme.textColor || "#fff"}
                    fontFamily="system-ui, sans-serif"
                    fontSize={showEdgeLabels ? "14" : "13"}
                    fontWeight={600}
                    opacity={labelOpacity}
                  >
                    {node.name}
                  </text>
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
