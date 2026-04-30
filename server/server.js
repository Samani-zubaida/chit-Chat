import express from "express";
// import mongoose from "mongoose";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { ConnectDB } from "./lib/db.js";
import userRouter from "./router/userRouter.js";
import msgRouter from "./router/msgRouter.js";
import {Server} from "socket.io"
// import { log } from "console";

const app = express();
const server = http.createServer(app);

export const io = new Server(server,{
     cors:{ origin: "*"},
})

export const userSocketMap = {};

io.on("connection",(socket)=> {
    const userId= socket.handshake.query.userId;
    console.log(userId);

    if(userId) userSocketMap[userId] = socket.id;

    io.emit("getOnlineUser" , Object.keys(userSocketMap));

    socket.on("disconnect",()=> {
        console.log("User Disconnected");
        delete userSocketMap[userId];
        io.emit("getOnlineUser",Object.keys(userSocketMap));
    })
})
app.use(express.json({limit:"4mb"}));
app.use(cors());

app.get("/", (req, res) => {
  res.send("Backend server is running 🚀");
});

app.use("/api/status",(req,res)=> res.send("Server is live"));
app.use("/api/auth",userRouter);
app.use("/api/message",msgRouter)


await ConnectDB();

const PORT = process.env.PORT || 5000;
server.listen(PORT, ()=> console.log("Server is Running On Port",PORT));


export default server; //export server for vercel
