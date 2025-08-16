import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from "./pages/homePages.jsx"
import Login from "./pages/Login.jsx"
import Profile from "./pages/profile.jsx"
import {Toaster} from "react-hot-toast"
import { useContext } from 'react'
import { AuthContext } from '../context/authContext.jsx'
function App() {
    const {authUser} = useContext(AuthContext);
    // console.log("auther",authUser);
  return (
    <>
    <div className="bg-[url('./src/assets/bgImage.svg')] bg-contain fixed top-0 left-0 w-full">
      <Toaster/>
      <Routes>
        <Route path='/' element={authUser ? <HomePage/>: <Navigate to="/login"/>} />
        <Route path='/login' element={!authUser ?<Login/>:<Navigate to="/"/>} />
        <Route path='/profile' element={authUser ? <Profile/>:<Navigate to="/login"/> } />
      </Routes>
      </div>
    </>
  )
}

export default App
