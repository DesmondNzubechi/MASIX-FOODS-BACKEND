"use strict";
// import app from "./App";
// import mongoose from "mongoose";
// import { config } from "dotenv";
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
// config({ path: "./config.env" });
// const { PORT, DATABASE_URL } = process.env;
// if (!PORT || !DATABASE_URL) {
//   throw new Error("Make sure that the database url and the port is defined");
// }
// const DB = DATABASE_URL;
// mongoose
//   .connect(DB)
//   .then(() => {
//     console.log("connection successful");
//   })
//   .catch((error) => {
//     console.log("An error occured during connection", error);
//   });
// app.listen(PORT, () => {
//   console.log(`This app is running on port ${PORT}`);
// });
const App_1 = __importDefault(require("./App"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)({ path: "./config.env" });
const { DATABASE_URL, PORT = "5000", NODE_ENV, VERCEL } = process.env;
if (!DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is required");
}
mongoose_1.default.set("strictQuery", false);
const globalWithCache = globalThis;
if (!globalWithCache.__mongooseConnection) {
    globalWithCache.__mongooseConnection = { conn: null, promise: null };
}
const cachedConnection = globalWithCache.__mongooseConnection;
const connectToDatabase = () => __awaiter(void 0, void 0, void 0, function* () {
    if (cachedConnection.conn) {
        return cachedConnection.conn;
    }
    if (!cachedConnection.promise) {
        cachedConnection.promise = mongoose_1.default.connect(DATABASE_URL).then((mongooseInstance) => {
            console.log("MongoDB connection established");
            return mongooseInstance;
        });
    }
    cachedConnection.conn = yield cachedConnection.promise;
    return cachedConnection.conn;
});
const serverlessHandler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield connectToDatabase();
        return (0, App_1.default)(req, res);
    }
    catch (error) {
        console.error("Failed to handle request", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
});
if (!VERCEL && NODE_ENV !== "production") {
    connectToDatabase()
        .then(() => {
        App_1.default.listen(parseInt(PORT, 10), () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
        .catch((error) => {
        console.error("Failed to start local server", error);
    });
}
exports.default = serverlessHandler;
