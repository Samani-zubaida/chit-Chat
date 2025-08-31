import { useContext, useEffect, useRef, useState } from "react";
import assets from "../assets/assets";
import { formatMessageTime } from "../lib/util";
import { ChatContext } from "../../context/chatContext";
import { AuthContext } from "../../context/authContext";
import toast from "react-hot-toast";

const ChatContainer = () => {
  const { message, selectedUser, setSelectedUser, sendMsg, getMsg,deleteMsg } =
    useContext(ChatContext);
  const { authUser, onlineUser } = useContext(AuthContext);

  const scrollEnd = useRef(null);
  const [input, setInput] = useState("");
  const [menuVisible,setMenuVisible] = useState(false);
  // --- fetch messages whenever user changes
  useEffect(() => {
    if (selectedUser?._id) {
      getMsg(selectedUser._id);
    }
  }, [selectedUser, getMsg]);

  // --- auto scroll
  useEffect(() => {
    if (scrollEnd.current) {
      scrollEnd.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [message]);

  // ✅ single send function used by both Enter and the Send button
  const handleSendMsg = async () => {
    const text = input.trim();
    if (!text || !selectedUser?._id) return;
    try {
      await sendMsg({ text }); // your context should attach receiver = selectedUser internally
      setInput("");           // clear input after successful send
    } catch (err) {
      toast.error("Failed to send message");
      console.error(err);
    }
  };

  // --- image sending
  const handleSendImg = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) {
      toast.error("Select a valid image file");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await sendMsg({ image: reader.result });
        e.target.value = ""; // allow re-upload of same file
      } catch (err) {
        toast.error("Failed to send image");
        console.error(err);
      }
    };
    reader.readAsDataURL(file);
  };

  // --- UI (kept as yours)
  return selectedUser ? (
    <>
      <div className="h-full overflow-scroll relative backdrop-blur-lg">
        {/* --------header------- */}
        <div className="flex items-center gap-3 py-3 mx-4 border-b border-stone-500 ">
          <img
            src={selectedUser.ProfilePic || assets.avatar_icon}
            alt=""
            className="w-3 rounded-full"
          />
          <p className="flex-1 text-lg text-white flex items-center gap-2">
            {selectedUser.Name}
            {onlineUser?.includes?.(selectedUser._id) && (
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
            )}
          </p>
          {/* <img src={assets.help_icon} alt="" className="w-5" /> */}
          <img
            onClick={() => setSelectedUser(null)}
            src={assets.arrow_icon}
            className="md:hidden max-w-7 cursor-pointer"
          />
          <img src={assets.help_icon} className="max-md:hidden max-w-5" />
        </div>

        {/* --------chat area--------- */}
        <div className="flex flex-col h-[calc(100%-120px)] overflow-y-scroll p-3 pb-6">
          {Array.isArray(message) &&
            message.map((msg, index) => (
              <div
                key={index}
                className={`flex item-end gap-2 justify-end ${
                  msg.senderId != authUser._id && "flex-row-reverse"
                }`}
              >
                {msg.image ? (
                  <img
                    src={msg.image}
                    className="max-w-[230px] border border-gray-700 rounded-lg overflow-hidden mb-8"
                    alt="chat-img"
                  />
                ) : (
                  <p
                    className={`p-2 max-w-[200px] md:text-sm font-light rounded-lg mb-8 break-all bg-violet-500/30 text-white hover:opacity-55 ${
                      msg.senderId === authUser._id
                        ? "rounded-br-none"
                        : "rounded-bl-none"
                    } `}
                    onClick={()=>setMenuVisible(true)}
                  >
                    <p>

                       {msg.text}
                       <br/>
                       {msg.senderId === authUser._id && (
    <button
      onClick={() => {
        if (window.confirm("Are you sure you want to delete this message?")) {
          deleteMsg(msg._id);
        }
      }}
      className="ml-auto text-red-500 hover:text-red-700"
    >
      delete
    </button>
  )}
                    </p>
                    
                  
                  </p>
                )}
                <div className="text-center text-xs">
                  <img
                    src={
                      msg.senderId === authUser._id
                        ? authUser?.ProfilePic || assets.avatar_icon
                        : selectedUser?.ProfilePic || assets.avatar_icon
                    }
                    className="w-7 rounded-full"
                    alt=""
                  />
                  <p className="text-gray-500">
                    {formatMessageTime(msg.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          {/* <div ref={scrollEnd}></div> */}
        </div>

        {/* ------Bottom Area------- */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center gap-3 p-3">
          <div className="flex-1 flex items-center bg-gray-100/12 px-3 rounded-full">
            <input
              onChange={(e) => setInput(e.target.value)}
              value={input}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSendMsg();
                }
              }}
              type="text"
              placeholder="Send a Message"
              className="flex-1 text-sm p-3 border-none rounded-lg outline-none text-white placeholder-gray-400 "
            />
            <input
              onChange={handleSendImg}
              type="file"
              accept="image/png, image/jpeg"
              hidden
              id="image"
            />
            <label htmlFor="image">
              <img
                src={assets.gallery_icon}
                className="w-5 mr-2 cursor-pointer "
                alt="upload"
              />
            </label>
          </div>
          {/* ✅ use the SAME function name here */}
          <img
            onClick={handleSendMsg}
            src={assets.send_button}
            alt="send"
            className="w-7 cursor-pointer"
          />
        </div>
      </div>
    </>
  ) : (
    <>
      <div className="flex flex-col items-center justify-center gap-2 text-gray-500 bg-white/10 max-md:hidden ">
        <img src={assets.logo_icon} className="max-w-16" alt="logo" />
        <p className="text-lg font-medium text-white ">
          Chat anytime , anywhere
        </p>
      </div>
    </>
  );
};

export default ChatContainer;

