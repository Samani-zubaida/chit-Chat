import { useContext, useEffect, useState } from "react";
import assets from "../assets/assets";
import { ChatContext } from "../../context/chatContext";
import { AuthContext } from "../../context/authContext";

const RightSidebar = () => {

  const {
    selectedUser,
    message
  } = useContext(ChatContext);

  const {
    logout,
    onlineUser
  } = useContext(AuthContext);

  const [msgImg, setMsgImg] = useState([]);

  // ---------------- FILTER IMAGES ----------------

  useEffect(() => {

    const images = message
      .filter((msg) => msg.image)
      .map((msg) => msg.image);

    setMsgImg(images);

  }, [message]);

  // ---------------- NO USER ----------------

  if (!selectedUser) return null;

  return (

    <div className="bg-gradient-to-b from-[#1e1e2f]/95 to-[#131320]/95 backdrop-blur-xl text-white h-full overflow-y-auto border-l border-white/10 relative">

      {/* ---------------- USER INFO ---------------- */}

      <div className="pt-12 flex flex-col items-center text-center px-6">

        {/* PROFILE IMAGE */}

        <div className="relative">

          <img
            src={
              selectedUser?.ProfilePic ||
              assets.avatar_icon
            }
            alt="profile"
            className="w-24 h-24 rounded-full object-cover border-4 border-violet-500 shadow-lg"
          />

          {onlineUser?.includes(selectedUser?._id) && (

            <span className="absolute bottom-2 right-2 w-4 h-4 rounded-full bg-green-500 border-2 border-[#1e1e2f]"></span>

          )}

        </div>

        {/* NAME */}

        <h1 className="mt-4 text-2xl font-semibold flex items-center gap-2">

          {selectedUser?.Name}

        </h1>

        {/* STATUS */}

        <p className="text-sm text-green-400 mt-1">

          {onlineUser?.includes(selectedUser?._id)
            ? "Online"
            : "Offline"}

        </p>

        {/* BIO */}

        <p className="mt-4 text-sm text-gray-300 leading-6 max-w-[260px]">

          {selectedUser?.Bio || "No bio available"}

        </p>

      </div>

      {/* ---------------- DIVIDER ---------------- */}

      <div className="border-t border-white/10 my-6 mx-5"></div>

      {/* ---------------- MEDIA SECTION ---------------- */}

      <div className="px-5 pb-28">

        <div className="flex items-center justify-between mb-4">

          <h2 className="text-lg font-medium">
            Shared Media
          </h2>

          <span className="text-xs text-gray-400">
            {msgImg.length} Photos
          </span>

        </div>

        {/* MEDIA GRID */}

        {msgImg.length > 0 ? (

          <div className="grid grid-cols-2 gap-3">

            {msgImg.map((url, index) => (

              <div
                key={index}
                onClick={() => window.open(url)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-white/10 hover:border-violet-500 transition"
              >

                <img
                  src={url}
                  alt="media"
                  className="w-full h-32 object-cover group-hover:scale-105 transition duration-300"
                />

              </div>

            ))}

          </div>

        ) : (

          <div className="text-center text-gray-400 text-sm mt-10">

            <img
              src={assets.gallery_icon}
              alt="empty"
              className="w-10 mx-auto mb-3 opacity-50"
            />

            <p>No shared media yet</p>

          </div>

        )}

      </div>

      {/* ---------------- LOGOUT BUTTON ---------------- */}

      <div className="absolute bottom-6 left-0 right-0 flex justify-center">

        <button
          onClick={logout}
          className="bg-gradient-to-r from-violet-500 to-purple-600 hover:scale-105 hover:shadow-xl transition-all duration-300 text-white text-sm font-medium py-3 px-16 rounded-full"
        >
          Logout
        </button>

      </div>

    </div>
  );
};

export default RightSidebar;