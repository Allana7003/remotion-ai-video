import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, QuoteSceneData } from "../script/types";
import { SceneContainer } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

export const QuoteScene: React.FC<{
  data: QuoteSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();

  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  // 引号入场
  const quoteStart = 20;
  const quoteOpacity = interpolate(
    frame, [quoteStart, quoteStart + 30], [0, 1],
    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
  );
  // 作者信息
  const authorOpacity = interpolate(
    frame, [quoteStart + 40, quoteStart + 55], [0, 1],
    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
  );

  return (
    <SceneContainer theme={theme}>
      <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center", opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath }}>
        <div style={{ fontSize: "80px", lineHeight: 1, color: theme.primaryColor, opacity: 0.3, marginBottom: "-20px", marginLeft: "-20px", textAlign: "left" }}>"</div>
        <p style={{ fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "32px", fontWeight: 500, color: theme.textColor || "#ffffff", lineHeight: 1.6, fontStyle: "italic", opacity: quoteOpacity, margin: "0 0 40px 0" }}>
          {data.quote}
        </p>
        <div style={{ width: "80px", height: "3px", background: `linear-gradient(90deg, ${theme.primaryColor}, ${theme.secondaryColor})`, borderRadius: "2px", margin: "0 auto 30px auto", opacity: authorOpacity }} />
        <div style={{ opacity: authorOpacity }}>
          <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "24px", fontWeight: 700, color: theme.textColor || "#ffffff" }}>
            — {data.author}
          </div>
          {data.title && (
            <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "16px", color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.7)", marginTop: "6px" }}>
              {data.title}
            </div>
          )}
        </div>
      </div>
    </SceneContainer>
  );
};
