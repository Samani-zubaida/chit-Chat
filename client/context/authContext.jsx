import { createContext, useEffect, useState, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [authUser, setAuthUser] = useState(null);
  const [onlineUser, setOnlineUser] = useState([]);
  const [socket, setSocket] = useState(null);


  const checkAuth = async () => {
    try {
      const { data } = await axios.get("/api/auth/check");
      if (data.success) {
        setAuthUser(data.user);
      }
    } catch (error) {
      toast.error(error.msg);
    }
  };


 const profileUpdate = async (body) => {
  try {
    const token = localStorage.getItem("token"); // ensure we read it fresh every time
    const { data } = await axios.put("/api/auth/update-profile", body, {
      headers: { token }, // exactly what protectRoute expects
    });


    if (data.success) {
      setAuthUser(data.user);
      console.log("data user",data.user);
      toast.success("Profile Updated Successfully");
    }
  } catch (error) {
    toast.error(error.response?.data?.message || error.message);
  }
};

const login = async (state, credential) => {
  try {
    const { data } = await axios.post(`/api/auth/${state}`, credential);

    // console.log("data = ", data);
    if (data.success) {
      setAuthUser(data.userData);
      // console.log("should be = ",data.userData);

    //   console.log("User = ,", data.userData);
      // Call connectSocket after setting authUser
      connectSocket(data.userData);
      // console.log(data.userData);

      axios.defaults.headers.common["token"] = data.token;
      setToken(data.token);
      localStorage.setItem("token", data.token);

       toast.success(`${data.userData.Name} Logged in Successfully`);
    } else {
      
      toast.error(data.message);
    }
  } catch (error) {
    console.log("Login Err:", error.response?.data || error.message);
    toast.error(error.response?.data?.message || error.message);
  }
};

const logout = async () => {
  localStorage.removeItem("token");
  setToken(null);
  setOnlineUser([]);
  axios.defaults.headers.common["token"] = null;
  toast.success("Logged Out Successfully");

  // Disconnect socket if it exists
  if (socket) {
    socket.disconnect();
    setSocket(null); // Clear socket state
  }
  setAuthUser(null);
};

const connectSocket = (userData) => {
  if(!userData || socket?.connect)return;
  const newScoket = io(backendUrl,{
    query : {
      userId : userData._id,
    }
  });
  newScoket.on("getOnlineUser",(userIds)=>{
    setOnlineUser(userIds);
  })
}
useEffect(() => {
  // Only run the check if a token exists and we are not already authenticated
  if (token && !authUser) {
    axios.defaults.headers.common["token"] = token;
    checkAuth();
  }

  
}, []);

const value = {
  axios,
  authUser,
  onlineUser,
  socket,
  login,
  logout,
  profileUpdate,
};

return ( <>
<AuthContext.Provider value={value}>{children}</AuthContext.Provider>;

</> )}
