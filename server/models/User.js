const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false, // query me password by default nahi aayega
    },
    
    role: {
      type: String,
      enum: ["user", "organizer", "admin"],
      default: "user",
    },
    isVerified : {
        type: Boolean,
        default: false

    }
  
  },
  { timestamps: true } // createdAt aur updatedAt apne aap
);

module.exports = mongoose.model("User", userSchema);