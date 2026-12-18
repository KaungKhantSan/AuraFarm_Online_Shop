"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = void 0;
const express_validator_1 = require("express-validator");
const validateRequest = (req, res, next) => {
    var _a, _b;
    const result = (0, express_validator_1.validationResult)(req);
    if (!result.isEmpty()) {
        const errors = result.array();
        const firstMessage = (_b = (_a = errors[0]) === null || _a === void 0 ? void 0 : _a.msg) !== null && _b !== void 0 ? _b : "Validation failed. Please check your input.";
        // Return here: the response is already sent, calling next() would reach
        // the route handler and produce a "headers already sent" error.
        return res.status(400).json({
            message: firstMessage,
            errors,
        });
    }
    next();
};
exports.validateRequest = validateRequest;
//# sourceMappingURL=ProductValidate.js.map