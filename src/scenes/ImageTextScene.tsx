import React, { useState, useMemo } from "react";
import { useCurrentFrame, interpolate, Easing, staticFile } from "remotion";
import { Theme, ImageTextSceneData } from "../script/types";
import { SceneContainer, titleStyle, subtitleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

export const ImageTextScene: React.FC<{
  data: ImageTextSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const pos = data.imagePosition || "right";
  const isFull = pos === "full";

  // 文字部分逐一淡入
  const titleOpacity = interpolate(frame, [15, 35], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });
  const descOpacity = interpolate(frame, [30, 55], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });

  // 图片入场
  const imgOpacity = interpolate(frame, [10, 35], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });


  // 图片加载失败时隐藏
  const [imgError, setImgError] = useState(false);
  const resolvedImageUrl = useMemo(() => {
    if (!data.imageUrl) return undefined;
    return data.imageUrl.startsWith("/") ? staticFile(data.imageUrl) : data.imageUrl;
  }, [data.imageUrl]);
  const showImage = resolvedImageUrl && !imgError;

  const renderImage = showImage ? (
    <div
      style={{
        opacity: imgOpacity,
        transform: "none",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: `0 0 60px ${theme.primaryColor}30`,
        width: isFull ? "100%" : "45%",
        maxHeight: isFull ? "none" : "400px",
        aspectRatio: isFull ? "16/9" : "auto",
      }}
    >
      <img
        src={resolvedImageUrl}
        alt={data.title}
        onError={() => setImgError(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </div>
  ) : null;

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%" }}>
        <div
          style={{
            display: "flex",
            flexDirection: isFull ? "column" : pos === "left" ? "row-reverse" : "row",
            alignItems: isFull ? "center" : "center",
            gap: "50px",
          }}
        >
          {renderImage}

          <div style={{ flex: isFull ? "0 0 auto" : "1", textAlign: isFull ? "center" : pos === "left" ? "right" : "left" }}>
            <h2
              style={{
                ...titleStyle(theme),
                fontSize: isFull ? "48px" : "38px",
                marginBottom: "24px",
                opacity: titleOpacity,
              }}
            >
              {data.title}
            </h2>
            <p
              style={{
                ...subtitleStyle(theme),
                fontSize: isFull ? "24px" : "20px",
                lineHeight: 1.8,
                opacity: descOpacity,
              }}
            >
              {data.description}
            </p>
          </div>
        </div>
      </div>
    </SceneContainer>
  );
};
