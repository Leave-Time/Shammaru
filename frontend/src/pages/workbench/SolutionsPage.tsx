import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { WorkbenchFrame } from "@/components/workbench/WorkbenchFrame";
import { CodeEditor } from "@/components/workbench/CodeEditor";

export function SolutionsPage() {
    return (
        <WorkbenchFrame
            eyebrow="题目 / 标程与裁判解"
            title="标程与裁判解"
            description="维护可信的参考实现，并验证评测逻辑。"
        >
            <CodeEditor
                fileName="main.cpp"
                language="cpp"
                value={`#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  ios::sync_with_stdio(false);\n  cin.tie(nullptr);\n  int n; cin >> n;\n  long long best = LLONG_MIN, sum = 0, x;\n  while (n--) { cin >> x; sum = max(x, sum + x); best = max(best, sum); }\n  cout << best << '\\n';\n}`}
            />
            <Card className="workbench-panel">
                <div className="setting-row">
                    <div>
                        <strong>最近一次验证</strong>
                        <small>所有测试点均通过 · 2.4 秒前</small>
                    </div>
                    <span className="success-label">
                        <Check size={14} />
                        验证通过
                    </span>
                </div>
            </Card>
        </WorkbenchFrame>
    );
}
