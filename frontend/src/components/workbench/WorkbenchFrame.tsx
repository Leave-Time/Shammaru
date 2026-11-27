import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import "./workbench.css";

export function WorkbenchFrame({
    eyebrow,
    title,
    description,
    children,
}: {
    eyebrow: string;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <div className="workbench-scroll">
            <div className="workbench-inner">
                <div className="breadcrumb">
                    工作区 <ChevronRight size={13} /> <strong>{eyebrow}</strong>
                </div>
                <header className="workbench-heading">
                    <div>
                        <p className="eyebrow">题目工坊 · 项目空间</p>
                        <h1>{title}</h1>
                        <p>{description}</p>
                    </div>
                </header>
                <div className="workbench-content">{children}</div>
            </div>
        </div>
    );
}
