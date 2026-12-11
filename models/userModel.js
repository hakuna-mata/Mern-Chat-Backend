let mongoose = require("mongoose");
let bcrypt = require("bcrypt");
let jwt = require("jsonwebtoken");
let crypto = require("crypto")

let userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    pic: {
      type: "String",
      required: true,
      default: "",
    },
    forgotPasswordToken:{
      type:String
    },
    forgotPasswordTokenExpiry:{
      type:Date
    }
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign({ name: this.name, id: this._id }, process.env.ATS, {
    expiresIn: "3d",
  });
};

userSchema.methods.generateTemporaryToken = function(){
  let unHashedToken = crypto.randomBytes(20).toString("hex")
  let hashedToken = crypto.createHash("sha512").update(unHashedToken).digest("hex")
  let tokenExpiry = Date.now()+20*60*1000

  return{unHashedToken,hashedToken,tokenExpiry}

}

userSchema.index({ email: 1 }, { unique: true });

module.exports.User = mongoose.model("User", userSchema);
