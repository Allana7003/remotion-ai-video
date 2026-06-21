import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, TableSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

// ============================================================
// 数据表格场景
//
// 视觉效果：精致数据表格，表头深色背景镶边
//           行逐行淡入，支持进度条列、高亮行
//           行列分割线精致，毛玻璃表头
// ============================================================

export const TableScene: React.FC<{
  data: TableSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { headers, rows, barColumn, barColor, unit } = data;
  const titleFadeIn = 20;
  const rowStagger = 8;
  const rowFadeDuration = 12;
  const headerFadeIn = titleFadeIn + 10;

  // 计算最大数值用于进度条
  const maxBarValue = barColumn !== undefined
    ? Math.max(...rows.map((r) => {
        const val = parseFloat(r.cells[barColumn!]);
        return isNaN(val) ? 0 : val;
      }), 1)
    : 1;

  const columnWidths = headers.map((_, ci) => {
    const maxLen = Math.max(
      headers[ci].length,
      ...rows.map((r) => (r.cells[ci] || "").length)
    );
    return Math.max(120, Math.min(320, maxLen * 16 + 24));
  });
  const totalWidth = columnWidths.reduce((a, b) => a + b, 0);

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "24px", fontSize: "34px", textAlign: "center" }}>
          {data.title}
        </h2>

        <div style={{ transform: "scale(1.5)", transformOrigin: "center top" }}>
        <div style={{
          display: "flex", justifyContent: "center", padding: "0 30px",
        }}>
          <div style={{
            background: "rgba(20, 20, 40, 0.6)",
            borderRadius: "16px",
            border: `1px solid ${theme.primaryColor}20`,
            overflow: "hidden",
            backdropFilter: "blur(10px)",
            minWidth: Math.min(totalWidth, 900),
          }}>
            {/* 表头 */}
            <div
              style={{
                display: "flex",
                background: `linear-gradient(135deg, ${theme.primaryColor}30, ${theme.secondaryColor}20)`,
                borderBottom: `2px solid ${theme.primaryColor}40`,
              }}
            >
              {headers.map((h, ci) => {
                const headerOpacity = interpolate(frame, [headerFadeIn, headerFadeIn + 10], [0, 1], { extrapolateLeft: "clamp" });
                return (
                  <div
                    key={ci}
                    style={{
                      width: columnWidths[ci],
                      padding: "16px 18px",
                      fontFamily: "system-ui, sans-serif",
                      fontSize: "17px",
                      fontWeight: 700,
                      color: theme.textColor || "#fff",
                      letterSpacing: "0.5px",
                      whiteSpace: "nowrap",
                      opacity: headerOpacity,
                      borderRight: ci < headers.length - 1 ? `1px solid ${theme.primaryColor}15` : "none",
                    }}
                  >
                    {h}
                  </div>
                );
              })}
            </div>

            {/* 数据行 */}
            {rows.map((row, ri) => {
              const rowStart = headerFadeIn + 12 + ri * rowStagger;
              const rowOpacity = interpolate(frame, [rowStart, rowStart + rowFadeDuration], [0, 1], {
                extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic),
              });
              const rowVisible = frame >= rowStart;

              const bgColor = row.highlight
                ? `${theme.primaryColor}20`
                : ri % 2 === 0
                  ? "rgba(255,255,255,0.02)"
                  : "rgba(255,255,255,0.05)";

              // 进度条动画
              let barProgress = 0;
              if (barColumn !== undefined) {
                const val = parseFloat(row.cells[barColumn] || "0");
                barProgress = interpolate(frame, [rowStart + 5, rowStart + rowFadeDuration + 15], [0, val / maxBarValue], {
                  extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic),
                });
              }

              return (
                <div
                  key={ri}
                  style={{
                    display: rowVisible ? "flex" : "none",
                    opacity: rowOpacity,
                    background: bgColor,
                    borderBottom: ri < rows.length - 1 ? `1px solid ${theme.primaryColor}10` : "none",
                    position: "relative",
                    transition: "background 0.3s",
                  }}
                >
                  {row.cells.map((cell, ci) => {
                    const isBar = barColumn !== undefined && ci === barColumn;
                    const val = parseFloat(cell);
                    const displayVal = isBar && !isNaN(val) ? cell : cell;

                    return (
                      <div
                        key={ci}
                        style={{
                          width: columnWidths[ci],
                          padding: "14px 18px",
                          fontFamily: "system-ui, sans-serif",
                          fontSize: "16px",
                          fontWeight: ci === 0 ? 600 : 400,
                          color: theme.textColor || "#fff",
                          position: "relative",
                          borderRight: ci < headers.length - 1 ? `1px solid ${theme.primaryColor}10` : "none",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {/* 进度条 */}
                        {isBar && !isNaN(val) && (
                          <div style={{
                            flex: 1,
                            height: "22px",
                            background: "rgba(255,255,255,0.06)",
                            borderRadius: "11px",
                            overflow: "hidden",
                            position: "relative",
                          }}>
                            <div style={{
                              height: "100%",
                              width: `${Math.min(barProgress * 100, 100)}%`,
                              background: `linear-gradient(90deg, ${barColor || theme.primaryColor}, ${barColor ? barColor + "80" : theme.secondaryColor})`,
                              borderRadius: "11px",
                              boxShadow: `0 0 20px ${(barColor || theme.primaryColor)}40`,
                              transition: "none",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "flex-end",
                              paddingRight: "8px",
                              minWidth: "40px",
                            }}>
                              <span style={{
                                fontSize: "12px",
                                fontWeight: 700,
                                color: "#fff",
                                textShadow: "0 1px 2px rgba(0,0,0,0.5)",
                              }}>
                                {displayVal}{unit || ""}
                              </span>
                            </div>
                          </div>
                        )}
                        {/* 非进度条列直接显示文本 */}
                        {!isBar && (
                          <span style={{ opacity: 0.9 }}>
                            {displayVal}{ci === headers.length - 1 && unit ? ` ${unit}` : ""}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
        </div>
      </div>
    </SceneContainer>
  );
};
