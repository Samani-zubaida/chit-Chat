import express from "express"
import { checAuth, login, signIn, updateProfile } from "../controller/userController.js";
import { protectRoute } from "../middleware/auth.js";


const userRouter = express.Router();

userRouter.post("/signup", signIn);
userRouter.post("/login",login);
userRouter.put("/update-profile",protectRoute,updateProfile);
userRouter.get("/check",checAuth);

export default userRouter;