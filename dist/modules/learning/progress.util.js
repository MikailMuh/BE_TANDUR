"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.STATUS = void 0;
exports.statusForOrder = statusForOrder;
const client_1 = require("@prisma/client");
exports.STATUS = client_1.NodeStatus;
function statusForOrder(order, progressStatus, previousCompleted) {
    if (progressStatus)
        return progressStatus;
    if (order === 1 || previousCompleted)
        return exports.STATUS.AVAILABLE;
    return exports.STATUS.LOCKED;
}
//# sourceMappingURL=progress.util.js.map