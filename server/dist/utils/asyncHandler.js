"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const aysncHandler = (controllerfn) => (req, res, next) => {
    Promise.resolve(controllerfn(req, res, next)).catch(next);
};
exports.default = aysncHandler;
//# sourceMappingURL=asyncHandler.js.map