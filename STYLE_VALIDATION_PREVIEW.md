# Shammaru UI 风格验证预览

完整的前端设计系统验证页面，包含色彩、排版、组件、动画、间距和布局规范的交互展示。

## 📋 访问方式

### 1. 完整设计预览（含交互）
```
http://localhost:5173?design-preview=1
```

展示完整的工作区布局，包括：
- 导航轨、树形菜单、主编辑区
- Agent 面板与消息流
- 标签页、编辑器、测试运行器
- 命令面板、主题切换

### 2. **风格系统验证页面**（新增）
```
http://localhost:5173?style-validation=1
```

**推荐访问这个页面** — 完整展示设计规范的所有要素：

#### 色彩系统
- 深色主题（默认）：10 个色彩令牌，点击复制十六进制值
- 浅色主题：对应的浅色方案
- 每个色彩显示：名称、角色、用途、十六进制值

#### 排版
- 7 个排版级别：Display、Heading 1–3、Body、Caption、Code
- 每个等级显示：字号、字重、行高、示例文本

#### 组件库
- 按钮变体（Primary、Ghost、Icon）
- 徽章（Success、Warning、Danger、Muted）
- 输入框（文本、文本区）
- 标签页

#### 动画时序
- 5 个核心动画的时长与缓动函数
- 交互式预览演示每个动画

#### 间距系统
- 8 个间距值（4px–32px）基于 4px 基准

#### 布局
- 主布局网格图示：48px 标题栏 + 48px 轨 + 280px 树 + 弹性编辑区 + 320px Agent + 32px 状态栏
- 响应式断点表：4 种分辨率下的布局方案

#### 主题切换
- 右上角按钮快速在深色/浅色主题间切换
- 所有组件、色彩实时响应

### 3. 其他预览页面
```
http://localhost:5173?topbar=1       # 顶部导航栏展示
http://localhost:5173                # 主应用
```

## 🚀 本地运行

```bash
# 启动开发服务器
npm run dev:web

# 在浏览器中打开
http://localhost:5173?style-validation=1
```

## ✨ 设计规范要点

### 色彩
- **单一交互色**：蓝色（深色 #58a6ff，浅色 #0969da）
- **语义色**：绿（成功）、琥珀（警告）、红（失败）
- **深色优先**：深色为默认主题，浅色为精心调整的反色

### 排版
- 字体：Geist Variable + Noto Sans CJK SC（界面），JetBrains Mono（代码）
- 级别清晰：7 个等级从 28px Display 到 10px Caption

### 组件
- 基础：shadcn/ui 现代设计
- 特色：最小化美学，消隐于内容后

### 动画
- 快速响应：100ms（行悬停）
- 流畅过渡：140–180ms（标签页、面板）
- 缓动：cubic-bezier 与 ease-out

### 布局
- IDE 风格：轨 + 树 + 主区 + Agent 面板
- 响应式：4 个断点从桌面到手机

## 📁 文件结构

```
src/features/design-preview/
├── StyleValidation.tsx          # 验证页面组件
├── StyleValidation.css          # 验证页面样式
├── DesignPreview.tsx            # 完整设计预览
├── DesignPreview.css            # 预览样式
└── DesignPreviewExample.tsx      # 示例组件
```

## 🔧 快速修改

### 修改色彩
编辑 `StyleValidation.tsx` 中的 `darkTheme` 和 `lightTheme` 数组：
```tsx
const darkTheme: ColorToken[] = [
  { name: 'accent', value: '#58a6ff', role: '交互 - 蓝色', usage: '按钮、链接、强调' },
  // ...
]
```

### 修改排版
编辑 `typographyScales` 数组：
```tsx
const typographyScales = [
  { name: 'Display', size: '28px', weight: 700, lineHeight: 1.2 },
  // ...
]
```

### 修改动画时序
编辑 `animations` 数组：
```tsx
const animations = [
  { name: '面板打开/关闭', duration: '180ms', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  // ...
]
```

## ✅ 验证清单

- [ ] 色彩系统完整显示（深色 + 浅色）
- [ ] 所有排版级别清晰可见
- [ ] 组件变体正确渲染
- [ ] 动画演示流畅
- [ ] 主题切换无缝过渡
- [ ] 响应式布局适配各屏幕
- [ ] 所有 shadcn/ui 组件使用正确

## 📚 相关文档

- `DESIGN_DRAFT_v2.md` — 完整设计规范
- `DESIGN_VERIFICATION_CHECKLIST.md` — 实现检查表
- `DESIGN_SUMMARY.md` — 项目总结

---

**状态**：✅ 风格验证页面已完成，可交互预览已构建

**访问链接**：
- 🎨 风格系统验证：`http://localhost:5173?style-validation=1`
- 🖼️ 完整设计预览：`http://localhost:5173?design-preview=1`
