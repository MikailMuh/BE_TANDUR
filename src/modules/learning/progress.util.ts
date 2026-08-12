import { NodeStatus } from '@prisma/client';

/** Central place for the five-state node lifecycle from DESAIN.md section 4.2 (LOCKED -> AVAILABLE -> IN_PROGRESS -> COMPLETED -> PERFECT). */
export const STATUS = NodeStatus;

export function statusForOrder(
  order: number,
  progressStatus: NodeStatus | undefined,
  previousCompleted: boolean,
): NodeStatus {
  if (progressStatus) return progressStatus;
  if (order === 1 || previousCompleted) return STATUS.AVAILABLE;
  return STATUS.LOCKED;
}
