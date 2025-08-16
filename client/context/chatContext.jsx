import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./authContext";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [message, setMessage] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unseenMsgs, setUnseenMsgs] = useState([]);

  const { socket, axios } = useContext(AuthContext);

  const getUsers = async () => {
    try {
      const { data } = await axios.get("/api/message/users");
      // console.log(data);

      if (data.success) {
        setUsers(data.users);
        // console.log(data.users);
        setUnseenMsgs(data.unseenMessages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getMsg = async (userId) => {
    try {
      const { data } = await axios.get(`/api/message/${userId}`);
      console.log("msg data = ",data);
      if (data.success) {
        setMessage(data.messages);
        console.log("data msg",data.messages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const sendMsg = async (msgData) => {
    try {
      const { data } = await axios.post(
        `/api/message/send/${selectedUser._id}`,
        msgData
      );
      if (data.success) {
        setMessage((prevMessage) => [...prevMessage, data.newMessage]);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const subscribeToMessage = async () => {
    if (!socket) return;

    socket.on("newMessage", (newMessage) => {
      if (selectedUser && newMessage.senderId == selectedUser._id) {
        newMessage.seen = true;
        setMessage((prevMessage) => [...prevMessage, newMessage]);
        axios.put(`/api/message/mark/${newMessage._id}`);
      } else {
        setUnseenMsgs((prevUnseenMessage) => ({
          ...prevUnseenMessage,
          [newMessage.senderId]: prevUnseenMessage[newMessage.senderId]
            ? prevUnseenMessage[newMessage.senderId] + 1
            : 1,
        }));
      }
    });
  };

  const unsubscribeToMessage = async () => {
    if(socket) socket.off("newMessage");
  }

  useEffect(()=>{
    subscribeToMessage();
    return () => unsubscribeToMessage();
  },[socket,selectedUser]);

  const value = {
    message,
    users,
    selectedUser,
    getUsers,
    getMsg,
    sendMsg,
    setSelectedUser,
    unseenMsgs,
    setUnseenMsgs
  };

  return (
    <>
      <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
    </>
  );
};
