# Shammaru

基于 Wails v2、Go 和 React + TypeScript 的桌面题目工作台，用于组织竞赛题目、题面、测试数据、参考解及导出资源。

## 目录结构

```text
main.go                       Wails 入口与前端资源嵌入
internal/                     Go 后端，按业务职责划分
  app/                        应用生命周期、Wails 接口与设置
  domain/                     项目与题目的领域模型
  project/                    项目存储和题目文件管理
  document/                   题面文档编译
  generator/                  测试数据生成
  judge/                      程序执行、资源限制与输出校验
  export/                     项目打包导出
frontend/
  src/
    App.tsx                   应用状态与页面切换
    main.tsx                  React 入口
    pages/                    页面及页面专属样式
      dashboard/              项目首页
      welcome/                欢迎页
      settings/               应用设置
      workbench/              项目设置、题目、文档、数据、解答与导出页面
    components/               可复用组件及其样式
      layout/                 应用外壳与导航
      workbench/              工作台共用框架、样式和代码编辑器
      ui/                     shadcn/ui 基础组件
    hooks/                    React 状态与交互逻辑
    services/                 后端调用与本地设置访问
    lib/                      通用工具
    assets/                   字体和图片
    style.css                 全局样式与主题
  wailsjs/                    Wails 生成的前后端绑定
build/                        平台元数据、图标与安装器配置
docs/                         项目文档
```

新增页面放入 `frontend/src/pages/` 对应目录，每个页面单独一个文件，样式就近维护。跨页面复用的组件放入 `components/`；调用 Go 接口和存储的代码放入 `services/`。直接导入具体模块，避免建立集中导出所有页面的文件。

Go 测试与实现放在同一目录。`frontend/dist/`、`build/bin/` 和 `node_modules/` 是生成内容，不应手动编辑或提交；`frontend/wailsjs/` 由 Wails 工具维护。

## 开发与验证

需要 Go 1.25、Node.js、pnpm 和兼容 Wails v2 的 CLI，以及对应平台的 Wails 系统依赖。

```sh
# 安装前端依赖
cd frontend
pnpm install --frozen-lockfile
cd ..

# 启动桌面开发环境
wails dev

# 构建前端并检查 TypeScript
cd frontend
pnpm run build
cd ..

# 运行后端测试（main.go 嵌入 frontend/dist，因此先构建前端）
go test ./...

# 打包桌面应用
wails build
```

项目文件格式参见 [docs/project-format.md](docs/project-format.md)。
