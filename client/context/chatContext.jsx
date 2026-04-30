import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import toast from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {

  const [message, setMessage] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unseenMsgs, setUnseenMsgs] = useState({});

  const { socket, axios } = useContext(AuthContext);

  // ---------------- GET USERS ----------------

  const getUsers = async () => {

    try {

      const { data } = await axios.get("/api/message/users");

      if (data.success) {

        setUsers(data.users);
        setUnseenMsgs(data.unseenMessages);

      }

    } catch (error) {

      toast.error(error.message);

    }
  };

  // ---------------- GET MESSAGES ----------------

  const getMsg = async (userId) => {

    try {

      const { data } = await axios.get(
        `/api/message/${userId}`
      );

      if (data.success) {

        setMessage(data.messages);

      }

    } catch (error) {

      toast.error(error.message);

    }
  };

  // ---------------- SEND MESSAGE ----------------

  const sendMsg = async (msgData) => {

    try {

      const { data } = await axios.post(
        `/api/message/send/${selectedUser._id}`,
        msgData
      );

      if (data.success) {

        setMessage((prev) => [
          ...prev,
          data.newMessage
        ]);

      } else {

        toast.error(data.message);

      }

    } catch (error) {

      toast.error(error.message);

    }
  };

  // ---------------- DELETE MESSAGE ----------------

  const deleteMsg = async (messageId) => {

    try {

      const { data } = await axios.delete(
        `/api/message/delete/${messageId}`
      );

      if (data.success) {

        setMessage((prev) =>
          prev.filter((msg) => msg._id !== messageId)
        );

        toast.success("Message deleted");

      }

    } catch (error) {

      toast.error(error.message);

    }
  };

  // ---------------- SOCKET SUBSCRIBE ----------------

  useEffect(() => {

    if (!socket) return;

    const handleNewMessage = async (newMessage) => {

      // if current selected chat user sent message
      if (
        selectedUser &&
        newMessage.senderId === selectedUser._id
      ) {

        newMessage.seen = true;

        setMessage((prev) => [
          ...prev,
          newMessage
        ]);

        await axios.put(
          `/api/message/mark/${newMessage._id}`
        );

      } else {

        // unseen message count
        setUnseenMsgs((prev) => ({
          ...prev,
          [newMessage.senderId]:
            prev[newMessage.senderId]
              ? prev[newMessage.senderId] + 1
              : 1,
        }));

      }
    };

    socket.on("newMessage", handleNewMessage);

    // ✅ cleanup
    return () => {
      socket.off("newMessage", handleNewMessage);
    };

  }, [socket, selectedUser]);

  // ---------------- AUTO LOAD MSG ----------------

  useEffect(() => {

    if (selectedUser) {
      getMsg(selectedUser._id);
    }

  }, [selectedUser]);

  // ---------------- VALUE ----------------

  const value = {
    message,
    setMessage,
    users,
    selectedUser,
    setSelectedUser,
    unseenMsgs,
    setUnseenMsgs,
    getUsers,
    getMsg,
    sendMsg,
    deleteMsg,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};