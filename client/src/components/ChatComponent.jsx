import { useContext, useEffect, useRef, useState } from "react";
import assets from "../assets/assets";
import { formatMessageTime } from "../lib/util";
import { ChatContext } from "../../context/chatContext";
import { AuthContext } from "../../context/authContext";
import toast from "react-hot-toast";

const ChatContainer = () => {

  const {
    message,
    selectedUser,
    setSelectedUser,
    sendMsg,
    getMsg,
    deleteMsg
  } = useContext(ChatContext);

  const {
    authUser,
    onlineUser
  } = useContext(AuthContext);

  const scrollEnd = useRef(null);

  const [input, setInput] = useState("");

  // ---------------- FETCH MESSAGES ----------------

  useEffect(() => {

    if (selectedUser?._id) {
      getMsg(selectedUser._id);
    }

  }, [selectedUser]);

  // ---------------- AUTO SCROLL ----------------

  useEffect(() => {

    scrollEnd.current?.scrollIntoView({
      behavior: "smooth"
    });

  }, [message]);

  // ---------------- SEND TEXT ----------------

  const handleSendMsg = async () => {

    const text = input.trim();

    if (!text || !selectedUser?._id) return;

    try {

      await sendMsg({ text });

      setInput("");

    } catch (error) {

      toast.error("Failed to send message");

      console.log(error);

    }
  };

  // ---------------- SEND IMAGE ----------------

  const handleSendImg = async (e) => {

    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

      toast.error("Please select an image");

      return;
    }

    const reader = new FileReader();

    reader.onloadend = async () => {

      try {

        await sendMsg({
          image: reader.result
        });

      } catch (error) {

        toast.error("Failed to send image");

        console.log(error);

      }
    };

    reader.readAsDataURL(file);
  };

  // ---------------- EMPTY SCREEN ----------------

  if (!selectedUser) {

    return (

      <div className="hidden md:flex flex-col items-center justify-center gap-4 bg-white/5 backdrop-blur-xl h-full text-center">

        <div className="bg-violet-500/20 p-5 rounded-full shadow-lg">

          <img
            src={assets.logo_icon}
            alt="logo"
            className="w-16"
          />

        </div>

        <div>

          <h1 className="text-3xl font-bold text-white">
            Welcome to ChitChat
          </h1>

          <p className="text-gray-400 mt-2 text-sm">
            Connect and chat anytime, anywhere ✨
          </p>

        </div>

      </div>
    );
  }

  // ---------------- MAIN UI ----------------

  return (

    <div className="h-full flex flex-col overflow-hidden bg-gradient-to-b from-[#141414]/95 to-[#1f1f1f]/95 backdrop-blur-xl">
      {/* ---------------- HEADER ---------------- */}

      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10 shadow-md bg-white/5 backdrop-blur-lg">

        <div className="relative">

          <img
            src={selectedUser?.ProfilePic || assets.avatar_icon}
            alt="profile"
            className="w-11 h-11 rounded-full object-cover border border-violet-400"
          />

          {onlineUser?.includes(selectedUser?._id) && (

            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-black"></span>

          )}

        </div>

        <div className="flex-1">

          <h2 className="text-white font-semibold text-lg">
            {selectedUser?.Name}
          </h2>

          <p className="text-xs text-gray-400">
            {onlineUser?.includes(selectedUser?._id)
              ? "Online"
              : "Offline"}
          </p>

        </div>

        <img
          onClick={() => setSelectedUser(null)}
          src={assets.arrow_icon}
          alt="back"
          className="md:hidden w-7 cursor-pointer hover:scale-110 transition"
        />

      </div>

      {/* ---------------- CHAT AREA ---------------- */}

 <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4 min-h-0">

        {Array.isArray(message) &&
          message.map((msg) => {

            const isMe = msg.senderId === authUser._id;

            return (

              <div
                key={msg._id}
                className={`flex items-end gap-2 ${
                  isMe ? "justify-end" : "justify-start"
                }`}
              >

                {/* USER PROFILE */}

                {!isMe && (

                  <img
                    src={
                      selectedUser?.ProfilePic ||
                      assets.avatar_icon
                    }
                    alt=""
                    className="w-8 h-8 rounded-full object-cover"
                  />

                )}

                {/* MESSAGE BOX */}

                <div
                  className={`max-w-[75%] flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  }`}
                >

                  {/* IMAGE */}

                  {msg.image ? (

                    <img
                      src={msg.image}
                      alt="message-img"
                      className="max-w-[250px] rounded-2xl border border-white/10 shadow-lg"
                    />

                  ) : (

                    <div
                      className={`px-4 py-3 rounded-2xl shadow-lg text-sm break-words ${
                        isMe
                          ? "bg-violet-500 text-white rounded-br-md"
                          : "bg-white/10 text-gray-100 rounded-bl-md"
                      }`}
                    >

                      <p>{msg.text}</p>

                    </div>

                  )}

                  {/* TIME + DELETE */}

                  <div className="flex items-center gap-2 mt-1">

                    <span className="text-[11px] text-gray-400">
                      {formatMessageTime(msg.createdAt)}
                    </span>

                    {isMe && (

                      <button
                        onClick={() => {

                          const confirmDelete = window.confirm(
                            "Delete this message?"
                          );

                          if (confirmDelete) {
                            deleteMsg(msg._id);
                          }
                        }}
                        className="text-[11px] text-red-400 hover:text-red-600 transition"
                      >
                        Delete
                      </button>

                    )}

                  </div>

                </div>

                {/* MY PROFILE */}

                {isMe && (

                  <img
                    src={
                      authUser?.ProfilePic ||
                      assets.avatar_icon
                    }
                    alt=""
                    className="w-8 h-8 rounded-full object-cover"
                  />

                )}

              </div>
            );
          })}

        {/* AUTO SCROLL */}

        <div ref={scrollEnd}></div>

      </div>

      {/* ---------------- INPUT AREA ---------------- */}

      <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-lg">

        <div className="flex items-center gap-3 bg-white/10 rounded-full px-4 py-2 shadow-lg">

          {/* INPUT */}

          <input
            type="text"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {

              if (e.key === "Enter") {

                e.preventDefault();

                handleSendMsg();
              }
            }}
            className="flex-1 bg-transparent outline-none text-white placeholder-gray-400 text-sm"
          />

          {/* IMAGE INPUT */}

          <input
            type="file"
            accept="image/png, image/jpeg, image/jpg"
            hidden
            id="image"
            onChange={handleSendImg}
          />

          <label htmlFor="image">

            <img
              src={assets.gallery_icon}
              alt="gallery"
              className="w-5 cursor-pointer hover:scale-110 transition"
            />

          </label>

          {/* SEND BUTTON */}

          <button
            onClick={handleSendMsg}
            className="bg-violet-500 hover:bg-violet-600 transition p-2 rounded-full shadow-lg"
          >

            <img
              src={assets.send_button}
              alt="send"
              className="w-5"
            />

          </button>

        </div>

      </div>

    </div>
  );
};

export default ChatContainer;