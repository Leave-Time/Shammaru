import { Plus, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { WorkbenchFrame } from "@/components/workbench/WorkbenchFrame";

export function ProblemInfoPage() {
    return (
        <WorkbenchFrame
            eyebrow="题目 / 题目信息"
            title="区间最大子段和"
            description="完善题目的基本信息，建立清晰的出题上下文。"
        >
            <Card className="workbench-panel">
                <div className="panel-heading">
                    <div>
                        <h2>题目概览</h2>
                        <p>题目名称、难度和标签。</p>
                    </div>
                    <Button>
                        <Save size={15} />
                        保存
                    </Button>
                </div>
                <Separator />
                <div className="form-grid">
                    <label className="field">
                        <span>题目名称</span>
                        <Input defaultValue="区间最大子段和" />
                    </label>
                    <label className="field">
                        <span>难度</span>
                        <Input defaultValue="困难" />
                    </label>
                    <label className="field">
                        <span>题目编号</span>
                        <Input defaultValue="P1001" />
                    </label>
                    <label className="field">
                        <span>时间限制</span>
                        <Input defaultValue="1000 ms" />
                    </label>
                </div>
                <label className="field">
                    <span>题目简介</span>
                    <textarea defaultValue="给定一个整数序列，求所有连续子段中的最大和。" />
                </label>
            </Card>
            <Card className="workbench-panel">
                <div className="panel-heading">
                    <div>
                        <h2>标签</h2>
                        <p>使用标签帮助团队快速定位题目。</p>
                    </div>
                    <Button variant="outline">
                        <Plus size={15} />
                        添加标签
                    </Button>
                </div>
                <div className="tag-list">
                    <Badge>动态规划</Badge>
                    <Badge>线段树</Badge>
                    <Badge>序列</Badge>
                </div>
            </Card>
        </WorkbenchFrame>
    );
}
