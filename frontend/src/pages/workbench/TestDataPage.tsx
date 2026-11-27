import { ChevronRight, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WorkbenchFrame } from "@/components/workbench/WorkbenchFrame";

export function TestDataPage() {
    return (
        <WorkbenchFrame
            eyebrow="题目 / 测试数据与样例"
            title="测试数据与样例"
            description="组织样例和测试点，确认题目的覆盖范围。"
        >
            <Card className="workbench-panel">
                <div className="panel-heading">
                    <div>
                        <h2>样例</h2>
                        <p>展示给答题者的输入与输出。</p>
                    </div>
                    <Button>
                        <Plus size={15} />
                        添加样例
                    </Button>
                </div>
                <Separator />
                <div className="sample-grid">
                    <Sample title="样例 1" input="5\n-2 1 -3 4 -1" output="4" />
                    <Sample title="样例 2" input="3\n-1 -2 -3" output="-1" />
                </div>
            </Card>
            <Card className="workbench-panel">
                <div className="panel-heading">
                    <div>
                        <h2>测试点</h2>
                        <p>共 12 个测试点，覆盖边界与大规模数据。</p>
                    </div>
                    <Button variant="outline">
                        <Upload size={15} />
                        导入数据
                    </Button>
                </div>
                <Separator />
                <div className="data-status">
                    <span className="status-dot" />
                    <strong>数据集完整</strong>
                    <span>12 / 12 个测试点已配置</span>
                    <Button variant="ghost" size="sm">
                        管理测试点 <ChevronRight size={14} />
                    </Button>
                </div>
            </Card>
        </WorkbenchFrame>
    );
}

function Sample({
    title,
    input,
    output,
}: {
    title: string;
    input: string;
    output: string;
}) {
    return (
        <div className="sample">
            <strong>{title}</strong>
            <div>
                <small>输入</small>
                <pre>{input}</pre>
            </div>
            <div>
                <small>输出</small>
                <pre>{output}</pre>
            </div>
        </div>
    );
}
