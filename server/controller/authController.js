const User = require("../models/User.js")
const bcrypt = require("bcryptjs");
const OTP = require("../models/OTP.js");
const jwt = require("jsonwebtoken")
const { sendOTPEmail } = require("../utils/email.js");

const generateToken = (id, role) =>{
    return jwt.sign({id,role}, process.env.JWT_SECRET, {expiresIn: '7d'});
}


//Register User
exports.registerUser = async (req, res) => {
  

    try{

  const {name, email,password} = req.body;

    let userExists = await User.findOne({email});
    if(userExists) {
        return res.status(400).json({error: "User already exist"});
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);




        const user = await User.create({name, email, password: hashedPassword, role:"user", isVerified: false});
       
        

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        console.log(`OTP for ${email}: ${otp}`);

           await OTP.create({ email, otp, action: "account_verification" });
        await sendOTPEmail(email, otp, "account_verification");

        res.status(201).json({ message: "User registered successfully. OTP sent to email.",
            email: user.email
         });


        
    } catch (error){
        res.status(400).json({error: error.message});
    }
    };


    // Login User

    exports.loginUser = async (req,res)=>{
        
        const {email, password} = req.body;

        let user = await User.findOne({email}).select("+password");
        if(!user) {
            return res.status(400).json({error: "invalid Credentials please sing Up first"});
        };
    
    
        const isMatch = await bcrypt.compare(password, user.password); //compare org pass and user pass
        if(!isMatch) {
            return res.status(400).json({error: "Invalid credentials"})
        }

        if(!user.isVerified && user.role === "user") {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            await OTP.deleteMany({email, action: "account_verification"}); // Remove Old OTPs

            await OTP.create({email, otp, action: "account_verification"});
            await sendOTPEmail(email, otp, "account_verification");
            return res.status(400).json({
               error: "Account not verified. A new OTP has been sent to your email" 
            });
        }

   res.json({
    message: "Login Successful",
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id, user.role )
   })
};

//verify OTP
exports.verifyOtp = async (req,res) => {
    const {email,otp} = req.body;
    const otpRecord = await OTP.findOne({email,otp,action: "account_verification"});

   if(!otpRecord){
    return res.status(400).json({error: "Invalid or Expired OTP"})
   }  

   const user = await User.findOneAndUpdate({email}, {isVerified: true}, {new: true});
   await OTP.deleteMany({email, action: "account_verification"});
   res.json({
    message: "Account verified sucessfully, You can now Log IN",
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id, user.role )

});

};



    
