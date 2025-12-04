"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var knex_1 = __importDefault(require("knex"));
var knexConfig = require('../../knexfile');
var environment = process.env.NODE_ENV || 'development';
var config = knexConfig[environment];
var db = (0, knex_1.default)(config);
// Test database connection
db.raw('SELECT 1')
    .then(function () {
    console.log('✅ Database connected successfully');
})
    .catch(function (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
});
exports.default = db;
