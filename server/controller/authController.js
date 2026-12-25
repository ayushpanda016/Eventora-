const User = require("../models/User.js")
const bcrypt = require("bcryptjs");
const OTP = require("../models/OTP.js");
const { sendOTPEmail } = require("../utils/email.js");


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

    
