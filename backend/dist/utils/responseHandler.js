"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendBadRequestResponse = exports.sendForbiddenResponse = exports.sendUnauthorizedResponse = exports.sendValidationError = exports.sendNotFoundResponse = exports.sendErrorResponse = exports.sendSuccessNoDataResponse = exports.sendSuccessResponse = void 0;
const HttpStatusCode_1 = require("./HttpStatusCode");
// success response with data
const sendSuccessResponse = (res, data, status = HttpStatusCode_1.HttpStatusCode.OK) => {
    return res.status(status).json({ success: true, data });
};
exports.sendSuccessResponse = sendSuccessResponse;
// success response without data (e.g., for delete operations)
const sendSuccessNoDataResponse = (res, message = 'Operation successful', status = HttpStatusCode_1.HttpStatusCode.OK) => {
    return res.status(status).json({ success: true, message });
};
exports.sendSuccessNoDataResponse = sendSuccessNoDataResponse;
// error response
const sendErrorResponse = (res, message, status = HttpStatusCode_1.HttpStatusCode.INTERNAL_SERVER_ERROR) => {
    return res.status(status).json({ success: false, error: { message } });
};
exports.sendErrorResponse = sendErrorResponse;
// not found response
const sendNotFoundResponse = (res, message, status = HttpStatusCode_1.HttpStatusCode.NOT_FOUND) => {
    return res.status(status).json({ success: false, error: { message } });
};
exports.sendNotFoundResponse = sendNotFoundResponse;
// validation error response
const sendValidationError = (res, message, errors, status = HttpStatusCode_1.HttpStatusCode.BAD_REQUEST) => {
    return res.status(status).json({
        success: false,
        error: {
            message: message,
            errors: errors,
        },
    });
};
exports.sendValidationError = sendValidationError;
// unauthorized response
const sendUnauthorizedResponse = (res, message = 'Unauthorized', status = HttpStatusCode_1.HttpStatusCode.UNAUTHORIZED) => {
    return res.status(status).json({ success: false, error: { message } });
};
exports.sendUnauthorizedResponse = sendUnauthorizedResponse;
// forbidden response
const sendForbiddenResponse = (res, message = 'Forbidden', status = HttpStatusCode_1.HttpStatusCode.FORBIDDEN) => {
    return res.status(status).json({ success: false, error: { message } });
};
exports.sendForbiddenResponse = sendForbiddenResponse;
// bad request response
const sendBadRequestResponse = (res, message, status = HttpStatusCode_1.HttpStatusCode.BAD_REQUEST) => {
    return res.status(status).json({ success: false, error: { message } });
};
exports.sendBadRequestResponse = sendBadRequestResponse;
