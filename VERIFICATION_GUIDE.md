# 主题系统验证指南

## 🎯 验证目标

1. ✅ 深色模式下主题切换是否生效
2. ✅ AgentPanel 是否应用新主题
3. ✅ 6 个主题是否完整可用

## 🚀 快速验证（2 分钟）

### 步骤 1：打开应用

开发服务器地址：**http://127.0.0.1:5173**

### 步骤 2：打开浏览器控制台

- Chrome/Edge: `F12` 或 `Ctrl+Shift+I`
- Firefox: `F12` 或 `Ctrl+Shift+K`

### 步骤 3：进入设置页面

1. 点击左侧边栏的 **⚙️ 设置**
2. 找到 **外观** 部分

### 步骤 4：测试主题切换

#### 测试 1：浅色模式
1. 主题模式选择 **浅色**
2. 依次点击 6 个主题卡片：
   - 🌊 海洋蓝
   - 🌲 森林绿
   - 🌅 日落橙
   - 💜 紫罗兰
   - 🌸 玫瑰粉
   - 🪨 石墨灰
3. 观察页面颜色是否变化
4. 查看控制台输出（应该有 `Applied theme: xxx (light mode)`）

#### 测试 2：深色模式
1. 主题模式选择 **深色**
2. 再次依次点击 6 个主题卡片
3. 观察页面颜色是否变化
4. **重点**：检查背景是否从浅色变为深色
5. 查看控制台输出（应该有 `Applied theme: xxx (dark mode)`）

#### 测试 3：AgentPanel
1. 确保右侧 AgentPanel 可见
2. 切换不同主题
3. 观察 AgentPanel 的：
   - 背景色是否变化
   - 边框色是否变化
   - 消息气泡颜色是否变化

### 步骤 5：使用调试工具

在浏览器控制台中输入并运行：
```javascript
window.debugTheme()
```

**预期输出**（深色海洋蓝主题示例）：
```
🎨 Theme Debug Info
─────────────────────────────────────────
Dark class: true ✅
Theme classes: ["theme-ocean"] ✅
─────────────────────────────────────────
CSS Variables:
  --background:
    inline: oklch(0.15 0.015 250) ✅
    computed: oklch(0.15 0.015 250) ✅
  --foreground:
    inline: oklch(0.95 0.01 240) ✅
    computed: oklch(0.95 0.01 240) ✅
  --primary:
    inline: oklch(0.65 0.20 230) ✅
    computed: oklch(0.65 0.20 230) ✅
  [... 更多变量]
```

## 🔍 问题排查

### 问题 1：主题切换没有效果

**症状**：点击主题卡片，页面颜色不变

**排查步骤**：
1. 检查控制台是否有 `Applied theme` 日志
2. 运行 `window.debugTheme()` 查看变量是否设置
3. 检查 `inline` 值和 `computed` 值是否一致
4. 刷新页面（`Ctrl+F5` 强制刷新）

**可能原因**：
- 浏览器缓存了旧的 CSS
- localStorage 中保存了旧的主题ID
- CSS 变量优先级被覆盖

**解决方法**：
```javascript
// 清除缓存的主题
localStorage.removeItem('shammaru-color-scheme')
localStorage.removeItem('shammaru-dark')
// 刷新页面
location.reload()
```

### 问题 2：深色模式不工作

**症状**：切换到深色模式，页面仍然是浅色

**排查步骤**：
1. 检查 `<html>` 标签是否有 `dark` 类
   ```javascript
   document.documentElement.classList.contains('dark')
   ```
2. 运行 `window.debugTheme()` 查看 "Dark class"
3. 检查控制台是否有错误

**可能原因**：
- `WorkspaceApp.tsx` 中的 `dark` 状态没有正确更新
- CSS 变量没有正确覆盖

**解决方法**：
```javascript
// 手动添加 dark 类测试
document.documentElement.classList.add('dark')
// 手动切换主题测试
window.applyTheme = (id, mode) => {
  console.log('Manual theme apply:', id, mode)
  // 这会调用 themes.ts 中的 applyTheme
}
```

### 问题 3：AgentPanel 没有变化

**症状**：主题切换时，AgentPanel 颜色不变

**排查步骤**：
1. 检查 `AgentPanel` 组件是否可见
2. 检查 CSS 是否使用了 CSS 变量
3. 查看浏览器开发工具的 "Computed" 标签

**验证方法**：
```javascript
// 获取 AgentPanel 的计算样式
const panel = document.querySelector('.agent-panel')
const bg = window.getComputedStyle(panel).backgroundColor
console.log('AgentPanel background:', bg)

// 应该看到类似 "rgb(...)" 的值
// 切换主题后，这个值应该变化
```

## 📊 验证检查表

### 浅色模式
- [ ] 海洋蓝主题 - 蓝色调背景和主色
- [ ] 森林绿主题 - 绿色调背景和主色
- [ ] 日落橙主题 - 橙色调背景和主色
- [ ] 紫罗兰主题 - 紫色调背景和主色
- [ ] 玫瑰粉主题 - 粉色调背景和主色
- [ ] 石墨灰主题 - 灰色调背景和主色

