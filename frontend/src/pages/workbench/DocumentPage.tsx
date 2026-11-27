import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WorkbenchFrame } from "@/components/workbench/WorkbenchFrame";
import { CodeEditor } from "@/components/workbench/CodeEditor";

export function DocumentPage() {
    return (
        <WorkbenchFrame
            eyebrow="题目 / 文档编辑"
            title="文档编辑"
            description="专注编写题面内容，实时预览最终呈现效果。"
        >
            <div className="editor-layout">
                <CodeEditor
                    fileName="statement.md"
                    language="markdown"
                    value={
                        "# 区间最大子段和\n\n给定一个长度为 n 的整数序列，请你求出其中连续子段的最大和。\n\n## 输入格式\n第一行包含一个整数 n。\n第二行包含 n 个整数。\n\n## 输出格式\n输出一个整数，表示连续子段的最大和。"
                    }
                />
                <Card className="workbench-panel preview-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>预览</h2>
                            <p>题面在评测平台中的显示效果。</p>
                        </div>
                        <Badge variant="secondary">Markdown</Badge>
                    </div>
                    <Separator />
                    <div className="markdown-preview">
                        <h1>区间最大子段和</h1>
                        <p>
                            给定一个长度为 n
                            的整数序列，请你求出其中连续子段的最大和。
                        </p>
                        <h2>输入格式</h2>
                        <p>第一行包含一个整数 n。</p>
                        <p>第二行包含 n 个整数。</p>
                        <h2>输出格式</h2>
                        <p>输出一个整数，表示连续子段的最大和。</p>
                    </div>
                </Card>
            </div>
        </WorkbenchFrame>
    );
}
