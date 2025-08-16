import express from "express";
import { protectRoute } from "../middleware/auth.js";
import { getMessage, getMsgAsSeen, getUsersForSidebar, sendMsg } from "../controller/msgController.js";
// import { get } from "mongoose";

const msgRouter = express.Router();

msgRouter.get("/users",protectRoute,getUsersForSidebar);
msgRouter.get("/:id", protectRoute,getMessage);
msgRouter.put("/mark/:id",protectRoute,getMsgAsSeen);
msgRouter.post("/send/:id",protectRoute,sendMsg);

export default msgRouter;