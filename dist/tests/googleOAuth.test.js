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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const App_1 = __importDefault(require("../App"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)({ path: './config.env' });
describe('Google OAuth Routes', () => {
    beforeAll(() => __awaiter(void 0, void 0, void 0, function* () {
        // Connect to test database
        const testDbUrl = process.env.DATABASE_URL || 'mongodb://localhost:27017/test';
        yield mongoose_1.default.connect(testDbUrl);
    }));
    afterAll(() => __awaiter(void 0, void 0, void 0, function* () {
        yield mongoose_1.default.connection.close();
    }));
    describe('GET /api/v1/auth/google', () => {
        it('should redirect to Google OAuth', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield (0, supertest_1.default)(App_1.default)
                .get('/api/v1/auth/google')
                .expect(302); // Should redirect to Google
            expect(response.header.location).toContain('accounts.google.com');
        }));
    });
    describe('GET /api/v1/auth/google/failure', () => {
        it('should return authentication failure error', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield (0, supertest_1.default)(App_1.default)
                .get('/api/v1/auth/google/failure')
                .expect(401);
            expect(response.body.status).toBe('error');
            expect(response.body.message).toBe('Google authentication failed');
        }));
    });
});
