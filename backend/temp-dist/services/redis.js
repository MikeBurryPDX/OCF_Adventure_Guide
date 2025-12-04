"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisClient = void 0;
var ioredis_1 = __importDefault(require("ioredis"));
var redisClient = new ioredis_1.default({
    host: process.env.REDIS_HOST || 'redis',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    retryStrategy: function (times) {
        var delay = Math.min(times * 50, 2000);
        return delay;
    },
    maxRetriesPerRequest: 3
});
exports.redisClient = redisClient;
redisClient.on('connect', function () {
    console.log('✅ Redis connected successfully');
});
redisClient.on('error', function (err) {
    console.error('❌ Redis connection error:', err.message);
});
