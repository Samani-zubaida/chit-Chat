import { useNavigate } from "react-router-dom";
import assets, { userDummyData } from "../assets/assets";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { ChatContext } from "../../context/chatContext";

const Sidebar = () => {

  const {
    getUsers,
    users,
    selectedUser,
    setSelectedUser,
    unseenMsgs,
    setUnseenMsgs,
  } = useContext(ChatContext);

  const {
    logout,
    onlineUser
  } = useContext(AuthContext);

  const [input, setInput] = useState();

  const navigate = useNavigate();

  const filterUsers = input
    ? users.filter((user) =>
        (user.Name || "")
          .toLowerCase()
          .includes(input.toLowerCase())
      )
    : users;

  useEffect(() => {
    getUsers();
  }, [onlineUser]);

  return (
    <>
      <div
        className={`bg-gradient-to-b from-[#1e1e2f]/95 to-[#131320]/95 backdrop-blur-xl border-r border-white/10 h-full p-5 rounded-r-xl overflow-y-scroll text-white ${
          selectedUser ? "max-md:hidden" : ""
        }`}
      >

        <div className="pb-5">

          <div className="flex justify-between items-center ">

            <div className="h-15 w-45">

              <img
                src={assets.logo}
                alt="photo"
                className="w-full h-full object-cover"
              />

            </div>

            <div className="relative py-2 group">

              <img
                src={assets.menu_icon}
                alt="logo"
                className="max-h-5 cursor-pointer "
              />

              <div className="absolute top-full right-0 z-20 w-32 p-5 rounded-md bg-[#222236] border border-white/10 text-gray-100 hidden group-hover:block shadow-2xl">

                <p
                  onClick={() => navigate("/profile")}
                  className="cursor-pointer text-sm hover:text-violet-400 transition"
                >
                  Edit Profile
                </p>

                <hr className="my-2 border-t border-gray-600" />

                <p
                  className="cursor-pointer text-sm hover:text-red-400 transition"
                  onClick={() => logout()}
                >
                  LogOut
                </p>

              </div>

            </div>

          </div>

          <div className="bg-white/10 border border-white/10 rounded-full flex items-center gap-2 py-3 px-4 mt-5 shadow-lg">

            <img
              src={assets.search_icon}
              alt="search"
              className="w-3 opacity-70"
            />

            <input
              onChange={(e) => setInput(e.target.value)}
              type="text"
              className="bg-transparent border-none outline-none text-white text-xs placeholder-[#c8c8c8] flex-1"
              placeholder="Search User..."
            />

          </div>

        </div>

        <div className="flex flex-col">

          {filterUsers.map((user, index) => (

            <div
              onClick={() => {
                setSelectedUser(user);

                setUnseenMsgs((prev) => ({
                  ...prev,
                  [user._id]: 0,
                }));
              }}
              key={index}
              className={`relative flex items-center gap-2 p-2 pl-4 rounded-xl cursor-pointer max-sm:text-sm transition-all duration-200 ${
                selectedUser?._id == user._id
                  ? "bg-violet-500/20 border border-violet-500/20"
                  : "hover:bg-white/5"
              }`}
            >

              <div className="relative">

                <img
                  src={user?.ProfilePic || assets.avatar_icon}
                  alt=""
                  className="w-[35px] aspect-[1/1] rounded-full object-cover"
                />

                {onlineUser.includes(user._id) && (

                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border border-[#1e1e2f]"></span>

                )}

              </div>

              <div className="flex flex-col leading-5">

                <p>{user.Name}</p>

                {onlineUser.includes(user._id) ? (

                  <span className="text-green-400 text-xm">
                    Online
                  </span>

                ) : (

                  <span className="text-neutral-400 text-xm">
                    Offline
                  </span>

                )}

              </div>

              {unseenMsgs[user._id] > 0 && (

                <p className="absolute top-4 right-4 text-xs h-5 w-5 flex justify-center items-center rounded-full bg-violet-500 text-white shadow-lg">

                  {unseenMsgs[user._id]}

                </p>

              )}

            </div>

          ))}

        </div>

      </div>
    </>
  );
};

export default Sidebar;