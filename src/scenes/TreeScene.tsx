import React, { useMemo } from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, TreeSceneData, TreeNode } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

// ============================================================
// 树形层级场景
//
// 视觉效果：多层树形结构，根 → 子 → 孙 逐层展开
//           节点圆形 + 标签，连接线描边动画
//           适合展示组织架构 / 分类体系 / 知识结构
// ============================================================

const NODE_COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#3b82f6", "#a855f7", "#14b8a6"];

interface FlatNode {
  id: number;
  name: string;
  value?: number;
  color: string;
  level: number;
  parentId: number | null;
  childIndex: number;
  xFrac: number; // 归一化 X 位置 0-1，子节点聚类在父节点范围内
}

/** 将树展平为层序列表，同时计算聚类布局位置 */
function flattenTree(root: TreeNode, colors: string[]): FlatNode[] {
  const result: FlatNode[] = [];
  let idCounter = 0;

  // 先递归计算每个节点的 xFrac（子节点在父节点范围内均匀分布）
  function computeXFrac(node: TreeNode, rangeStart: number, rangeEnd: number) {
    node = { ...node }; // 不修改原始数据
    const mid = (rangeStart + rangeEnd) / 2;
    if (node.children) {
      const n = node.children.length;
      node.children.forEach((child, i) => {
        const childStart = rangeStart + (rangeEnd - rangeStart) * (i / n);
        const childEnd = rangeStart + (rangeEnd - rangeStart) * ((i + 1) / n);
        computeXFrac(child, childStart, childEnd);
      });
    }
  }
  computeXFrac(root, 0, 1);

  function walk(node: TreeNode, level: number, parentId: number | null, childIndex: number, rangeStart: number, rangeEnd: number) {
    const id = idCounter++;
    result.push({
      id,
      name: node.name,
      value: node.value,
      color: node.color || colors[id % colors.length],
      level,
      parentId,
      childIndex,
      xFrac: (rangeStart + rangeEnd) / 2,
    });
    if (node.children) {
      const n = node.children.length;
      node.children.forEach((child, idx) => {
        const childStart = rangeStart + (rangeEnd - rangeStart) * (idx / n);
        const childEnd = rangeStart + (rangeEnd - rangeStart) * ((idx + 1) / n);
        walk(child, level + 1, id, idx, childStart, childEnd);
      });
    }
  }

  walk(root, 0, null, 0, 0, 1);
  return result;
}

/** 计算每层的节点数 */
function levelCounts(nodes: FlatNode[]): number[] {
  const maxLevel = Math.max(...nodes.map((n) => n.level));
  const counts = new Array(maxLevel + 1).fill(0);
  nodes.forEach((n) => counts[n.level]++);
  return counts;
}

