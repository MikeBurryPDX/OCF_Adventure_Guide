"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPrivacy = exports.userRateLimit = exports.ownerOrAdmin = exports.requireStaffType = exports.authorize = exports.optionalAuth = exports.authenticate = void 0;
var jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
var db_1 = __importDefault(require("../database/db"));
var redis_1 = require("../services/redis");
var errors_1 = require("../utils/errors");
/**
 * Verify JWT token middleware
 */
var authenticate = function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var authHeader, token, isBlacklisted, decoded, user, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 3, , 4]);
                authHeader = req.headers.authorization;
                if (!authHeader || !authHeader.startsWith('Bearer ')) {
                    throw new errors_1.AppError('No token provided', 401);
                }
                token = authHeader.substring(7);
                return [4 /*yield*/, redis_1.redisClient.get("token:blacklist:".concat(token))];
            case 1:
                isBlacklisted = _a.sent();
                if (isBlacklisted) {
                    throw new errors_1.AppError('Token has been revoked', 401);
                }
                decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
                return [4 /*yield*/, (0, db_1.default)('users')
                        .select('id', 'email', 'role', 'staff_type', 'is_active', 'is_banned')
                        .where('id', decoded.userId)
                        .first()];
            case 2:
                user = _a.sent();
                if (!user) {
                    throw new errors_1.AppError('User not found', 401);
                }
                if (!user.is_active) {
                    throw new errors_1.AppError('Account is disabled', 403);
                }
                if (user.is_banned) {
                    throw new errors_1.AppError('Account is banned', 403);
                }
                // Attach user to request
                req.user = {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    staffType: user.staff_type
                };
                next();
                return [3 /*break*/, 4];
            case 3:
                error_1 = _a.sent();
                if (error_1 instanceof jsonwebtoken_1.default.TokenExpiredError) {
                    next(new errors_1.AppError('Token expired', 401));
                }
                else if (error_1 instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                    next(new errors_1.AppError('Invalid token', 401));
                }
                else {
                    next(error_1);
                }
                return [3 /*break*/, 4];
            case 4: return [2 /*return*/];
        }
    });
}); };
exports.authenticate = authenticate;
/**
 * Optional authentication - doesn't fail if no token
 */
var optionalAuth = function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var authHeader, token, isBlacklisted, decoded, user, error_2;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 3, , 4]);
                authHeader = req.headers.authorization;
                if (!authHeader || !authHeader.startsWith('Bearer ')) {
                    return [2 /*return*/, next()];
                }
                token = authHeader.substring(7);
                return [4 /*yield*/, redis_1.redisClient.get("token:blacklist:".concat(token))];
            case 1:
                isBlacklisted = _a.sent();
                if (isBlacklisted) {
                    return [2 /*return*/, next()];
                }
                decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
                return [4 /*yield*/, (0, db_1.default)('users')
                        .select('id', 'email', 'role', 'staff_type', 'is_active', 'is_banned')
                        .where('id', decoded.userId)
                        .first()];
            case 2:
                user = _a.sent();
                if (user && user.is_active && !user.is_banned) {
                    req.user = {
                        id: user.id,
                        email: user.email,
                        role: user.role,
                        staffType: user.staff_type
                    };
                }
                next();
                return [3 /*break*/, 4];
            case 3:
                error_2 = _a.sent();
                // Ignore errors for optional auth
                next();
                return [3 /*break*/, 4];
            case 4: return [2 /*return*/];
        }
    });
}); };
exports.optionalAuth = optionalAuth;
/**
 * Check if user has required role
 */
var authorize = function () {
    var allowedRoles = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        allowedRoles[_i] = arguments[_i];
    }
    return function (req, res, next) {
        if (!req.user) {
            return next(new errors_1.AppError('Authentication required', 401));
        }
        var roleHierarchy = {
            'guest': 0,
            'visitor': 1,
            'staff': 2,
            'lead': 3,
            'admin': 4,
            'developer': 5
        };
        var userRoleLevel = roleHierarchy[req.user.role] || 0;
        // Check if user has any of the allowed roles or higher
        var hasPermission = allowedRoles.some(function (role) {
            var requiredLevel = roleHierarchy[role] || 0;
            return userRoleLevel >= requiredLevel;
        });
        if (!hasPermission) {
            return next(new errors_1.AppError('Insufficient permissions', 403));
        }
        next();
    };
};
exports.authorize = authorize;
/**
 * Check if user has specific staff type
 */
var requireStaffType = function () {
    var allowedTypes = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        allowedTypes[_i] = arguments[_i];
    }
    return function (req, res, next) {
        if (!req.user) {
            return next(new errors_1.AppError('Authentication required', 401));
        }
        // Admins and developers bypass staff type requirements
        if (req.user.role === 'admin' || req.user.role === 'developer') {
            return next();
        }
        if (!req.user.staffType || !allowedTypes.includes(req.user.staffType)) {
            return next(new errors_1.AppError('Invalid staff type for this operation', 403));
        }
        next();
    };
};
exports.requireStaffType = requireStaffType;
/**
 * Check if user owns the resource or is admin
 */
