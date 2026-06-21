// ============================================================
// 通用视频脚本类型定义
// ============================================================

/** 主题配置 */
export interface Theme {
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  backgroundColor: string;
  surfaceColor?: string;
  textColor?: string;
  secondaryTextColor?: string;
  fontFamily?: string;
  logo?: string;
}

/** 视频元数据 */
export interface VideoMeta {
  title: string;
  fps?: number;
  durationPerScene?: number;
  bgm?: string;
}

// ============================================================
// 动画配置 — 可在 JSON 脚本中自由选择
// ============================================================

/** 入场动画配置 */
export interface EntranceAnimation {
  type?: "fade" | "zoom" | "blurIn" | "flipIn" | "maskSlideIn" | "none";  // 入场类型
  duration?: number;   // 持续时间（秒），默认 1.0
}

/** 退场动画配置 */
export interface ExitAnimation {
  type?: "fade" | "blurOut" | "flipOut" | "maskSlideOut" | "particleBurst" | "none";   // 退场类型，none=不播放退场
  duration?: number;                     // 持续时间（秒），默认 1.2
}

/** 场景动画完整配置 */
export interface SceneAnimation {
  entrance?: EntranceAnimation;
  exit?: ExitAnimation;
}

/** Item 显示节奏配置 */
export interface ItemTiming {
  /** 首项开始显示的帧偏移（默认 bullets=30, timeline=35） */
  startOffset?: number;
  /** 每项之间的间隔帧数（默认 bullets=8, timeline=15） */
  staggerDelay?: number;
  /** 全部显示完后的停留帧数（默认 bullets=15, timeline=20） */
  holdFrames?: number;
}

/** 所有场景的公共字段 */
interface BaseSceneFields {
  duration?: number;
  /** 动画配置：可选择入场/退场类型和时长 */
  animation?: SceneAnimation;
  /** Item 显示节奏：自定义每个 item 的开始偏移、间隔、停留时间 */
  itemTiming?: ItemTiming;
}

// ============================================================
// 各场景类型定义
// ============================================================

/** 标题场景 */
export interface TitleSceneData extends BaseSceneFields {
  type: "title";
  title: string;
  subtitle?: string;
  subtitle2?: string;
}

/** 要点列表项目（支持独立动画配置） */
export interface BulletItem {
  text: string;
  /** 每个 item 独立的入场/退场动画 */
  animation?: SceneAnimation;
  /** 此 item 持续显示时长（秒），控制下一个 item 何时出现 */
  duration?: number;
}

/** 要点列表场景 */
export interface BulletSceneData extends BaseSceneFields {
  type: "bullets";
  title: string;
  items: BulletItem[];
  columns?: 1 | 2;
  bulletStyle?: "dot" | "number" | "check";
}

/** 图表场景 */
export interface ChartSceneData extends BaseSceneFields {
  type: "chart";
  title: string;
  chartType: "bar" | "horizontalBar";
  labels: string[];
  values: number[];
  unit?: string;
  colors?: string[];
  /** 每个柱子的持续时长（秒），控制下一个柱子的入场时机，不填则用默认 staggerDelay */
  durations?: number[];
}

/** 图文场景 */
export interface ImageTextSceneData extends BaseSceneFields {
  type: "imageText";
  title: string;
  description: string;
  imageUrl?: string;
  imagePosition?: "left" | "right" | "full";
}

/** 引用场景 */
export interface QuoteSceneData extends BaseSceneFields {
  type: "quote";
  quote: string;
  author: string;
  title?: string;
}

/** 时间线项目（支持独立动画配置） */
export interface TimelineItem {
  date: string;
  title: string;
  description: string;
  /** 每个 item 独立的入场/退场动画，不配置则使用默认动画（左侧滑入 + 淡入） */
  animation?: SceneAnimation;
  /** 此 item 持续显示时长（秒），控制下一个 item 何时出现 */
  duration?: number;
}

/** 时间线场景 */
export interface TimelineSceneData extends BaseSceneFields {
  type: "timeline";
  title: string;
  items: TimelineItem[];
}

// ============================================================
// 对比场景
// ============================================================

/** 对比场景的单侧配置 */
export interface CompareSide {
  label: string;
  color: string;
  items: string[];
}

/** 对比场景 */
export interface CompareSceneData extends BaseSceneFields {
  type: "compare";
  title: string;
  leftSide: CompareSide;
  rightSide: CompareSide;
}

// ============================================================
// 大数字场景
// ============================================================

