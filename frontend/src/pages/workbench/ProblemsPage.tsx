import { ChevronRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WorkbenchFrame } from "@/components/workbench/WorkbenchFrame";
import "./problem.css";

export function ProblemsPage({
    onSelect,
    onSelectProblem,
}: {
    onSelect: (label: string) => void;
    onSelectProblem?: (problemId: string) => void;
}) {
    const problems = [
        ["区间最大子段和", "P1001", "已发布", "困难"],
        ["迷宫探险家", "P1002", "草稿", "中等"],
        ["多项式乘法", "P1003", "已发布", "困难"],
    ];
    return (
        <WorkbenchFrame
            eyebrow="题目"
            title="题目"
            description="管理项目中的全部题目，进入题目后继续编辑。"
        >
            <Card className="workbench-panel problem-list-panel">
                <div className="panel-heading">
                    <div>
                        <h2>全部题目</h2>
                        <p>{problems.length} 道题目 · 最近更新</p>
                    </div>
                    <Button onClick={() => onSelect("题目信息")}>
                        <Plus size={15} />
                        新建题目
                    </Button>
                </div>
                <Separator />
                <div className="problem-list">
                    {problems.map(([name, id, status, level]) => (
                        <button
                            className="problem-row"
                            key={id}
                            onClick={() => onSelectProblem?.(id)}
                        >
                            <span className="problem-index">{id}</span>
                            <span className="problem-name">
                                <strong>{name}</strong>
                                <small>更新于今天 · C++17</small>
                            </span>
                            <Badge
                                variant="secondary"
                                className={
                                    status === "草稿"
                                        ? "draft-badge"
                                        : "published-badge"
                                }
                            >
                                {status}
                            </Badge>
                            <span
                                className={`problem-level ${level === "困难" ? "hard" : "medium"}`}
                            >
                                {level}
                            </span>
                            <ChevronRight size={15} />
                        </button>
                    ))}
                </div>
            </Card>
        </WorkbenchFrame>
    );
}
