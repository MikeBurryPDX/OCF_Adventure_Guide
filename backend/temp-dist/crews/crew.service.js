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
exports.CrewService = void 0;
var db_1 = __importDefault(require("../database/db"));
var errors_1 = require("../utils/errors");
var CrewService = /** @class */ (function () {
    function CrewService() {
    }
    /**
     * Get all crews with optional filters
     */
    CrewService.prototype.getAllCrews = function () {
        return __awaiter(this, arguments, void 0, function (filters) {
            var query;
            if (filters === void 0) { filters = {}; }
            return __generator(this, function (_a) {
                query = (0, db_1.default)('crews').select('*');
                if (filters.isActive !== undefined) {
                    query = query.where('is_active', filters.isActive);
                }
                if (filters.isRecruiting !== undefined) {
                    query = query.where('is_recruiting', filters.isRecruiting);
                }
                if (filters.category) {
                    query = query.where('category', filters.category);
                }
                return [2 /*return*/, query.orderBy('name', 'asc')];
            });
        });
    };
    /**
     * Get a single crew by ID
     */
    CrewService.prototype.getCrewById = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var crew, memberCount;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, db_1.default)('crews')
                            .where('id', id)
                            .first()];
                    case 1:
                        crew = _a.sent();
                        if (!crew) {
                            throw new errors_1.AppError('Crew not found', 404);
                        }
                        return [4 /*yield*/, (0, db_1.default)('crew_members')
                                .where('crew_id', id)
                                .where('status', 'approved')
                                .count('* as count')
                                .first()];
                    case 2:
                        memberCount = _a.sent();
                        crew.memberCount = (memberCount === null || memberCount === void 0 ? void 0 : memberCount.count) || 0;
                        return [2 /*return*/, crew];
                }
            });
        });
    };
    /**
     * Get all crews for a specific user
     */
    CrewService.prototype.getUserCrews = function (userId) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, db_1.default)('crew_members')
                        .join('crews', 'crews.id', 'crew_members.crew_id')
                        .where('crew_members.user_id', userId)
                        .where('crew_members.status', 'approved')
                        .select('crews.*', 'crew_members.role', 'crew_members.joined_at', 'crew_members.can_edit_crew', 'crew_members.can_manage_members', 'crew_members.can_send_announcements')
                        .orderBy('crew_members.joined_at', 'desc')];
            });
        });
    };
    /**
     * Create a new crew
     */
    CrewService.prototype.createCrew = function (data, creatorId) {
        return __awaiter(this, void 0, void 0, function () {
            var trx, existing, team, isTeamLead, isDelegateArray, isDelegate, teamMember, canManageCrews, existingInTeam, crew, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, db_1.default.transaction()];
                    case 1:
                        trx = _a.sent();
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 11, , 13]);
                        return [4 /*yield*/, trx('crews')
                                .where('name', data.name)
                                .first()];
                    case 3:
                        existing = _a.sent();
                        if (existing) {
                            throw new errors_1.AppError('Crew name already exists', 400);
                        }
                        // team_id is now required
                        if (!data.team_id) {
                            throw new errors_1.AppError('team_id is required', 400);
                        }
                        return [4 /*yield*/, trx('teams')
                                .where('id', data.team_id)
                                .first()];
                    case 4:
                        team = _a.sent();
                        if (!team) {
                            throw new errors_1.AppError('Team not found', 404);
                        }
                        isTeamLead = team.team_lead_id === creatorId;
                        isDelegateArray = team.team_lead_delegates;
                        isDelegate = isDelegateArray && Array.isArray(isDelegateArray) && isDelegateArray.includes(creatorId);
                        return [4 /*yield*/, trx('team_members')
                                .where('team_id', data.team_id)
                                .where('user_id', creatorId)
                                .where('status', 'approved')
                                .first()];
                    case 5:
                        teamMember = _a.sent();
                        canManageCrews = teamMember && teamMember.can_manage_crews;
                        if (!isTeamLead && !isDelegate && !canManageCrews) {
                            throw new errors_1.AppError('You do not have permission to create crews in this team', 403);
                        }
                        return [4 /*yield*/, trx('crews')
                                .where('name', data.name)
                                .where('team_id', data.team_id)
                                .first()];
                    case 6:
                        existingInTeam = _a.sent();
                        if (existingInTeam) {
                            throw new errors_1.AppError('Crew name already exists in this team', 400);
                        }
                        return [4 /*yield*/, trx('crews')
                                .insert({
                                name: data.name,
                                code: data.code,
                                description: data.description,
                                team_id: data.team_id,
                                email: data.email,
                                phone: data.phone,
                                website: data.website,
                                lead_id: creatorId, // Legacy field
                                crew_lead_id: data.crew_lead_id || creatorId, // New field
                                crew_lead_delegates: data.crew_lead_delegates ? JSON.stringify(data.crew_lead_delegates) : null,
                                shift_name: data.shift_name,
                                shift_details: data.shift_details ? JSON.stringify(data.shift_details) : null,
                                requirements_list: data.requirements_list || data.requirements,
                                max_members: data.max_members || 50,
                                is_active: true,
                                is_recruiting: data.is_recruiting || false,
                                currently_recruiting: data.currently_recruiting || data.is_recruiting || false,
                                visibility: data.visibility || 'public',
                                requires_approval: data.requires_approval !== false,
                                meeting_info: data.meeting_info ? JSON.stringify(data.meeting_info) : null,
                                requirements: data.requirements ? JSON.stringify(data.requirements) : null,
                                benefits: data.benefits ? JSON.stringify(data.benefits) : null,
                                crew_type: data.crew_type,
                                logo_url: data.logo_url,
                                banner_url: data.banner_url,
                                year_founded: data.year_founded,
                                member_count: 1
                            })
                                .returning('*')];
                    case 7:
                        crew = (_a.sent())[0];
                        // Add the creator as the lead member
                        return [4 /*yield*/, trx('crew_members').insert({
                                crew_id: crew.id,
                                user_id: creatorId,
                                team_id: data.team_id,
                                role: 'lead',
                                status: 'approved',
                                joined_at: db_1.default.fn.now(),
                                can_edit_crew: true,
                                can_manage_members: true,
                                can_send_announcements: true
                            })];
                    case 8:
                        // Add the creator as the lead member
                        _a.sent();
                        // Update team crew count
                        return [4 /*yield*/, trx('teams')
                                .where('id', data.team_id)
                                .increment('crew_count', 1)];
                    case 9:
                        // Update team crew count
                        _a.sent();
                        return [4 /*yield*/, trx.commit()];
                    case 10:
                        _a.sent();
                        return [2 /*return*/, crew];
                    case 11:
                        error_1 = _a.sent();
                        return [4 /*yield*/, trx.rollback()];
                    case 12:
                        _a.sent();
                        throw error_1;
                    case 13: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Update crew details
     */
    CrewService.prototype.updateCrew = function (id, data, userId, userRole) {
        return __awaiter(this, void 0, void 0, function () {
            var canEdit, updates, allowedFields, _i, allowedFields_1, field, updatedCrew;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.canEditCrew(id, userId, userRole)];
                    case 1:
                        canEdit = _a.sent();
                        if (!canEdit) {
                            throw new errors_1.AppError('Insufficient permissions to edit this crew', 403);
                        }
                        updates = {};
                        allowedFields = [
                            'name', 'code', 'description', 'email', 'phone', 'website',
                            'max_members', 'is_recruiting', 'currently_recruiting', 'visibility', 'requires_approval',
                            'meeting_info', 'requirements', 'benefits', 'logo_url', 'banner_url',
                            'crew_lead_id', 'crew_lead_delegates', 'shift_name', 'shift_details', 'requirements_list'
                        ];
                        for (_i = 0, allowedFields_1 = allowedFields; _i < allowedFields_1.length; _i++) {
                            field = allowedFields_1[_i];
                            if (data[field] !== undefined) {
                                if (['meeting_info', 'requirements', 'benefits', 'shift_details', 'crew_lead_delegates'].includes(field)) {
                                    updates[field] = JSON.stringify(data[field]);
                                }
                                else {
                                    updates[field] = data[field];
                                }
                            }
                        }
                        updates.updated_at = db_1.default.fn.now();
                        return [4 /*yield*/, (0, db_1.default)('crews')
                                .where('id', id)
                                .update(updates)
                                .returning('*')];
                    case 2:
                        updatedCrew = (_a.sent())[0];
                        return [2 /*return*/, updatedCrew];
                }
            });
        });
    };
    /**
     * Delete/deactivate a crew
     */
    CrewService.prototype.deleteCrew = function (id, userId, userRole) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Only admins and developers can delete crews
                        if (!['admin', 'developer'].includes(userRole)) {
                            throw new errors_1.AppError('Only admins can delete crews', 403);
                        }
                        return [4 /*yield*/, (0, db_1.default)('crews')
                                .where('id', id)
                                .update({
                                is_active: false,
                                updated_at: db_1.default.fn.now()
                            })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/, { success: true }];
                }
            });
        });
    };
    /**
     * Get crew members
     */
    CrewService.prototype.getCrewMembers = function (crewId_1) {
        return __awaiter(this, arguments, void 0, function (crewId, includeApplications) {
            var members, applications;
            if (includeApplications === void 0) { includeApplications = false; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, db_1.default)('crew_members')
                            .join('users', 'users.id', 'crew_members.user_id')
                            .where('crew_members.crew_id', crewId)
                            .where('crew_members.status', 'approved')
                            .select('crew_members.*', 'users.email', 'users.first_name', 'users.last_name', 'users.display_name', 'users.avatar_url', 'users.role as user_role', 'users.staff_type')
                            .orderBy('crew_members.role', 'asc')
                            .orderBy('crew_members.joined_at', 'asc')];
                    case 1:
                        members = _a.sent();
                        if (!includeApplications) return [3 /*break*/, 3];
                        return [4 /*yield*/, (0, db_1.default)('crew_applications')
                                .join('users', 'users.id', 'crew_applications.user_id')
                                .where('crew_applications.crew_id', crewId)
                                .where('crew_applications.status', 'pending')
                                .select('crew_applications.*', 'users.email', 'users.first_name', 'users.last_name', 'users.display_name', 'users.avatar_url')
                                .orderBy('crew_applications.created_at', 'desc')];
                    case 2:
                        applications = _a.sent();
                        return [2 /*return*/, { members: members, applications: applications }];
                    case 3: return [2 /*return*/, members];
                }
            });
        });
    };
    /**
     * Apply to join a crew
     */
    CrewService.prototype.applyToJoinCrew = function (crewId, userId, message, answers) {
        return __awaiter(this, void 0, void 0, function () {
            var crew, existingMember, existingApplication, member, application;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, db_1.default)('crews')
                            .where('id', crewId)
                            .where('is_active', true)
                            .first()];
                    case 1:
                        crew = _a.sent();
                        if (!crew) {
                            throw new errors_1.AppError('Crew not found or inactive', 404);
                        }
                        return [4 /*yield*/, (0, db_1.default)('crew_members')
                                .where('crew_id', crewId)
                                .where('user_id', userId)
                                .first()];
                    case 2:
                        existingMember = _a.sent();
                        if (existingMember) {
                            if (existingMember.status === 'approved') {
                                throw new errors_1.AppError('You are already a member of this crew', 400);
                            }
                            throw new errors_1.AppError('You have already applied to this crew', 400);
                        }
                        return [4 /*yield*/, (0, db_1.default)('crew_applications')
                                .where('crew_id', crewId)
                                .where('user_id', userId)
                                .where('status', 'pending')
                                .first()];
                    case 3:
                        existingApplication = _a.sent();
                        if (existingApplication) {
                            throw new errors_1.AppError('You already have a pending application for this crew', 400);
                        }
                        if (!!crew.requires_approval) return [3 /*break*/, 6];
                        return [4 /*yield*/, (0, db_1.default)('crew_members')
                                .insert({
                                crew_id: crewId,
                                user_id: userId,
                                role: 'member',
                                status: 'approved',
                                joined_at: db_1.default.fn.now()
                            })
                                .returning('*')];
                    case 4:
                        member = (_a.sent())[0];
                        // Update member count
                        return [4 /*yield*/, (0, db_1.default)('crews')
                                .where('id', crewId)
                                .increment('member_count', 1)];
                    case 5:
                        // Update member count
                        _a.sent();
                        return [2 /*return*/, { type: 'direct_join', data: member }];
                    case 6: return [4 /*yield*/, (0, db_1.default)('crew_applications')
                            .insert({
                            crew_id: crewId,
                            user_id: userId,
                            message: message,
                            answers: answers ? JSON.stringify(answers) : null,
                            status: 'pending'
                        })
                            .returning('*')];
                    case 7:
                        application = (_a.sent())[0];
                        return [2 /*return*/, { type: 'application', data: application }];
                }
            });
        });
    };
    /**
     * Approve or reject a crew application
     */
    CrewService.prototype.handleApplication = function (applicationId, action, reviewerId, notes) {
        return __awaiter(this, void 0, void 0, function () {
            var application, trx, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, db_1.default)('crew_applications')
                            .where('id', applicationId)
                            .first()];
                    case 1:
                        application = _a.sent();
                        if (!application) {
                            throw new errors_1.AppError('Application not found', 404);
                        }
                        if (application.status !== 'pending') {
                            throw new errors_1.AppError('Application has already been processed', 400);
                        }
                        return [4 /*yield*/, db_1.default.transaction()];
                    case 2:
                        trx = _a.sent();
                        _a.label = 3;
                    case 3:
                        _a.trys.push([3, 9, , 11]);
                        // Update application status
                        return [4 /*yield*/, trx('crew_applications')
                                .where('id', applicationId)
                                .update({
                                status: action === 'approve' ? 'approved' : 'rejected',
                                reviewed_by: reviewerId,
                                reviewed_at: db_1.default.fn.now(),
                                review_notes: notes
                            })];
                    case 4:
                        // Update application status
                        _a.sent();
                        if (!(action === 'approve')) return [3 /*break*/, 7];
                        // Add as crew member
                        return [4 /*yield*/, trx('crew_members').insert({
                                crew_id: application.crew_id,
                                user_id: application.user_id,
                                role: 'member',
                                status: 'approved',
                                joined_at: db_1.default.fn.now()
                            })];
                    case 5:
                        // Add as crew member
                        _a.sent();
                        // Update member count
                        return [4 /*yield*/, trx('crews')
                                .where('id', application.crew_id)
                                .increment('member_count', 1)];
                    case 6:
                        // Update member count
                        _a.sent();
                        _a.label = 7;
                    case 7: return [4 /*yield*/, trx.commit()];
                    case 8:
                        _a.sent();
                        return [2 /*return*/, { success: true }];
                    case 9:
                        error_2 = _a.sent();
                        return [4 /*yield*/, trx.rollback()];
                    case 10:
                        _a.sent();
                        throw error_2;
                    case 11: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Update crew member role or permissions
     */
    CrewService.prototype.updateMemberRole = function (crewId, memberId, updates, updaterId, updaterRole) {
        return __awaiter(this, void 0, void 0, function () {
            var canManage, allowedUpdates, allowedFields, _i, allowedFields_2, field;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.canManageMembers(crewId, updaterId, updaterRole)];
                    case 1:
                        canManage = _a.sent();
                        if (!canManage) {
                            throw new errors_1.AppError('Insufficient permissions to manage crew members', 403);
                        }
                        allowedUpdates = {};
                        allowedFields = ['role', 'can_edit_crew', 'can_manage_members', 'can_send_announcements'];
                        for (_i = 0, allowedFields_2 = allowedFields; _i < allowedFields_2.length; _i++) {
                            field = allowedFields_2[_i];
                            if (updates[field] !== undefined) {
                                allowedUpdates[field] = updates[field];
                            }
                        }
                        allowedUpdates.updated_at = db_1.default.fn.now();
                        return [4 /*yield*/, (0, db_1.default)('crew_members')
                                .where('crew_id', crewId)
                                .where('user_id', memberId)
                                .update(allowedUpdates)];
                    case 2:
                        _a.sent();
                        return [2 /*return*/, { success: true }];
                }
            });
        });
    };
    /**
     * Remove a member from a crew
     */
    CrewService.prototype.removeMember = function (crewId, memberId, removerId, removerRole) {
        return __awaiter(this, void 0, void 0, function () {
            var canManage, trx, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.canManageMembers(crewId, removerId, removerRole)];
                    case 1:
                        canManage = _a.sent();
                        if (!canManage && memberId !== removerId) {
                            throw new errors_1.AppError('Insufficient permissions to remove crew members', 403);
                        }
                        return [4 /*yield*/, db_1.default.transaction()];
                    case 2:
                        trx = _a.sent();
                        _a.label = 3;
                    case 3:
                        _a.trys.push([3, 7, , 9]);
                        return [4 /*yield*/, trx('crew_members')
                                .where('crew_id', crewId)
                                .where('user_id', memberId)
                                .update({
                                status: 'removed',
                                left_at: db_1.default.fn.now(),
                                updated_at: db_1.default.fn.now()
                            })];
                    case 4:
                        _a.sent();
                        // Update member count
                        return [4 /*yield*/, trx('crews')
                                .where('id', crewId)
                                .decrement('member_count', 1)];
                    case 5:
                        // Update member count
                        _a.sent();
                        return [4 /*yield*/, trx.commit()];
                    case 6:
                        _a.sent();
                        return [2 /*return*/, { success: true }];
                    case 7:
                        error_3 = _a.sent();
                        return [4 /*yield*/, trx.rollback()];
                    case 8:
                        _a.sent();
                        throw error_3;
                    case 9: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Check if a user can edit a crew
     */
    CrewService.prototype.canEditCrew = function (crewId, userId, userRole) {
        return __awaiter(this, void 0, void 0, function () {
            var member;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Admins and developers can always edit
                        if (['admin', 'developer'].includes(userRole)) {
                            return [2 /*return*/, true];
                        }
                        return [4 /*yield*/, (0, db_1.default)('crew_members')
                                .where('crew_id', crewId)
                                .where('user_id', userId)
                                .where('status', 'approved')
                                .first()];
                    case 1:
                        member = _a.sent();
                        return [2 /*return*/, member && (member.role === 'lead' || member.can_edit_crew)];
                }
            });
        });
    };
    /**
     * Check if a user can manage crew members
     */
    CrewService.prototype.canManageMembers = function (crewId, userId, userRole) {
        return __awaiter(this, void 0, void 0, function () {
            var member;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Admins and developers can always manage
                        if (['admin', 'developer'].includes(userRole)) {
                            return [2 /*return*/, true];
                        }
                        return [4 /*yield*/, (0, db_1.default)('crew_members')
                                .where('crew_id', crewId)
                                .where('user_id', userId)
                                .where('status', 'approved')
                                .first()];
                    case 1:
                        member = _a.sent();
                        return [2 /*return*/, member && (member.role === 'lead' || member.can_manage_members)];
                }
            });
        });
    };
    return CrewService;
}());
exports.CrewService = CrewService;
exports.default = new CrewService();
