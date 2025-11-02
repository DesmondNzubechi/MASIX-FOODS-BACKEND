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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDeliveryAddress = exports.updateDeliveryAddress = exports.addDeliveryAddress = exports.getDeliveryAddresses = exports.updateUserProfileImage = exports.deleteAUser = exports.updateUser = exports.createAUser = exports.getAUser = exports.getAllUser = void 0;
const userModel_1 = __importDefault(require("../models/userModel"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appError_1 = require("../errors/appError");
const dotenv_1 = require("dotenv");
const verifyTokenAndGetUser_1 = require("../utils/verifyTokenAndGetUser");
const sendEmail_1 = require("../utils/sendEmail");
const appResponse_1 = require("../utils/appResponse");
const emailVerificationCode_1 = require("../utils/emailVerificationCode");
const multiImageUpload_1 = require("../utils/multiImageUpload");
(0, dotenv_1.config)({ path: "./config.env" });
const { JWT_EXPIRES_IN, JWT_SECRET, JWT_COOKIE_EXPIRES, ORIGIN_URL } = process.env;
if (!JWT_EXPIRES_IN || !JWT_SECRET || !JWT_COOKIE_EXPIRES || !ORIGIN_URL) {
    throw new appError_1.AppError("Kindly make sure that these env variable are defined", 400);
}
//FOR FETCHING ALL THE USER
exports.getAllUser = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const users = yield userModel_1.default.find();
    if (!users) {
        return next(new appError_1.AppError("Something went wrong. Please try again", 400));
    }
    return (0, appResponse_1.AppResponse)(res, 200, "success", "fetching users succesful", users);
}));
//FOR FETCHING A USER USING ITS ID
exports.getAUser = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const theUser = yield userModel_1.default.findById(id);
    if (!theUser) {
        return next(new appError_1.AppError("Something went wrong. Please try again", 400));
    }
    return (0, appResponse_1.AppResponse)(res, 200, "success", "fetching user succesful", theUser);
}));
//FOR CREATING A USER, THIS WILL ONLY BE ACCESIBLE TO ADMIN
exports.createAUser = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { fullName, email, password, confirmPassword, role } = req.body;
    //find user by email
    const userExistWithEmail = yield userModel_1.default.findOne({ email });
    //if user already exist with the provided email, return an error message
    if (userExistWithEmail) {
        return next(new appError_1.AppError("user already exist with email", 400));
    }
    if (!fullName || !email || !password || !confirmPassword) {
        return next(new appError_1.AppError("Kindly fill in the required field", 400));
    }
    const user = yield userModel_1.default.create({
        fullName,
        email,
        password,
        confirmPassword,
        role,
    });
    const verificationCode = yield (0, emailVerificationCode_1.generatEmailVerificationCode)();
    const verificationMessage = "Thank you for signing up for MASIX FOODS LTD.! Please verify your email using the verification code below. Note: This code will expire in 30 minutes.";
    user.emailVerificationCode = verificationCode;
    user.emailVerificationCodeExpires = Date.now() + 30 * 60 * 1000;
    yield user.save();
    (0, sendEmail_1.sendEmail)({
        name: user.fullName,
        email: user.email,
        subject: "VERIFY YOUR EMAIL",
        message: verificationMessage,
        vCode: verificationCode,
        link: ORIGIN_URL,
        linkName: "Visit our website",
    });
    return (0, appResponse_1.AppResponse)(res, 201, "success", "user registration successful. Kindly verify your account using the code that was sent to the email you provided.", null);
}));
//FOR UPDATING USER INFO
exports.updateUser = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const userUpdateInfo = req.body;
    const user = yield userModel_1.default.findByIdAndUpdate(id);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    if (Object.keys(userUpdateInfo).length === 0) {
        return next(new appError_1.AppError("No data provided for update", 400));
    }
    if (userUpdateInfo.password || userUpdateInfo.confirmPassword) {
        return next(new appError_1.AppError("This is not the route for updating password", 401));
    }
    // Remove confirmPassword from update data to avoid validation errors
    delete userUpdateInfo.confirmPassword;
    const updatedUser = yield userModel_1.default.findByIdAndUpdate(user._id, userUpdateInfo, {
        new: true,
        runValidators: true,
    });
    if (!updatedUser) {
        return next(new appError_1.AppError("User does not exist", 404));
    }
    return (0, appResponse_1.AppResponse)(res, 200, "success", "User successfully updated", updatedUser);
}));
exports.deleteAUser = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    yield userModel_1.default.findByIdAndUpdate(req.params.id, { active: false });
    return (0, appResponse_1.AppResponse)(res, 204, "success", "deleted successfully", null);
}));
//FOR UPDATING USER PROFILE IMAGE
exports.updateUserProfileImage = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    const { id } = req.params;
    const userUpdateInfo = req.body;
    const user = yield userModel_1.default.findById(id);
    if (!user) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "User not found", null);
    }
    let newProfileImageUrl = user.profileImage;
    if (files && files.length > 0) {
        if (files.length > 1) {
            return (0, appResponse_1.AppResponse)(res, 400, "error", "Only one profile image allowed", null);
        }
        try {
            // Upload new profile image to Cloudinary
            const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "profiles");
            newProfileImageUrl = uploadedUrls[0];
            // Delete old profile image if it exists
            if (user.profileImage) {
                try {
                    yield (0, multiImageUpload_1.deleteImagesFromCloudinary)([user.profileImage]);
                }
                catch (deleteError) {
                    console.error("Failed to delete old profile image:", deleteError);
                }
            }
        }
        catch (error) {
            return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to upload new profile image", null);
        }
    }
    try {
        // Remove confirmPassword from update data to avoid validation errors
        const { confirmPassword, password } = userUpdateInfo, safeUpdateInfo = __rest(userUpdateInfo, ["confirmPassword", "password"]);
        // Update user with new info and (if applicable) new profile image
        const updatedUser = yield userModel_1.default.findByIdAndUpdate(user.id, Object.assign(Object.assign({}, safeUpdateInfo), { profileImage: newProfileImageUrl }), { new: true, runValidators: true });
        return (0, appResponse_1.AppResponse)(res, 200, "success", "User info updated successfully", updatedUser);
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to update user profile", null);
    }
}));
// Get user's delivery addresses
exports.getDeliveryAddresses = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("User not found. Please try again", 404));
    }
    const addresses = user.deliveryAddresses || [];
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Delivery addresses fetched successfully", { addresses, count: addresses.length });
}));
// Add a new delivery address
exports.addDeliveryAddress = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("User not found. Please try again", 404));
    }
    const { street, city, state, country, zipCode, phoneNumber, deliveryInstructions, isDefault } = req.body;
    // Create new address object
    const newAddress = {
        street,
        city,
        state,
        country,
        zipCode,
        phoneNumber,
        deliveryInstructions: deliveryInstructions || '',
        isDefault: isDefault || false,
    };
    // If this is set as default, unset all other defaults
    if (isDefault) {
        if (user.deliveryAddresses && user.deliveryAddresses.length > 0) {
            user.deliveryAddresses.forEach((addr) => {
                addr.isDefault = false;
            });
        }
    }
    else {
        // If no address exists and this is not explicitly set as default, make it default
        if (!user.deliveryAddresses || user.deliveryAddresses.length === 0) {
            newAddress.isDefault = true;
        }
    }
    // Add address to user's delivery addresses array
    if (!user.deliveryAddresses) {
        user.deliveryAddresses = [];
    }
    user.deliveryAddresses.push(newAddress);
    yield user.save();
    return (0, appResponse_1.AppResponse)(res, 201, "success", "Delivery address added successfully", { address: newAddress });
}));
// Update a delivery address
exports.updateDeliveryAddress = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("User not found. Please try again", 404));
    }
    const { addressId } = req.params;
    const { street, city, state, country, zipCode, phoneNumber, deliveryInstructions, isDefault } = req.body;
    // Find the address index
    const addressIndex = (_a = user.deliveryAddresses) === null || _a === void 0 ? void 0 : _a.findIndex((addr) => { var _a; return ((_a = addr._id) === null || _a === void 0 ? void 0 : _a.toString()) === addressId; });
    if (addressIndex === undefined || addressIndex === -1) {
        return next(new appError_1.AppError("Delivery address not found", 404));
    }
    // Update address fields
    const address = user.deliveryAddresses[addressIndex];
    if (street !== undefined)
        address.street = street;
    if (city !== undefined)
        address.city = city;
    if (state !== undefined)
        address.state = state;
    if (country !== undefined)
        address.country = country;
    if (zipCode !== undefined)
        address.zipCode = zipCode;
    if (phoneNumber !== undefined)
        address.phoneNumber = phoneNumber;
    if (deliveryInstructions !== undefined)
        address.deliveryInstructions = deliveryInstructions;
    // Handle default address logic
    if (isDefault !== undefined && isDefault === true) {
        // Unset all other defaults
        if (user.deliveryAddresses) {
            user.deliveryAddresses.forEach((addr, index) => {
                if (index !== addressIndex) {
                    addr.isDefault = false;
                }
            });
        }
        address.isDefault = true;
    }
    else if (isDefault !== undefined && isDefault === false) {
        address.isDefault = false;
    }
    yield user.save();
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Delivery address updated successfully", { address });
}));
// Delete a delivery address
exports.deleteDeliveryAddress = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("User not found. Please try again", 404));
    }
    const { addressId } = req.params;
    // Find the address index
    const addressIndex = (_b = user.deliveryAddresses) === null || _b === void 0 ? void 0 : _b.findIndex((addr) => { var _a; return ((_a = addr._id) === null || _a === void 0 ? void 0 : _a.toString()) === addressId; });
    if (addressIndex === undefined || addressIndex === -1) {
        return next(new appError_1.AppError("Delivery address not found", 404));
    }
    // Check if it's the default address
    const isDefault = user.deliveryAddresses[addressIndex].isDefault;
    // Remove the address
    user.deliveryAddresses.splice(addressIndex, 1);
    // If deleted address was default and there are other addresses, set the first one as default
    if (isDefault && user.deliveryAddresses.length > 0) {
        user.deliveryAddresses[0].isDefault = true;
    }
    yield user.save();
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Delivery address deleted successfully", null);
}));
