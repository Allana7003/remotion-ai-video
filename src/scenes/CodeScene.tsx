import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, CodeSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

// ============================================================
// 代码展示场景
//
// 视觉效果：终端风格窗口，代码逐行淡入显示 + 光标闪烁
//           行号 + 语法着色 + 模拟终端标题栏
// ============================================================

// 简易关键词着色映射
const KEYWORD_COLORS: Record<string, string> = {
  "function": "#c084fc",
  "const": "#60a5fa",
  "let": "#60a5fa",
  "var": "#60a5fa",
  "return": "#f472b6",
  "if": "#f472b6",
  "else": "#f472b6",
  "for": "#f472b6",
  "while": "#f472b6",
  "import": "#c084fc",
  "from": "#c084fc",
  "export": "#c084fc",
  "default": "#c084fc",
  "class": "#c084fc",
  "new": "#c084fc",
  "async": "#f472b6",
  "await": "#f472b6",
  "true": "#34d399",
  "false": "#34d399",
  "null": "#34d399",
  "undefined": "#34d399",
};

function highlightLine(line: string, lineIdx: number): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const parts = line.split(/(\/\/.*|".*?"|'.*?'|\b\w+\b|\d+\.?\d*|[{}()\[\];:,.\-+*/=<>!&|])/g);

  parts.forEach((part, idx) => {
    if (!part) return;
    // 注释
    if (part.startsWith("//")) {
      tokens.push(<span key={idx} style={{ color: "#6b7280", fontStyle: "italic" }}>{part}</span>);
    }
    // 字符串
    else if ((part.startsWith('"') && part.endsWith('"')) || (part.startsWith("'") && part.endsWith("'"))) {
      tokens.push(<span key={idx} style={{ color: "#34d399" }}>{part}</span>);
    }
    // 数字
    else if (/^\d+\.?\d*$/.test(part)) {
      tokens.push(<span key={idx} style={{ color: "#f59e0b" }}>{part}</span>);
    }
    // 关键词
    else if (KEYWORD_COLORS[part]) {
      tokens.push(<span key={idx} style={{ color: KEYWORD_COLORS[part] }}>{part}</span>);
    }
    // 符号
    else if (/^[{}()\[\];:,.\-+*/=<>!&|]$/.test(part)) {
      tokens.push(<span key={idx} style={{ color: "#94a3b8" }}>{part}</span>);
    }
    // 普通文本
    else {
      tokens.push(<span key={idx} style={{ color: "#e2e8f0" }}>{part}</span>);
    }
  });

  return tokens;
}

export const CodeScene: React.FC<{
  data: CodeSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { code, showLineNumbers = true } = data;

  // 逐行显示：每行延迟 8 帧，每行渐入 10 帧
  const startDelay = 30;
  const lineStagger = 8;
  const lineFadeDuration = 10;

  // 光标闪烁
  const cursorBlink = interpolate(frame % 20, [0, 10, 11, 20], [1, 1, 0, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 当前可见的最大行索引
  const totalLines = code.length;
  const totalLineFrames = startDelay + totalLines * lineStagger;
  const maxVisibleLine = Math.min(
    Math.floor(
      interpolate(frame, [startDelay, totalLineFrames], [0, totalLines], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    ),
    totalLines
  );
  const lastLineFullyVisible = maxVisibleLine >= totalLines;

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%" }}>
        {data.title && (
          <h2 style={{ ...titleStyle(theme), marginBottom: "24px", fontSize: "30px" }}>
            {data.title}
          </h2>
        )}

        {/* 终端窗口 */}
        <div
          style={{
            background: "#1a1a2e",
            borderRadius: "16px",
            border: `1px solid ${theme.primaryColor}30`,
            overflow: "hidden",
            boxShadow: `0 0 60px ${theme.primaryColor}20`,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
            fontSize: "17px",
            lineHeight: 1.7,
          }}
        >
          {/* 标题栏 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "14px 20px",
              background: "rgba(0,0,0,0.3)",
              borderBottom: `1px solid ${theme.primaryColor}20`,
            }}
          >
            <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#ef4444" }} />
            <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#f59e0b" }} />
            <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#10b981" }} />
            <div style={{ flex: 1, textAlign: "center", fontSize: "13px", color: "rgba(255,255,255,0.4)", fontFamily: "system-ui, sans-serif" }}>
              {data.language || "code"} — {code.length} lines
            </div>
          </div>

          {/* 代码区域 */}
          <div style={{ padding: "20px 0" }}>
            {code.map((line, lineIdx) => {
              const lineVisible = maxVisibleLine > lineIdx;
              const isCurrentLine = maxVisibleLine === lineIdx;
              const lineStart = startDelay + lineIdx * lineStagger;
              const lineOpacity = interpolate(
                frame,
                [lineStart, lineStart + lineFadeDuration],
                [0, 1],
                { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
              );
              const showCursor = isCurrentLine && !lastLineFullyVisible;

              return (
                <div
                  key={lineIdx}
                  style={{
                    display: "flex",
                    padding: "0 20px",
                    minHeight: "1.7em",
                    opacity: lineVisible || isCurrentLine ? lineOpacity : 0,
                  }}
                >
                  {/* 行号 */}
                  {showLineNumbers && (
                    <div
                      style={{
                        minWidth: "40px",
                        textAlign: "right",
                        paddingRight: "20px",
                        color: "rgba(255,255,255,0.2)",
                        userSelect: "none",
                        fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
                      }}
                    >
                      {lineIdx + 1}
                    </div>
                  )}
                  {/* 代码内容 */}
                  <div style={{ whiteSpace: "pre", flex: 1, position: "relative" }}>
                    {highlightLine(line, lineIdx)}
                    {showCursor && (
                      <span
                        style={{
                          display: "inline-block",
                          width: "2px",
                          height: "1.1em",
                          background: theme.primaryColor,
                          opacity: cursorBlink,
                          marginLeft: "2px",
                          verticalAlign: "text-bottom",
                          boxShadow: `0 0 6px ${theme.primaryColor}`,
                        }}
                      />
                    )}
                    {lastLineFullyVisible && lineIdx === code.length - 1 && (
                      <span
                        style={{
                          display: "inline-block",
                          width: "2px",
                          height: "1.1em",
                          background: theme.primaryColor,
                          opacity: cursorBlink,
                          marginLeft: "2px",
                          verticalAlign: "text-bottom",
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SceneContainer>
  );
};
