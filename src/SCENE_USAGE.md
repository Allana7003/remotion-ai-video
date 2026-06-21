# 场景使用指南 — remotion-ai-history

本文档详细说明所有 6 种场景类型的使用方法，以及动画系统、Item 定时系统、主题配置等。供 AI 和开发者参考，用于编写 `data/ai-history.json` 视频脚本。

---

## 目录

1. [顶层结构](#1-顶层结构)
2. [主题配置](#2-主题配置)
3. [动画系统](#3-动画系统)
4. [Item 定时系统](#4-item-定时系统)
5. [场景详解](#5-场景详解)
   - [5.1 TitleScene (type: "title")](#51-titlescene-type-title)
   - [5.2 BulletScene (type: "bullets")](#52-bulletscene-type-bullets)
   - [5.3 TimelineScene (type: "timeline")](#53-timelinescene-type-timeline)
   - [5.4 ChartScene (type: "chart")](#54-chartscene-type-chart)
   - [5.5 QuoteScene (type: "quote")](#55-quotescene-type-quote)
   - [5.6 ImageTextScene (type: "imageText")](#56-imagetextscene-type-imagetext)
6. [完整 JSON 示例](#6-完整-json-示例)
7. [常见模式](#7-常见模式)

---

## 1. 顶层结构

```json
{
  "meta": { /* 视频元信息 */ },
  "theme": { /* 全局主题 */ },
  "scenes": [ /* 场景数组，按顺序播放 */ ]
}
```

### meta

| 字段 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| `title` | string | **是** | — | 视频标题 |
| `fps` | number | 否 | 30 | 帧率 |
| `durationPerScene` | number | 否 | — | 所有场景的基础时长（秒），可被场景自己的 `duration` 覆盖 |
| `bgm` | string | 否 | — | 背景音乐路径（暂未启用） |

### 场景公共字段 (BaseSceneFields)

每个场景都可以使用以下字段：

```json
{
  "type": "...",
  "duration": 6,
  "animation": { "entrance": {...}, "exit": {...} },
  "itemTiming": { "startOffset": 25, "staggerDelay": 6, "holdFrames": 20 }
}
```

| 字段 | 类型 | 必需 | 默认 | 说明 |
|------|------|------|------|------|
| `duration` | number | 否 | 自动计算 | 场景总时长（秒），不填则 `autoDuration()` 根据场景类型估算 |
| `animation` | object | 否 | `{entrance:{fade}, exit:{fade}}` | 场景级入场/退场动画 |
| `itemTiming` | object | 否 | 见下文 | Item 的显示节奏（仅对 bullets/timeline 有效） |

**autoDuration 自动估算规则：**

| 场景类型 | 估算公式 |
|----------|----------|
| title (zoom式) | 5s |
| title (其他) | 4s |
| bullets | `max(4, itemsPerGroup × 1.8)` |
| timeline | `max(8, items.length × 2.5)` |
| chart | 8s |
| quote | 6s |
| imageText | 5s |

---

## 2. 主题配置

```json
{
  "primaryColor": "#8b5cf6",
  "secondaryColor": "#06b6d4",
  "accentColor": "#10b981",
  "backgroundColor": "#0f0f1a",
  "surfaceColor": "rgba(30, 30, 50, 0.85)",
  "textColor": "#ffffff",
  "secondaryTextColor": "rgba(199, 210, 254, 0.7)",
  "fontFamily": "...",
  "logo": "..."
}
```

| 字段 | 必需 | 说明 |
|------|------|------|
| `primaryColor` | **是** | 主色 — 标题强调、按钮、时间轴圆点、图表柱色等 |
| `secondaryColor` | **是** | 辅色 — 渐变搭配 |
| `accentColor` | 否 | 强调色 |
| `backgroundColor` | **是** | 背景色 |
| `surfaceColor` | 否 | 卡片表面色，默认 `rgba(30, 30, 50, 0.85)` |
| `textColor` | 否 | 主文字色，默认 `#ffffff` |
| `secondaryTextColor` | 否 | 副文字色，默认 `rgba(199, 210, 254, 0.7)` |

**配色建议：** 深色背景 + 高饱和主色效果最好。示例使用紫色系。

---

## 3. 动画系统

### 3.1 场景级动画 (SceneAnimation)

作用于整个场景的入场/退场：

```json
{
  "animation": {
    "entrance": { "type": "zoom", "duration": 1.2 },
    "exit": { "type": "fade", "duration": 1.0 }
  }
}
```

#### entrance.type

| 类型 | 效果 | 默认 duration |
|------|------|:------------:|
| `"fade"` | 淡入（默认） | 1.0s |
| `"zoom"` | 从 0.5 倍缩放入场 | 1.0s |
| `"blurIn"` | 从 20px 模糊变为清晰 | 1.0s |
| `"flipIn"` | 3D 翻转 90° 入场 | 1.0s |
| `"none"` | 无入场动画，立即显示 | — |

#### exit.type

| 类型 | 效果 | 默认 duration |
|------|------|:------------:|
| `"fade"` | 淡出（默认） | 1.2s |
| `"blurOut"` | 从清晰变为 20px 模糊 | 1.2s |
| `"flipOut"` | 3D 翻转 90° 退场 | 1.2s |
| `"none"` | 无退场动画 | — |

> 场景级动画由 `useSceneAnimation` hook 自动调度。返回的 `opacity` 和 `transform` 会同时考虑入场和退场，取最小值。

### 3.2 Item 级入场动画 (用于 BulletItem / TimelineItem)

每个 item 可以独立配置入场动画：

```json
{
  "animation": {
    "entrance": { "type": "default", "duration": 0.5 }
  }
}
```

| entrance.type | 效果 | 默认 duration |
|:-------------|------|:------------:|
| `"default"` | 原地淡入（默认） | 0.5s |
| `"fade"` | 原地淡入 | 0.5s |
| `"zoom"` | 从 0.5 倍缩放 + 淡入 | 0.5s |
| `"blurIn"` | 从模糊变为清晰 | 0.5s |
| `"flipIn"` | 3D 翻转 90° 入场 | 0.5s |
| `"none"` | 无动画，立即显示 | — |

### 3.3 Item 级退场动画 (用于 BulletItem / TimelineItem)

每个 item 可以独立配置退场动画，在集体退场阶段依次播放：

```json
{
  "animation": {
    "exit": { "type": "fade", "duration": 0.3 }
  }
}
```

| exit.type | 效果 | 默认 duration |
|:----------|------|:------------:|
| `"fade"` | 淡出 | 0.4s |
| `"zoom"` | 缩小到 0.3 倍 + 淡出 | 0.4s |
| `"blurOut"` | 变模糊 | 0.4s |
| `"flipOut"` | 3D 翻转 90° 退场 | 0.4s |
| 不配置 或 `"none"` | 不单独退场，跟随集体退场 | — |

> item 若配置了独立退场，在退场阶段会依次（间隔 3~4 帧）播放各自的退场动画。未配置独立退场的 item 统一跟随集体退场（整个容器淡出）。

### 3.4 Item 持续时间 (duration)

控制每个 item 在屏幕上驻留的时间，决定下一个 item 何时出现：

```json
{
  "text": "生产效率提升",
  "duration": 1.5
}
```

- **单位：秒**
- **不填：** 使用场景 `itemTiming.staggerDelay` 的回退值
- **效果：** 下一个 item 等当前 item 的 `duration` 走完才出现
- **适用：** `BulletItem.duration`, `TimelineItem.duration`, `ChartSceneData.durations[]`

---

## 4. Item 定时系统

对于 BulletScene 和 TimelineScene，可以通过 `itemTiming` 控制 item 的出现节奏：

```json
{
  "itemTiming": {
    "startOffset": 25,
    "staggerDelay": 6,
    "holdFrames": 20
  }
}
```

| 字段 | 默认值(bullets) | 默认值(timeline) | 说明 |
|------|:--------------:|:---------------:|------|
| `startOffset` | 30 | 35 | 首个 item 延迟多少帧开始出现 |
| `staggerDelay` | 8 | 15 | 每个 item 之间的间隔帧数（当 item 没有设置自己的 `duration` 时） |
| `holdFrames` | 15 | 20 | 全部 item 显示完毕后，停留多少帧再退场 |

### 帧的计算逻辑

每个 item 的起始帧 = **累计求和**：

```
item 0 start = startOffset
item 1 start = startOffset + step(0)
item 2 start = startOffset + step(0) + step(1)
...

其中 step(i) = item[i].duration * fps  (如果设置了 duration)
          或 = staggerDelay            (如果没有设置 duration)
```

**双列 bullets：** 左右两列的累计各自独立。

**集体退场起始帧：** 取所有 item 中 `最晚出现的那个 + 入场动画帧数 + holdFrames`。

---

## 5. 场景详解

### 5.1 TitleScene (type: "title")

**用途：** 视频开场 / 章节过渡 / 结尾致谢。

**渲染效果：**
- 渐变色背景 + 光晕
- 主标题（72px，渐变色文字）
- 副标题（28px，淡入）
- 第三行文字（18px，淡入）
- 顶部装饰线（展开动画）
- 支持场景级入场/退场动画

**JSON 结构：**

```json
{
  "type": "title",
  "title": "主标题",
  "subtitle": "副标题文字（可选）",
  "subtitle2": "第三行文字（可选）",
  "animation": {
    "entrance": { "type": "zoom", "duration": 1.2 },
    "exit": { "type": "fade", "duration": 1.0 }
  }
}
```

| 字段 | 必需 | 说明 |
|------|------|------|
| `title` | **是** | 主标题，72px 渐变色字体，居中 |
| `subtitle` | 否 | 副标题，28px，在帧 40~60 淡入 |
| `subtitle2` | 否 | 第三行，18px，在帧 60~80 淡入 |
| `animation` | 否 | 场景级动画 |

**最佳实践：**
- 开场用 `zoom` 入场 + 大标题，视觉冲击力强
- 结尾用 `fade` 入场 + 感谢语，简洁优雅
- `subtitle` 和 `subtitle2` 不配置也能正常运行
- `duration` 不填时，zoom 类自动 5s，其他 4s

---

### 5.2 BulletScene (type: "bullets")

**用途：** 展示要点列表（核心观点、技术方向、变革影响等）。

**渲染效果：**
- 标题 + 逐条出现的列表项
- 每个 item 有圆圈/数字/勾选图标
- 支持单列 / 双列布局
- 支持每项独立入场/退场动画
- 支持每项独立持续时间
- 集体退场

**JSON 结构：**

```json
{
  "type": "bullets",
  "title": "AI 核心技术方向",
  "columns": 2,
  "bulletStyle": "check",
  "animation": {
    "entrance": { "type": "fade", "duration": 0.8 },
    "exit": { "type": "fade", "duration": 1.0 }
  },
  "itemTiming": {
    "startOffset": 25,
    "staggerDelay": 6,
    "holdFrames": 20
  },
  "items": [
    {
      "text": "自然语言处理 (NLP)",
      "animation": {
        "entrance": { "type": "default", "duration": 0.5 }
      }
    },
    {
      "text": "具身智能",
      "animation": {
        "entrance": { "type": "zoom", "duration": 0.5 },
        "exit": { "type": "fade", "duration": 0.3 }
      },
      "duration": 2.0
    }
  ]
}
```

| 字段 | 必需 | 默认 | 说明 |
|------|------|------|------|
| `title` | **是** | — | 场景标题，38px |
| `columns` | 否 | 1 | `1` 或 `2`，双列时自动均分 |
| `bulletStyle` | 否 | `"dot"` | `"dot"`(●) / `"number"`(1,2,3...) / `"check"`(✓) |
| `items` | **是** | — | 要点数组，每个 item 见下方 |
| `itemTiming` | 否 | 见上 | 定时配置 |
| `animation` | 否 | — | 场景级动画 |

**BulletItem 字段：**

| 字段 | 必需 | 默认 | 说明 |
|------|------|------|------|
| `text` | **是** | — | 要点文字 |
| `animation` | 否 | — | Item 级入场/退场动画（见 3.2/3.3） |
| `duration` | 否 | `staggerDelay`/fps | 此项持续时长（秒），控制下一个 item 何时出现 |

**双列布局说明：**
- 左列和右列的 item 同时开始播放（从 `startOffset` 开始）
- 每列的累计帧计算独立
- `columns: 2` 时，左列放前半，右列放后半

**最佳实践：**
- 双列配合 `staggerDelay: 5~6` 帧，节奏紧凑
- 单列配合 `staggerDelay: 10~15` 帧，阅读更从容
- 重点 item 设 `duration: 2.0~3.0` 保持更长时间
- `bulletStyle: "number"` 适合有顺序的步骤或排名
- `bulletStyle: "check"` 适合列举成就或特性
- `bulletStyle: "dot"` 适合一般性罗列

---

### 5.3 TimelineScene (type: "timeline")

**用途：** 展示时间线演变（历史里程碑、发展历程）。

**渲染效果：**
- 左侧垂直时间线（渐变竖线）
- 每个里程碑有圆点标记 + 日期标签
- 右侧卡片显示标题和描述
- 卡片逐条滑入（支持独立动画配置）
- 全部显示后停留，然后集体退场

**JSON 结构：**

```json
{
  "type": "timeline",
  "title": "AI 发展里程碑",
  "duration": 6,
  "animation": {
    "entrance": { "type": "fade", "duration": 0.8 },
    "exit": { "type": "fade", "duration": 0.2 }
  },
  "itemTiming": {
    "startOffset": 35,
    "staggerDelay": 15,
    "holdFrames": 20
  },
  "items": [
    {
      "date": "1950",
      "title": "图灵测试",
      "description": "艾伦·图灵提出机器智能的检验标准",
      "animation": {
        "entrance": { "type": "default", "duration": 0.5 },
        "exit": { "type": "fade", "duration": 0.3 }
      }
    },
    {
      "date": "2022",
      "title": "ChatGPT 发布",
      "description": "对话式 AI 引爆全球 AI 热潮",
      "animation": {
        "entrance": { "type": "zoom", "duration": 0.6 },
        "exit": { "type": "fade", "duration": 0.3 }
      },
      "duration": 2.0
    }
  ]
}
```

| 字段 | 必需 | 默认 | 说明 |
|------|------|------|------|
| `title` | **是** | — | 场景标题，36px |
| `items` | **是** | — | 里程碑数组 |
| `itemTiming` | 否 | 见 4 | 定时配置 |
| `animation` | 否 | — | 场景级动画 |

**TimelineItem 字段：**

| 字段 | 必需 | 默认 | 说明 |
|------|------|------|------|
| `date` | **是** | — | 日期文字（如 "1950", "2022.11"）|
| `title` | **是** | — | 里程碑标题，18px 粗体 |
| `description` | **是** | — | 描述文字，15px |
| `animation` | 否 | — | Item 级入场/退场动画 |
| `duration` | 否 | `staggerDelay`/fps | 此项持续时长（秒） |

**最佳实践：**
- items 数量控制在 4~8 个效果最好
- 关键的里程碑（如 ChatGPT）设 `duration: 2.0~3.0` 突出展示
- 早期历史点（1950, 1956）可用 `default`（左滑入）
- 后期节点可用 `zoom`、`blurIn` 或 `flipIn` 制造变化
- 每个 item 配 `exit: {type: "fade"}` 让退场阶段更平滑

---

### 5.4 ChartScene (type: "chart")

**用途：** 展示数据图表（市场规模、统计对比）。

**渲染效果：**
- 标题 + 柱状图
- 背景网格线 （0%、25%、50%、75%、100% 标记）
- 柱子从底部生长（高度插值动画）
- 数值标签在柱子顶部淡入
- 底部年份标签
- 每个柱子支持独立入场速度（`durations`）

**JSON 结构：**

```json
{
  "type": "chart",
  "title": "全球 AI 市场规模（亿美元）",
  "chartType": "bar",
  "unit": "亿$",
  "labels": ["2020", "2021", "2022", "2023", "2024"],
  "values": [500, 700, 950, 1360, 1840],
  "colors": ["#8b5cf6", "#7c3aed", "#6d28d9", "#06b6d4", "#10b981"],
  "durations": [0.3, 0.3, 0.5, 0.5, 1.0],
  "animation": {
    "entrance": { "type": "fade", "duration": 1.0 },
    "exit": { "type": "fade", "duration": 1.0 }
  }
}
```

| 字段 | 必需 | 默认 | 说明 |
|------|------|------|------|
| `title` | **是** | — | 图表标题，36px |
| `chartType` | **是** | — | 目前仅支持 `"bar"`（竖柱状图） |
| `labels` | **是** | — | 柱子底部标签，如 `["2020","2021",...]` |
| `values` | **是** | — | 柱子数值，如 `[500, 700, ...]` |
| `unit` | 否 | — | 数值单位后缀，如 `"亿$"`、"%" |
| `colors` | 否 | 见下 | 每根柱子的颜色数组，自动循环 |
| `durations` | 否 | 每根 8 帧 | 每根柱子的持续时长（秒）数组，控制下一根柱子的入场时机 |
| `animation` | 否 | — | 场景级动画 |

**colors 回退：** 不填时使用 `[primaryColor, secondaryColor, "#10b981", "#f59e0b", "#ec4899"]`。

**durations 说明：**
- 数组长度不必与 `values` 相同，但建议一致
- 最后一项设大一些（如 `1.0`）让观众看完所有数据再切场景
- 不填则用固定 8 帧间隔

**最佳实践：**
- bars 数量控制在 4~7 根
- `colors` 建议从主色渐变到辅色，视觉统一
- `durations` 最后一个值设最大，做压轴效果
- 数值差距太大时，配合 `unit` 让观众理解单位

---

### 5.5 QuoteScene (type: "quote")

**用途：** 名人名言 / 引述 / 重点强调。

**渲染效果：**
- 左侧超大引号（80px，半透明主色）
- 引用文字（32px，斜体）
- 渐变色分隔线
- 作者名（24px）
- 作者头衔（16px）

**JSON 结构：**

```json
{
  "type": "quote",
  "quote": "人工智能将成为人类历史上最伟大的技术革命",
  "author": "Sam Altman",
  "title": "OpenAI CEO",
  "animation": {
    "entrance": { "type": "fade", "duration": 1.0 },
    "exit": { "type": "fade", "duration": 1.5 }
  }
}
```

| 字段 | 必需 | 默认 | 说明 |
|------|------|------|------|
| `quote` | **是** | — | 引用正文，32px 斜体 |
| `author` | **是** | — | 作者名，24px 粗体，带破折号前缀 |
| `title` | 否 | — | 作者头衔/所属，16px |
| `animation` | 否 | — | 场景级动画 |

**内部时间线（硬编码，不可配置）：**
- 引号：帧 20~50 淡入 + 帧 20~55 上滑 40px
- 分隔线：帧 60~62 淡入
- 作者信息：帧 60~75 淡入 + 帧 60~75 左滑 30px

**最佳实践：**
- 适合在数据密集场景之后，作为节奏舒缓的过渡
- quote 长度建议控制在 50 字以内
- 视频结尾前放一句总结性名言效果很好
- 场景级 `exit` 建议用 `fade` 较长的 duration（如 1.5s）

---

### 5.6 ImageTextScene (type: "imageText")

**用途：** 图文混排展示（预留场景，当前组件尚未实现）。

**JSON 结构：**

```json
{
  "type": "imageText",
  "title": "标题文字",
  "description": "描述文字内容",
  "imageUrl": "https://example.com/image.jpg",
  "imagePosition": "right",
  "animation": {
    "entrance": { "type": "fade", "duration": 1.0 },
    "exit": { "type": "fade", "duration": 1.0 }
  }
}
```

| 字段 | 必需 | 默认 | 说明 |
|------|------|------|------|
| `title` | **是** | — | 标题 |
| `description` | **是** | — | 描述文字 |
| `imageUrl` | 否 | — | 图片 URL |
| `imagePosition` | 否 | `"right"` | `"left"` / `"right"` / `"full"` |
| `animation` | 否 | — | 场景级动画 |

> ⚠️ **当前状态：** 此场景类型的类型定义已完成，但组件暂未实现。若使用会显示"未知场景类型"错误。

---

## 6. 完整 JSON 示例

```json
{
  "meta": {
    "title": "人工智能发展简史",
    "fps": 30,
    "durationPerScene": 6
  },
  "theme": {
    "primaryColor": "#8b5cf6",
    "secondaryColor": "#06b6d4",
    "backgroundColor": "#0f0f1a",
    "textColor": "#ffffff"
  },
  "scenes": [
    {
      "type": "title",
      "title": "开场标题",
      "subtitle": "副标题",
      "animation": {
        "entrance": { "type": "zoom", "duration": 1.2 },
        "exit": { "type": "fade", "duration": 1.0 }
      }
    },
    {
      "type": "bullets",
      "title": "要点列表",
      "columns": 1,
      "bulletStyle": "dot",
      "items": [
        { "text": "第一项", "animation": { "entrance": { "type": "default", "duration": 0.5 } } },
        { "text": "第二项", "animation": { "entrance": { "type": "fade", "duration": 0.5 } } }
      ]
    },
    {
      "type": "chart",
      "title": "数据图表",
      "chartType": "bar",
      "labels": ["A", "B", "C"],
      "values": [100, 200, 300],
      "durations": [0.3, 0.3, 0.8],
      "animation": {
        "entrance": { "type": "fade", "duration": 1.0 },
        "exit": { "type": "fade", "duration": 1.0 }
      }
    },
    {
      "type": "timeline",
      "title": "时间线",
      "items": [
        {
          "date": "2020", "title": "事件 A",
          "description": "事件 A 的描述",
          "animation": { "entrance": { "type": "default", "duration": 0.5 } }
        },
        {
          "date": "2021", "title": "事件 B",
          "description": "事件 B 的描述",
          "animation": { "entrance": { "type": "zoom", "duration": 0.5 } }
        }
      ]
    },
    {
      "type": "quote",
      "quote": "引用内容",
      "author": "作者名",
      "animation": {
        "entrance": { "type": "fade", "duration": 1.0 },
        "exit": { "type": "fade", "duration": 1.5 }
      }
    },
    {
      "type": "title",
      "title": "感谢观看",
      "subtitle": "结尾副标题",
      "animation": {
        "entrance": { "type": "fade", "duration": 1.0 },
        "exit": { "type": "fade", "duration": 1.0 }
      }
    }
  ]
}
```

---

## 7. 常见模式

### 模式 A：标准科普视频

```
Title (开场) → Bullets (要点) → Chart (数据) → Quote (点睛) → Title (结尾)
```

### 模式 B：历史叙事视频

```
Title (开场) → Timeline (时间线) → Bullets (影响) → Quote (总结) → Title (结尾)
```

### 模式 C：产品发布

```
Title (震撼开场, zoom) → Chart (市场数据) → Bullets (特性/双列) → Quote (背书) → Title (感谢)
```

### 动画设计建议

| 场景类型 | 推荐 entrance | 推荐 exit | 原因 |
|----------|:------------:|:---------:|------|
| 开场 Title | `zoom` | `fade` | 冲击力开场，平稳过渡 |
| 结尾 Title | `fade` | `fade` | 温和结束 |
| Bullets | `fade` | `fade` | 让观众专注文字 |
| Timeline | `fade` | `fade`（短 0.2s） | 快速过渡到下一场景 |
| Chart | `fade` | `fade` | 数据展示需简洁 |
| Quote | `fade` | `fade`（长 1.5s） | 舒缓过渡 |

### Item 节奏设计建议

| 意图 | staggerDelay(bullets) | staggerDelay(timeline) | holdFrames |
|------|:--------------------:|:---------------------:|:----------:|
| 快节奏 | 5~8 | 10~12 | 10~15 |
| 正常 | 8~12 | 15~18 | 15~20 |
| 慢节奏 | 12~18 | 20~25 | 20~30 |

### 持续时间 (duration) 设计建议

| Item 类型 | 建议 duration | 原因 |
|-----------|:-----------:|------|
| 普通要点 | 不填 | 用 staggerDelay 均匀节奏 |
| 重点强调 | 1.5~2.0s | 给观众多一点阅读时间 |
| 图表最后一个柱子 | 0.8~1.5s | 压轴效果 |
| 时间线关键事件 | 2.0~3.0s | 突出里程碑意义 |