export const TreeScene: React.FC<{
  data: TreeSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { root, nodeSize = 30 } = data;
  const flatNodes = useMemo(() => flattenTree(root, NODE_COLORS), [root]);
  const lc = useMemo(() => levelCounts(flatNodes), [flatNodes]);
  const maxLevel = lc.length - 1;

  const titleFadeIn = 20;
  const levelStagger = 25; // 每层延迟
  const nodeStagger = 6;   // 同层节点延迟
  const lineDrawDuration = 15;

  // 计算每个节点的出场帧
  function nodeStartFrame(node: FlatNode): number {
    return titleFadeIn + 10 + node.level * levelStagger + node.childIndex * nodeStagger;
  }

  // 计算连接线出场帧
  function edgeStartFrame(node: FlatNode): number {
    if (node.parentId === null) return 0;
    return Math.max(nodeStartFrame(flatNodes[node.parentId]), nodeStartFrame(node)) + 5;
  }

  const totalAnimEnd = titleFadeIn + 10 + maxLevel * levelStagger + (Math.max(...lc) * nodeStagger) + 30;

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%", height: "100%", position: "relative" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "20px", fontSize: "34px", textAlign: "center" }}>
          {data.title}
        </h2>

        <svg
          width="100%"
          height="75%"
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid meet"
          style={{ display: "block", margin: "0 auto" }}
        >
          {/* 先画连接线（在节点下方） */}
          {flatNodes.map((node) => {
            if (node.parentId === null) return null;
            const parent = flatNodes[node.parentId];
            const parentX = getNodeX(parent, 1000);
            const parentY = getNodeY(parent, 600, maxLevel);
            const childX = getNodeX(node, 1000);
            const childY = getNodeY(node, 600, maxLevel);

            const esf = edgeStartFrame(node);
            const lineProgress = interpolate(frame, [esf, esf + lineDrawDuration], [0, 1], {
              extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic),
            });
            const lineOpacity = interpolate(frame, [esf + lineDrawDuration - 5, esf + lineDrawDuration], [0, 0.6], {
              extrapolateLeft: "clamp",
            });

            // 贝塞尔曲线：从父底部到子顶部
            const midY = (parentY + childY) / 2;
            const pathD = `M ${parentX} ${parentY + nodeSize / 2} C ${parentX} ${midY}, ${childX} ${midY}, ${childX} ${childY - nodeSize / 2}`;

            return (
              <g key={`edge-${node.id}`}>
                {/* 发光背景线 */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={parent.color}
                  strokeWidth="3"
                  strokeOpacity={0.15 * lineOpacity}
                  strokeDasharray={lineProgress * 1000}
                  strokeDashoffset={1000}
                  style={{ transition: "none" }}
                />
                {/* 主线 */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={parent.color}
                  strokeWidth="2"
                  strokeOpacity={0.5 * lineOpacity}
                  strokeDasharray={lineProgress * 1000}
                  strokeDashoffset={1000}
                  style={{ transition: "none" }}
                />
              </g>
            );
          })}

          {/* 节点 */}
          {flatNodes.map((node) => {
            const nsf = nodeStartFrame(node);
            const nodeOpacity = interpolate(frame, [nsf, nsf + 12], [0, 1], {
              extrapolateLeft: "clamp", easing: Easing.out(Easing.back),
            });
            const nodeScale = interpolate(frame, [nsf, nsf + 15], [0, 1], {
              extrapolateLeft: "clamp", easing: Easing.out(Easing.back),
            });
            const labelOpacity = interpolate(frame, [nsf + 8, nsf + 18], [0, 1], {
              extrapolateLeft: "clamp",
            });
            const glowIntensity = interpolate(frame, [nsf, nsf + 20, nsf + 40], [0, 0.8, 0.3], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });

            const cx = getNodeX(node, 1000);
            const cy = getNodeY(node, 600, maxLevel);
            const size = nodeSize;
            const isRoot = node.parentId === null;
            const actualSize = isRoot ? size * 1.3 : size;

            return (
              <g key={`node-${node.id}`} opacity={nodeOpacity}>
                {/* 发光圈 */}
                <circle
                  cx={cx} cy={cy} r={actualSize * 1.6}
                  fill={node.color}
                  opacity={glowIntensity * 0.2}
                />
                {/* 外光环 */}
                <circle
                  cx={cx} cy={cy} r={actualSize * 1.2}
                  fill="none"
                  stroke={node.color}
                  strokeWidth="1.5"
                  opacity={glowIntensity * 0.4}
                />
                {/* 节点主体 */}
                <circle
                  cx={cx} cy={cy} r={actualSize}
                  fill={`${node.color}25`}
                  stroke={node.color}
                  strokeWidth="2.5"
                  transform={`scale(${nodeScale})`}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                />
                {/* 节点内圆 */}
                <circle
                  cx={cx} cy={cy} r={actualSize * 0.45}
                  fill={node.color}
                  opacity={0.9}
                  transform={`scale(${nodeScale})`}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                />
                {/* 标签（节点上方，远离连接线） */}
                {node.value !== undefined && (
                  <text
                    x={cx}
                    y={cy - actualSize - 22}
                    textAnchor="middle"
                    fill={theme.secondaryTextColor || "rgba(199,210,254,0.6)"}
                    fontFamily="system-ui, sans-serif"
                    fontSize="11"
                    opacity={labelOpacity}
                  >
                    {node.value.toLocaleString()}
                  </text>
                )}
                <text
                  x={cx}
                  y={cy - actualSize - 6}
                  textAnchor="middle"
                  fill={theme.textColor || "#fff"}
                  fontFamily="system-ui, sans-serif"
                  fontSize={isRoot ? "15" : "13"}
                  fontWeight={isRoot ? 700 : 500}
                  opacity={labelOpacity}
                >
                  {node.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </SceneContainer>
  );
};

// 布局辅助函数

function getNodeX(node: FlatNode, svgWidth: number): number {
  return node.xFrac * svgWidth;
}

function getNodeY(node: FlatNode, svgHeight: number, maxLevel: number): number {
  if (maxLevel === 0) return svgHeight / 2;
  const topMargin = 60;
  const bottomMargin = 80;
  const available = svgHeight - topMargin - bottomMargin;
  return topMargin + (node.level / maxLevel) * available;
}
