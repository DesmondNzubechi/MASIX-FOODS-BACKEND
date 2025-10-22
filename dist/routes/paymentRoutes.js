"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authController_1 = require("../controllers/authController");
const paymentController_1 = require("../controllers/paymentController");
const router = express_1.default.Router();
// Verify payment status
router.get('/verify/:reference', authController_1.protectedRoute, paymentController_1.verifyPayment);
// Webhook endpoint for payment notifications (no auth required)
router.post('/webhook', express_1.default.raw({ type: 'application/json' }), paymentController_1.paystackWebhook);
exports.default = router;
