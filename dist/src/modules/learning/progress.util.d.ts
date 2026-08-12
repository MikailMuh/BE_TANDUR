import { NodeStatus } from '@prisma/client';
export declare const STATUS: {
    LOCKED: "LOCKED";
    AVAILABLE: "AVAILABLE";
    IN_PROGRESS: "IN_PROGRESS";
    COMPLETED: "COMPLETED";
    PERFECT: "PERFECT";
};
export declare function statusForOrder(order: number, progressStatus: NodeStatus | undefined, previousCompleted: boolean): NodeStatus;
