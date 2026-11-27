import { ChevronRight, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { WorkbenchFrame } from "@/components/workbench/WorkbenchFrame";

export function ProjectSettingsPage() {
    return (
        <WorkbenchFrame
            eyebrow="项目设置"
            title="项目设置"
            description="管理项目基础信息与默认配置。"
        >
            <Card className="workbench-panel settings-panel">
                <div className="panel-heading">
                    <div>
                        <h2>基本信息</h2>
                        <p>这些信息会用于项目首页和导出文件。</p>
                    </div>
                    <Button>
                        <Save size={15} />
                        保存更改
                    </Button>
                </div>
                <Separator />
                <label className="field">
                    <span>项目名称</span>
                    <Input defaultValue="2024 秋季赛题目集" />
                </label>
                <label className="field">
                    <span>项目标识</span>
                    <Input defaultValue="autumn-2024" />
                </label>
                <label className="field">
                    <span>项目描述</span>
                    <textarea defaultValue="面向校内竞赛的算法题目集合。" />
                </label>
            </Card>
            <Card className="workbench-panel">
                <div className="panel-heading">
                    <div>
                        <h2>默认设置</h2>
                        <p>为新建题目预设语言和评测规则。</p>
                    </div>
                </div>
                <Separator />
                <div className="setting-row">
                    <div>
                        <strong>默认编程语言</strong>
                        <small>新题目会继承这个选择</small>
                    </div>
                    <Badge variant="secondary">
                        C++17 <ChevronRight size={13} />
                    </Badge>
                </div>
                <div className="setting-row">
                    <div>
                        <strong>评测模式</strong>
                        <small>使用标准输入输出进行评测</small>
                    </div>
                    <Badge variant="secondary">标准评测</Badge>
                </div>
            </Card>
        </WorkbenchFrame>
    );
}
