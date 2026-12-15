const mongoose = require("mongoose");
const brcypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/.+\@.+\..+/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: true,
      minLength: 6,
    },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
  },
  { timestamps: true },
);

//Password Hash Middleware
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await brcypt.genSalt(10);
  this.password = await brcypt.hash(this.password, salt);
});

//Match User entered password to Hashed password

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await brcypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
