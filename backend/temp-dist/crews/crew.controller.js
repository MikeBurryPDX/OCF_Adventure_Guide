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
var crew_service_1 = __importDefault(require("./crew.service"));
var CrewController = /** @class */ (function () {
    function CrewController() {
    }
    /**
     * Get all crews
     */
    CrewController.prototype.getAllCrews = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, isActive, isRecruiting, category, crews, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        _a = req.query, isActive = _a.isActive, isRecruiting = _a.isRecruiting, category = _a.category;
                        return [4 /*yield*/, crew_service_1.default.getAllCrews({
                                isActive: isActive !== undefined ? isActive === 'true' : undefined,
                                isRecruiting: isRecruiting !== undefined ? isRecruiting === 'true' : undefined,
                                category: category
                            })];
                    case 1:
                        crews = _b.sent();
                        res.json({
                            success: true,
                            data: crews
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _b.sent();
                        next(error_1);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get a single crew by ID
     */
    CrewController.prototype.getCrewById = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var id, crew, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        id = req.params.id;
                        return [4 /*yield*/, crew_service_1.default.getCrewById(id)];
                    case 1:
                        crew = _a.sent();
                        res.json({
                            success: true,
                            data: crew
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_2 = _a.sent();
                        next(error_2);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get user's crews
     */
    CrewController.prototype.getUserCrews = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var crews, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                error: { message: 'Not authenticated' }
                            });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, crew_service_1.default.getUserCrews(req.user.id)];
                    case 1:
                        crews = _a.sent();
                        res.json({
                            success: true,
                            data: crews
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_3 = _a.sent();
                        next(error_3);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Create a new crew
     */
    CrewController.prototype.createCrew = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var isAdmin, crew, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                error: { message: 'Not authenticated' }
                            });
                            return [2 /*return*/];
                        }
                        isAdmin = ['admin', 'developer', 'staff_admin', 'vendor_admin', 'entertainment_admin'].includes(req.user.role);
                        if (!isAdmin) {
                            // Non-admins can create crews if they are a team lead (checked in service)
                            // The service will verify team leadership when creating the crew
                        }
                        return [4 /*yield*/, crew_service_1.default.createCrew(req.body, req.user.id)];
                    case 1:
                        crew = _a.sent();
                        res.status(201).json({
                            success: true,
                            data: crew
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_4 = _a.sent();
                        next(error_4);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Update a crew
     */
    CrewController.prototype.updateCrew = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var id, crew, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                error: { message: 'Not authenticated' }
                            });
                            return [2 /*return*/];
                        }
                        id = req.params.id;
                        return [4 /*yield*/, crew_service_1.default.updateCrew(id, req.body, req.user.id, req.user.role)];
                    case 1:
                        crew = _a.sent();
                        res.json({
                            success: true,
                            data: crew
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_5 = _a.sent();
                        next(error_5);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Delete/deactivate a crew
     */
    CrewController.prototype.deleteCrew = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var id, result, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                error: { message: 'Not authenticated' }
                            });
                            return [2 /*return*/];
                        }
                        id = req.params.id;
                        return [4 /*yield*/, crew_service_1.default.deleteCrew(id, req.user.id, req.user.role)];
                    case 1:
                        result = _a.sent();
                        res.json({
                            success: true,
                            data: result
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_6 = _a.sent();
                        next(error_6);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get crew members
     */
    CrewController.prototype.getCrewMembers = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var id, includeApplications, members, error_7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        id = req.params.id;
                        includeApplications = req.query.includeApplications;
                        return [4 /*yield*/, crew_service_1.default.getCrewMembers(id, includeApplications === 'true')];
                    case 1:
                        members = _a.sent();
                        res.json({
                            success: true,
                            data: members
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_7 = _a.sent();
                        next(error_7);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Apply to join a crew
     */
    CrewController.prototype.applyToJoinCrew = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var id, _a, message, answers, result, error_8;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                error: { message: 'Not authenticated' }
                            });
                            return [2 /*return*/];
                        }
                        id = req.params.id;
                        _a = req.body, message = _a.message, answers = _a.answers;
                        return [4 /*yield*/, crew_service_1.default.applyToJoinCrew(id, req.user.id, message, answers)];
                    case 1:
                        result = _b.sent();
                        res.json({
                            success: true,
                            data: result
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_8 = _b.sent();
                        next(error_8);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handle crew application (approve/reject)
     */
    CrewController.prototype.handleApplication = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var applicationId, _a, action, notes, result, error_9;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                error: { message: 'Not authenticated' }
                            });
                            return [2 /*return*/];
                        }
                        applicationId = req.params.applicationId;
                        _a = req.body, action = _a.action, notes = _a.notes;
                        if (!['approve', 'reject'].includes(action)) {
                            res.status(400).json({
                                success: false,
                                error: { message: 'Invalid action. Must be "approve" or "reject"' }
                            });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, crew_service_1.default.handleApplication(applicationId, action, req.user.id, notes)];
                    case 1:
                        result = _b.sent();
                        res.json({
                            success: true,
                            data: result
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_9 = _b.sent();
                        next(error_9);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Update crew member role/permissions
     */
    CrewController.prototype.updateMemberRole = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, crewId, memberId, result, error_10;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                error: { message: 'Not authenticated' }
                            });
                            return [2 /*return*/];
                        }
                        _a = req.params, crewId = _a.crewId, memberId = _a.memberId;
                        return [4 /*yield*/, crew_service_1.default.updateMemberRole(crewId, memberId, req.body, req.user.id, req.user.role)];
                    case 1:
                        result = _b.sent();
                        res.json({
                            success: true,
                            data: result
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_10 = _b.sent();
                        next(error_10);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Remove a member from crew
     */
    CrewController.prototype.removeMember = function (req, res, next) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, crewId, memberId, result, error_11;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                error: { message: 'Not authenticated' }
                            });
                            return [2 /*return*/];
                        }
                        _a = req.params, crewId = _a.crewId, memberId = _a.memberId;
                        return [4 /*yield*/, crew_service_1.default.removeMember(crewId, memberId, req.user.id, req.user.role)];
                    case 1:
                        result = _b.sent();
                        res.json({
                            success: true,
                            data: result
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_11 = _b.sent();
                        next(error_11);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    return CrewController;
}());
exports.default = new CrewController();