/** 大数字展示场景 */
export interface StatSceneData extends BaseSceneFields {
  type: "stat";
  title: string;
  value: number;
  unit?: string;
  prefix?: string;
  subtitle?: string;
  decimalPlaces?: number;
}

// ============================================================
// 环形图场景
// ============================================================

/** 环形图段 */
export interface PieSegment {
  label: string;
  value: number;
  color?: string;
}

/** 环形图/饼图场景 */
export interface PieChartSceneData extends BaseSceneFields {
  type: "pieChart";
  title: string;
  segments: PieSegment[];
  showLabels?: boolean;
  donut?: boolean;
  showTotal?: boolean;
}

// ============================================================
// 代码展示场景
// ============================================================

/** 代码展示场景 */
export interface CodeSceneData extends BaseSceneFields {
  type: "code";
  title?: string;
  code: string[];
  language?: string;
  showLineNumbers?: boolean;
}

// ============================================================
// 步骤流程图场景
// ============================================================

/** 单步配置 */
export interface StepItem {
  title: string;
  description: string;
  icon?: string;
}

/** 步骤流程图场景 */
export interface StepSceneData extends BaseSceneFields {
  type: "steps";
  title: string;
  steps: StepItem[];
  direction?: "horizontal" | "vertical";
}

// ============================================================
// 卡片网格场景
// ============================================================

/** 单张卡片配置 */
export interface CardItem {
  title: string;
  subtitle?: string;
  description?: string;
  color?: string;
  icon?: string;
  value?: string;
}

/** 卡片网格场景 */
export interface CardGridSceneData extends BaseSceneFields {
  type: "cardGrid";
  title: string;
  cards: CardItem[];
  columns?: number;
}

// ============================================================
// 树形层级场景
// ============================================================

/** 树形节点 */
export interface TreeNode {
  name: string;
  children?: TreeNode[];
  value?: number;
  color?: string;
  icon?: string;
}

/** 树形层级场景 */
export interface TreeSceneData extends BaseSceneFields {
  type: "tree";
  title: string;
  root: TreeNode;
  nodeSize?: number;
}

// ============================================================
// 数据表格场景
// ============================================================

/** 表格行 */
export interface TableRow {
  cells: string[];
  highlight?: boolean;
}

/** 数据表格场景 */
export interface TableSceneData extends BaseSceneFields {
  type: "table";
  title: string;
  headers: string[];
  rows: TableRow[];
  unit?: string;
  barColumn?: number; // 哪一列显示为进度条
  barColor?: string;
}

// ============================================================
// 地图可视化场景
// ============================================================

/** 地图标记点 */
export interface MapLocation {
  name: string;
  /** 归一化坐标 0-1 */
  x: number;
  y: number;
  value?: number;
  color?: string;
  description?: string;
}

/** 地图连线 */
export interface MapConnection {
  from: number; // MapLocation 索引
  to: number;
  color?: string;
  dashed?: boolean;
}

/** 地图可视化场景 */
export interface MapSceneData extends BaseSceneFields {
  type: "map";
  title: string;
  locations: MapLocation[];
  connections?: MapConnection[];
  mapLabel?: string;
}

// ============================================================
// 网络关系图场景
// ============================================================

/** 网络节点 */
export interface NetworkNode {
  name: string;
  /** 归一化坐标 0-1 */
  x: number;
  y: number;
  size?: number;
  color?: string;
  icon?: string;
}

/** 网络连线 */
export interface NetworkEdge {
  from: number;
  to: number;
  label?: string;
  color?: string;
  width?: number;
}

/** 网络关系图场景 */
export interface NetworkSceneData extends BaseSceneFields {
  type: "network";
  title: string;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
}

/** 场景联合类型 */
export type SceneData =
  | TitleSceneData
  | BulletSceneData
  | ChartSceneData
  | ImageTextSceneData
  | QuoteSceneData
  | TimelineSceneData
  | CompareSceneData
  | StatSceneData
  | PieChartSceneData
  | CodeSceneData
  | StepSceneData
  | CardGridSceneData
  | TreeSceneData
  | TableSceneData
  | MapSceneData
  | NetworkSceneData;

/** 完整视频脚本 */
export interface VideoScript {
  meta: VideoMeta;
  theme: Theme;
  scenes: SceneData[];
}

/** 场景运行时信息（带计算好的帧信息） */
export interface SceneRuntime {
  scene: SceneData;
  startFrame: number;
  durationInFrames: number;
  totalFrames: number;
}
