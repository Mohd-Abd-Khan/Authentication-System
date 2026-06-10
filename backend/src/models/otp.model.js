import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
  email:{
    type:String,
    required:[true,"Email is required"]
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref:"user",
    required:[true,"User is Required"]
  },
  otpHash:{
    type: String,
    required:[true,"OTP is required"]
  }
},{
    timestamps:true
  })

// TTL Index: Automatically delete OTP documents after 5 minutes (300 seconds)
otpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 300 });

const otpModel=mongoose.model("otp",otpSchema);

export default otpModel;