### 深色模式
- [ ] 海洋蓝主题 - 深蓝色背景，亮蓝色主色
- [ ] 森林绿主题 - 深绿色背景，亮绿色主色
- [ ] 日落橙主题 - 深橙色背景，亮橙色主色
- [ ] 紫罗兰主题 - 深紫色背景，亮紫色主色
- [ ] 玫瑰粉主题 - 深粉色背景，亮粉色主色
- [ ] 石墨灰主题 - 深灰色背景，亮灰色主色

### AgentPanel
- [ ] 背景色随主题变化
- [ ] 边框色随主题变化
- [ ] 消息气泡颜色随主题变化
- [ ] 文字颜色保持可读性

### 其他组件
- [ ] Sidebar 颜色随主题变化
- [ ] Button 颜色随主题变化
- [ ] Input 颜色随主题变化
- [ ] Card 颜色随主题变化

## 🎯 预期效果

### 海洋蓝主题（深色模式）
- 背景：深蓝灰色 `oklch(0.15 0.015 250)`
- 主色：明亮蓝色 `oklch(0.65 0.20 230)`
- 文字：浅灰白色 `oklch(0.95 0.01 240)`

### 森林绿主题（深色模式）
- 背景：深绿灰色 `oklch(0.16 0.012 160)`
- 主色：明亮绿色 `oklch(0.65 0.18 150)`
- 文字：浅灰白色 `oklch(0.95 0.01 150)`

### 日落橙主题（深色模式）
- 背景：深橙灰色 `oklch(0.17 0.018 55)`
- 主色：明亮橙色 `oklch(0.68 0.20 50)`
- 文字：浅灰白色 `oklch(0.95 0.01 60)`

### 紫罗兰主题（深色模式）
- 背景：深紫灰色 `oklch(0.17 0.015 290)`
- 主色：明亮紫色 `oklch(0.67 0.22 280)`
- 文字：浅灰白色 `oklch(0.95 0.01 285)`

### 玫瑰粉主题（深色模式）
- 背景：深粉灰色 `oklch(0.16 0.015 340)`
- 主色：明亮粉色 `oklch(0.70 0.18 350)`
- 文字：浅灰白色 `oklch(0.95 0.01 350)`

### 石墨灰主题（深色模式）
- 背景：深灰色 `oklch(0.15 0.005 220)`
- 主色：明亮灰色 `oklch(0.75 0.08 220)`
- 文字：浅灰白色 `oklch(0.95 0.005 220)`

## 🐛 已知问题

### 1. 主题切换时闪烁

**原因**：CSS 变量更新需要一帧的时间

**解决方法**（已实施）：
```css
:root {
  transition: background-color 200ms ease, color 200ms ease;
}
```

### 2. 页面刷新后主题重置

**原因**：主题保存在 localStorage，但没有在初始化时读取

**状态**：✅ 已修复（WorkspaceApp.tsx 中已实现）

### 3. AgentPanel 滚动条颜色

**原因**：滚动条样式没有适配主题

**状态**：⚠️ 待改进

**建议方案**：
```css
.agent-panel::-webkit-scrollbar-thumb {
  background: var(--muted);
}
.agent-panel::-webkit-scrollbar-track {
  background: var(--background);
}
```

## 📝 测试报告模板

```markdown
### 测试环境
- 浏览器: [Chrome / Firefox / Edge]
- 版本: [版本号]
- 操作系统: [Windows / macOS / Linux]
- 日期: [YYYY-MM-DD]

### 测试结果
#### 浅色模式
- [ ] 海洋蓝：✅ / ❌ [描述问题]
- [ ] 森林绿：✅ / ❌ [描述问题]
- [ ] 日落橙：✅ / ❌ [描述问题]
- [ ] 紫罗兰：✅ / ❌ [描述问题]
- [ ] 玫瑰粉：✅ / ❌ [描述问题]
- [ ] 石墨灰：✅ / ❌ [描述问题]

#### 深色模式
- [ ] 海洋蓝：✅ / ❌ [描述问题]
- [ ] 森林绿：✅ / ❌ [描述问题]
- [ ] 日落橙：✅ / ❌ [描述问题]
- [ ] 紫罗兰：✅ / ❌ [描述问题]
- [ ] 玫瑰粉：✅ / ❌ [描述问题]
- [ ] 石墨灰：✅ / ❌ [描述问题]

#### AgentPanel
- [ ] 背景色：✅ / ❌
- [ ] 边框色：✅ / ❌
- [ ] 消息颜色：✅ / ❌

### 调试输出
```
[粘贴 window.debugTheme() 的输出]
```

### 截图
[可选：添加截图]

### 其他问题
[描述其他发现的问题]
```

## 🎉 验证完成

如果所有检查项都通过，恭喜！主题系统已经完全正常工作。

如果仍然有问题，请：
1. 复制 `window.debugTheme()` 的输出
2. 描述具体的问题现象
3. 提供浏览器控制台的错误日志
4. 提供截图（如果可能）

---

**验证日期**：2026-10-17
**文档版本**：1.0
