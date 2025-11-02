import mongoose, { models } from "mongoose";
import { userType } from "../types/types";
import validator from "validator";
import bcryptjs from "bcryptjs";
const { model, Schema } = mongoose;
import crypto from "crypto";

const userSchema = new Schema<userType>({
  fullName: {
    type: String, 
    required: [true, "Please provide your fullname"],
  },
  email: {
    type: String,
    required: [true, "Please provide your email address"],
    unique: true,
    validate: [validator.isEmail, "Kindly provide a valid email"],
  }, 
  phoneNumber: {
    type: String,
    validate: [validator.isMobilePhone, "Kindly provide a valid phone number"],
  }, 
  role: {
    type: String,
    required: true,
    enum: ["admin", "user", "super-admin"],
    default: "user",
  },
  password: {
    type: String,
    required: [true, "Kindly provide your password"],
  },
  confirmPassword: {
    type: String,
    required: [function(this: any) {
      // Only require confirmPassword for new documents (user creation) when password is set and googleId is not set
      return this.isNew && !!this.password && !this.googleId;
    }, "Kindly confirm your password"],
    validate: {
      validator: function (confirmP: string) {
        // Only validate if confirmPassword is provided and password exists
        if (!confirmP || !this.password) return true;
        return confirmP === this.password;
      },
      message: "Password and confirm password must be the same.",
    },
  },
  profileImage: {
    type: String,
    default: null,
  },
  emailVerified: {
    type: Boolean,
    default: false,
  }, 
  active: {
    type: Boolean,
    default: true,
    select: false,
  },
  emailVerificationCode: Number,
  emailVerificationCodeExpires: Date,
  passwordResetToken: String,
  passwordResetTokenExpires: Date,
  googleId: String,
  isEmailVerified: { 
    type: Boolean,
    default: false,
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  deliveryAddresses: [{
    street: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    zipCode: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    deliveryInstructions: {
      type: String,
    },
  }],
}, { 
  timestamps: true,
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcryptjs.hash(this.password, 12);

  this.confirmPassword = undefined;

  next();
});

userSchema.methods.correctPassword = async (
  userPassword: string,
  originalPassword: string
) => {
  return await bcryptjs.compare(userPassword, originalPassword);
};

//CHANGE PASSWORD AFTER
userSchema.methods.changePasswordAfter = function (
  JWTTimestamp: string | number
): boolean {
  if (this.passwordChangeAt) {
    const jwtTimestamp =
      typeof JWTTimestamp === "string"
        ? parseInt(JWTTimestamp, 10)
        : JWTTimestamp;

    const changeTimestamp = this.passwordChangeAt.getTime() / 1000;

    return jwtTimestamp < changeTimestamp;
  }

  return false;
};

userSchema.methods.createResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.passwordResetTokenExpires = Date.now() + 30 * 60 * 1000;

  return resetToken;
};

const User = models.users || model("users", userSchema);

export default User;
