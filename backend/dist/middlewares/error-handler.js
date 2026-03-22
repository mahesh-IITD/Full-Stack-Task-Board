"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const library_1 = require("@prisma/client/runtime/library");
const zod_1 = require("zod");
const jsonwebtoken_1 = require("jsonwebtoken");
const responseHandler_1 = require("../utils/responseHandler");
const errorHandler = (error, request, response, next) => {
    //log on to the error stack for debugging purposes
    //handle zod error
    if (error instanceof zod_1.z.ZodError) {
        const errors = error.errors.map((e) => e.message);
        return (0, responseHandler_1.sendValidationError)(response, 'Validation Error', errors);
    }
    //handle prisma error
    if (error instanceof library_1.PrismaClientKnownRequestError) {
        const message = process.env.APP_ENV == 'development'
            ? `Prisma Error Occured: ${error.message}`
            : 'Error occured';
        return (0, responseHandler_1.sendBadRequestResponse)(response, message);
    }
    //handle jwt error
    if (error instanceof jsonwebtoken_1.JsonWebTokenError) {
        const message = process.env.APP_ENV == 'development'
            ? `Jwt Error Occured: ${error.message}`
            : 'Error occured';
        return (0, responseHandler_1.sendBadRequestResponse)(response, message);
    }
    //handle different types of errors
    const message = process.env.APP_ENV == 'development'
        ? ((error === null || error === void 0 ? void 0 : error.message) || 'Unknown error')
        : 'Internal Server Error';
    return (0, responseHandler_1.sendBadRequestResponse)(response, message);
};
exports.errorHandler = errorHandler;
