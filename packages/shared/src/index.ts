export type TaskStatus="QUEUED"|"PLANNING"|"RUNNING"|"WAITING_APPROVAL"|"COMPLETED"|"FAILED"|"CANCELLED";
export type BrowserAction="navigate"|"click"|"type"|"fill"|"select"|"check"|"scroll"|"extract"|"screenshot"|"download"|"wait";
export interface PlannedStep { description:string; action:BrowserAction; selector?:string; value?:string; url?:string; }
export interface AgentPlan { steps:PlannedStep[]; }
