import Message from "../model/message.js";
import User from "../model/user.js";
import cloudinary from "../lib/cloudinary.js";
import { userSocketMap, io } from "../server.js"; // make sure io is exported

// ---------------- Get Users For Sidebar ----------------
export const getUsersForSidebar = async (req, res) => {
  try {
    const userId = req.user._id;

    const filteredUsers = await User.find({ _id: { $ne: userId } }).select(
      "-Password"
    );

    const unseenMessages = {};

    const promises = filteredUsers.map(async (user) => {
      const message = await Message.find({
        senderId: user._id,
        reciverId: userId,
        seen: false,
      });
      if (message.length > 0) {
        unseenMessages[user._id] = message.length;
      }
    });

    await Promise.all(promises);

    res.json({ success: true, users: filteredUsers, unseenMessages });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// ---------------- Get Messages With Selected User ----------------
export const getMessage = async (req, res) => {
  try {
    const { id: selectedUserId } = req.params;
    const myId = req.user._id;

    // ✅ FIX: use senderId instead of userId
    const messages = await Message.find({
      $or: [
        { senderId: selectedUserId, reciverId: myId },
        { senderId: myId, reciverId: selectedUserId },
      ],
    }).sort({ createdAt: 1 });

    // mark unseen messages as seen
    const result = await Message.updateMany(
      { senderId: selectedUserId, reciverId: myId, seen: false },
      { $set: { seen: true } }
    );

    console.log("Modified count:", result.modifiedCount);

    res.json({ success: true, messages });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// ---------------- Mark Single Msg As Seen ----------------
export const getMsgAsSeen = async (req, res) => {
  try {
    const { id } = req.params;
    await Message.findByIdAndUpdate(id, { seen: true });
    res.json({ success: true });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// ---------------- Send Message ----------------
export const sendMsg = async (req, res) => {
  try {
    const { text, image } = req.body;
    const reciverId = req.params.id;
    const senderId = req.user._id;

    let imageUrl;
    if (image) {
      const uploadRes = await cloudinary.uploader.upload(image);
      imageUrl = uploadRes.secure_url;
    }

    // ✅ FIX: add await
    const newMsg = await Message.create({
      senderId,
      reciverId,
      text,
      image: imageUrl,
    });

    // emit socket event
    const receiverSocketId = userSocketMap[reciverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMsg); // ✅ FIX: use "newMessage"
    }

    res.json({ success: true, newMessage: newMsg });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const deleteMsg = async (req, res) => {
  try {
    const { id } = req.params;
    await Message.findByIdAndDelete(id);
    res.json({ success: true, message: "Message deleted successfully" });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

