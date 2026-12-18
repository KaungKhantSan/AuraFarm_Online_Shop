"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUser = void 0;
const express_validator_1 = require("express-validator");
const validateUser = (req, res, next) => {
    var _a, _b;
    const result = (0, express_validator_1.validationResult)(req);
    if (!result.isEmpty()) {
        const errors = result.array();
        const firstMessage = (_b = (_a = errors[0]) === null || _a === void 0 ? void 0 : _a.msg) !== null && _b !== void 0 ? _b : "Validation failed. Please check your input.";
        // The response is already sent; returning prevents `next()` from running
        // the controller and triggering "headers already sent".
        return res.status(400).json({
            message: firstMessage,
            errors,
        });
    }
    next();
};
exports.validateUser = validateUser;
//# sourceMappingURL=UserValidate.js.map