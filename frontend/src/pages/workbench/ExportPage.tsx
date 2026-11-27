import { Check, Download, FileText, FolderOpen, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WorkbenchFrame } from "@/components/workbench/WorkbenchFrame";

export function ExportPage() {
    return (
        <WorkbenchFrame
            eyebrow="导出"
            title="导出项目"
            description="选择格式，将题目和资源打包交付。"
        >
            <Card className="workbench-panel export-panel">
                <div className="export-option selected">
                    <span className="export-icon">
                        <FolderOpen size={18} />
                    </span>
                    <div>
                        <strong>竞赛题包</strong>
                        <small>题面、样例、测试数据和标程</small>
                    </div>
                    <Check size={17} />
                </div>
                <div className="export-option">
                    <span className="export-icon">
                        <FileText size={18} />
                    </span>
                    <div>
                        <strong>题面文档</strong>
                        <small>仅导出 Markdown 题面与样例</small>
                    </div>
                </div>
                <div className="export-option">
                    <span className="export-icon">
                        <Settings2 size={18} />
                    </span>
                    <div>
                        <strong>评测资源</strong>
                        <small>仅导出测试数据和裁判解</small>
                    </div>
                </div>
                <Separator />
                <div className="export-footer">
                    <span>预计大小 2.4 MB</span>
                    <Button>
                        <Download size={15} />
                        导出 ZIP
                    </Button>
                </div>
            </Card>
        </WorkbenchFrame>
    );
}
