"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUser = void 0;
const express_validator_1 = require("express-validator");
const validateUser = (req, res, next) => {
    const result = (0, express_validator_1.validationResult)(req);
    if (!result.isEmpty()) {
        res.status(400).json({ error: result.array() });
    }
    next();
};
exports.validateUser = validateUser;
//# sourceMappingURL=UserValidate.js.map