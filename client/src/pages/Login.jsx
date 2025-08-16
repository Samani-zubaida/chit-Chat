import { useContext, useState } from "react";
import assets from "../assets/assets";
import { AuthContext } from "../../context/authContext";

const Login = () => {
  
  const [currState, setCurrState] = useState("Login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");

  const { login } = useContext(AuthContext);

  const onSubmitHandler = (event) => {
    event.preventDefault();

    // The backend endpoint state is now correctly determined by currState.
    const apiState = currState === "Login" ? "login" : "signup";

    // Prepare payload based on the current state.
    let payload;
    if (currState === "Sign Up") {
      payload = {
        Name: fullName,
        Email: email,
        Password: password, // The variable name has been changed to lowercase 'p'.
        Bio: bio
      };
    } else {
      payload = {
        Email: email,
        Password: password
      };
    }

    // Call the login function with the correct state and payload.
    login(apiState, payload);
  };

  return (
    <>
      <div
        className="min-h-screen bg-cover bg-center flex items-center justify-center gap-80 sm:justify-evenly
        max-sm:flex-col backdrop-blur-2xl "
      >
        {/* -------Left Section--------- */}
        <img src={assets.logo_big} alt="Logo" className="w-[min(30vw,350px)]" />

        {/* ----------Right Section (Form)------------ */}
        <form
          onSubmit={onSubmitHandler}
          className="border-2 bg-white/8 text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg"
        >
          <h2 className="font-medium text-2xl flex justify-between items-center">
            {currState === "Login" ? "Login" : "Sign Up"}
          </h2>

          {/* Conditionally render Full Name and Bio inputs for "Sign Up" only. */}
          {currState === "Sign Up" && (
            <>
              <input
                onChange={(e) => setFullName(e.target.value)}
                value={fullName}
                type="text"
                className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Full Name"
                required
              />
              <textarea
                rows={4}
                onChange={(e) => setBio(e.target.value)}
                value={bio}
                className="p-2 border border-gray-500 rounded-md focus:ring-2 focus:ring-indigo-500"
                placeholder="Provide a short bio..."
                required
              ></textarea>
            </>
          )}

          {/* Email and password inputs are always present. */}
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            type="email"
            className="p-2 border border-gray-500 focus:outline-none rounded-md focus:ring-2 focus:ring-indigo-500"
            placeholder="Email Address"
            required
          />
          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            type="password" // Changed to password type for security.
            className="p-2 border border-gray-500 focus:outline-none rounded-md focus:ring-2 focus:ring-indigo-500"
            placeholder="Password"
            required
          />

          <button
            type="submit"
            className="py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer "
            
          >
            {/* Corrected button text based on the current state. */}
            {currState === "Login" ? "Login Now" : "Create Account"}
          </button>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <input type="checkbox" />
            <p>Agree to the term of use and privacy</p>
          </div>

          <div className="flex flex-col gap-2">
            {currState === "Login" ? (
              <p className="text-sm text-gray-500">
                Don't have an account?{" "}
                <span
                  onClick={() => setCurrState("Sign Up")}
                  className="font-medium text-violet-500 cursor-pointer"
                >
                  Click here
                </span>
              </p>
            ) : (
              <p className="text-sm text-gray-500">
                Already have an account?{" "}
                <span
                  onClick={() => setCurrState("Login")}
                  className="font-medium text-violet-500 cursor-pointer"
                >
                  Click here
                </span>
              </p>
            )}
          </div>
        </form>
      </div>
    </>
  );
};

export default Login;
