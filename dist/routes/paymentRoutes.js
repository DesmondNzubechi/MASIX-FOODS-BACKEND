"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
//import { verifyOrderPayment } from '../controllers/orderController';
const paymentController_1 = require("../controllers/paymentController");
const router = express_1.default.Router();
// Verify payment
//router.get('/verify/:reference', protect, verifyOrderPayment);
// Webhook endpoint for payment notifications
router.post('/webhook', express_1.default.raw({ type: 'application/json' }), paymentController_1.paystackWebhook);
exports.default = router;