var ownerOrAdmin = function (getUserId) {
    return function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
        var resourceUserId;
        return __generator(this, function (_a) {
            if (!req.user) {
                return [2 /*return*/, next(new errors_1.AppError('Authentication required', 401))];
            }
            // Admins and developers can access any resource
            if (req.user.role === 'admin' || req.user.role === 'developer') {
                return [2 /*return*/, next()];
            }
            resourceUserId = getUserId(req);
            if (!resourceUserId || resourceUserId !== req.user.id) {
                return [2 /*return*/, next(new errors_1.AppError('Access denied', 403))];
            }
            next();
            return [2 /*return*/];
        });
    }); };
};
exports.ownerOrAdmin = ownerOrAdmin;
/**
 * Rate limiting per user
 */
var userRateLimit = function (maxRequests, windowMs) {
    return function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
        var key, current;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!req.user) {
                        return [2 /*return*/, next()];
                    }
                    key = "rate:".concat(req.user.id, ":").concat(req.path);
                    return [4 /*yield*/, redis_1.redisClient.incr(key)];
                case 1:
                    current = _a.sent();
                    if (!(current === 1)) return [3 /*break*/, 3];
                    return [4 /*yield*/, redis_1.redisClient.expire(key, Math.ceil(windowMs / 1000))];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3:
                    if (current > maxRequests) {
                        return [2 /*return*/, next(new errors_1.AppError('Too many requests', 429))];
                    }
                    next();
                    return [2 /*return*/];
            }
        });
    }); };
};
exports.userRateLimit = userRateLimit;
/**
 * Check privacy settings for resource access
 */
var checkPrivacy = function (getResourceOwnerId, privacyField) {
    if (privacyField === void 0) { privacyField = 'profile_visibility'; }
    return function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
        var resourceOwnerId, owner, privacyLevel, _a, sharedCrew, roleHierarchy, error_3;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 10, , 11]);
                    return [4 /*yield*/, getResourceOwnerId(req)];
                case 1:
                    resourceOwnerId = _b.sent();
                    if (!resourceOwnerId) {
                        return [2 /*return*/, next()];
                    }
                    // Owner can always access their own resources
                    if (req.user && req.user.id === resourceOwnerId) {
                        return [2 /*return*/, next()];
                    }
                    return [4 /*yield*/, (0, db_1.default)('users')
                            .select(privacyField)
                            .where('id', resourceOwnerId)
                            .first()];
                case 2:
                    owner = _b.sent();
                    if (!owner) {
                        return [2 /*return*/, next(new errors_1.AppError('Resource not found', 404))];
                    }
                    privacyLevel = owner[privacyField];
                    _a = privacyLevel;
                    switch (_a) {
                        case 'public': return [3 /*break*/, 3];
                        case 'crew_only': return [3 /*break*/, 4];
                        case 'staff_only': return [3 /*break*/, 6];
                        case 'private': return [3 /*break*/, 7];
                    }
                    return [3 /*break*/, 8];
                case 3: 
                // Anyone can access
                return [2 /*return*/, next()];
                case 4:
                    // Check if users share a crew
                    if (!req.user) {
                        return [2 /*return*/, next(new errors_1.AppError('Authentication required', 401))];
                    }
                    return [4 /*yield*/, (0, db_1.default)('crew_members as cm1')
                            .join('crew_members as cm2', 'cm1.crew_id', 'cm2.crew_id')
                            .where('cm1.user_id', req.user.id)
                            .where('cm2.user_id', resourceOwnerId)
                            .where('cm1.status', 'approved')
                            .where('cm2.status', 'approved')
                            .first()];
                case 5:
                    sharedCrew = _b.sent();
                    if (!sharedCrew) {
                        return [2 /*return*/, next(new errors_1.AppError('Access restricted to crew members', 403))];
                    }
                    return [2 /*return*/, next()];
                case 6:
                    // Only staff and above can access
                    if (!req.user) {
                        return [2 /*return*/, next(new errors_1.AppError('Authentication required', 401))];
                    }
                    roleHierarchy = {
                        'guest': 0,
                        'visitor': 1,
                        'staff': 2,
                        'lead': 3,
                        'admin': 4,
                        'developer': 5
                    };
                    if (roleHierarchy[req.user.role] < 2) {
                        return [2 /*return*/, next(new errors_1.AppError('Access restricted to staff', 403))];
                    }
                    return [2 /*return*/, next()];
                case 7:
                    // Only owner, admins, and developers can access
                    if (!req.user) {
                        return [2 /*return*/, next(new errors_1.AppError('Access denied', 403))];
                    }
                    if (req.user.role !== 'admin' && req.user.role !== 'developer') {
                        return [2 /*return*/, next(new errors_1.AppError('Access denied', 403))];
                    }
                    return [2 /*return*/, next()];
                case 8: return [2 /*return*/, next(new errors_1.AppError('Invalid privacy setting', 500))];
                case 9: return [3 /*break*/, 11];
                case 10:
                    error_3 = _b.sent();
                    next(error_3);
                    return [3 /*break*/, 11];
                case 11: return [2 /*return*/];
            }
        });
    }); };
};
exports.checkPrivacy = checkPrivacy;
