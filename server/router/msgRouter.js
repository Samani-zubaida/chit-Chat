import express from "express";
import { protectRoute } from "../middleware/auth.js";
import { deleteMsg, getMessage, getMsgAsSeen, getUsersForSidebar, sendMsg } from "../controller/msgController.js";
// import { get } from "mongoose";

const msgRouter = express.Router();

msgRouter.get("/users",protectRoute,getUsersForSidebar);
msgRouter.get("/:id", protectRoute,getMessage);
msgRouter.put("/mark/:id",protectRoute,getMsgAsSeen);
msgRouter.post("/send/:id",protectRoute,sendMsg);
msgRouter.delete("/delete/:id", protectRoute, deleteMsg);

export default msgRouter;