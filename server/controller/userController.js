import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../model/user.js';
import { generateToken } from '../lib/utils.js';
import cloudinary from '../lib/cloudinary.js';

export const signIn = async (req, res) => {
    const { Name, Email, Password, Bio } = req.body;

    try {
        // 1. Validate input
        if (!Name || !Email || !Password) {
            return res.status(400).json({ success: false, message: "Incomplete Details" });
        }

        // 2. Check if user exists
        const existingUser = await User.findOne({ Email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "User Already Exists" });
        }

        // 3. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(Password, salt);

        // 4. Create new user
        const newUser = await User.create({
            Name,
            Email,
            Password: hashedPassword,
            Bio
        });

        // 5. Create JWT token
        const token = generateToken(newUser._id);

        // 6. Respond with user and token
        return res.json({success:true,userData:newUser});
       
    } catch (err) {
        console.error("sign in ",err);
        res.status(500).json({ success: false, message: err.message});
    }
};

// import jwt from "jsonwebtoken";
// import User from "../model/user.js";
// import bcrypt from "bcryptjs";

export const login = async (req, res) => {
  try {
    const { Email, Password } = req.body;

    const user = await User.findOne({ Email });
    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(Password, user.Password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    // ✅ Create JWT token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_TOKEN, { expiresIn: "7d" });

    res.json({
      success: true,
      message: "Login successful",
      userData: user,  // or selected fields
      token            // ✅ send token directly
    });

  } catch (error) {
    console.log("Login error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


//Controller to check if user is already authenticated or Not 

export const checAuth = async (req,res) => {
   return res.json({succes:true, user : req.user});
}

export const updateProfile = async (req, res) => {
    try {
        const { ProfilePic, Bio, Name } = req.body;
        const userId = req.user._id;
        let updateUser;

        if (!ProfilePic) {
            updateUser = await User.findByIdAndUpdate(userId, { Bio, Name }, { new: true });
        } else {
            const upload = await cloudinary.uploader.upload(ProfilePic);
            updateUser = await User.findByIdAndUpdate(userId, { ProfilePic: upload.secure_url, Bio, Name }, { new: true });
        }
        // console.log("updated user",updateUser);
        res.json({ success: true, user: updateUser });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};