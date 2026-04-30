import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from "./pages/homePages.jsx"
import Login from "./pages/Login.jsx"
import Profile from "./pages/profile.jsx"
import { Toaster } from "react-hot-toast"
import { useContext, useEffect } from 'react'
import { AuthContext } from '../context/authContext.jsx'
import axios from "axios";

function App() {

  const {
    authUser,
    setAuthUser,
    setToken,
    connectSocket
  } = useContext(AuthContext);

  useEffect(() => {

    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {

      // ✅ Restore token
      setToken(token);

      // ✅ Restore user
      setAuthUser(JSON.parse(user));

      // ✅ Restore axios token
      axios.defaults.headers.common["token"] = token;

      // ✅ Reconnect socket
      connectSocket(JSON.parse(user));
    }

  }, []);

  return (
    <>
      <div className="bg-[url('/bgImage.svg')] bg-contain fixed top-0 left-0 w-full">

        <Toaster />

        <Routes>

          <Route
            path='/'
            element={authUser ? <HomePage /> : <Navigate to="/login" />}
          />

          <Route
            path='/login'
            element={!authUser ? <Login /> : <Navigate to="/" />}
          />

          <Route
            path='/profile'
            element={authUser ? <Profile /> : <Navigate to="/login" />}
          />

        </Routes>

      </div>
    </>
  )
}

export default App