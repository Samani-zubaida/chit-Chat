import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import assets from "../assets/assets";
import { AuthContext } from "../../context/authContext";

const Profile = () => {
   const {authUser,profileUpdate} = useContext(AuthContext);
  const [selectedImg, setSelectedImg] = useState();
  const [name, setName] = useState(authUser.Name);
  // console.log(authUser.Name);
  const [bio, setBio] = useState(authUser.Bio);
 
  
const submitHandler = async (e) => {
  e.preventDefault();

  if (!selectedImg) {
    await profileUpdate({Name: name, Bio:bio });
    navigate('/');
    return;
  }
  const reader = new FileReader();
  reader.readAsDataURL(selectedImg);
  reader.onload = async () => {
    const base64 = reader.result;
    await profileUpdate({ ProfilePic: base64, FullName: name, Bio:bio });
    navigate("/");
    return;
  };
};
  const navigate = useNavigate();
  return (
    <>
      <div className="min-h-screen bg-cover bg-no-repeat flex items-center justify-center">
        <div className="w-5/6 max-w-2xl backdrop-blur-2xl text-gray-300 border-2 border-gray-600 flex items-center justify-between max-sm:flex-col-reverse rounded-lg">
          <form
            onSubmit={submitHandler}
            className="flex flex-col gap-5 p-10 flex-1"
          >
            <h3 className="text-lg">Profile details</h3>
            <label
              htmlFor="avatar"
              className="flex items-center gap-3 cursor-pointer"
            >
              <input
                onChange={(e) => setSelectedImg(e.target.files[0])}
                type="file"
                id="avatar"
                accept=".png, .jpeg ,jpg"
                hidden
              />
              <img
                src={
                  selectedImg
                    ? URL.createObjectURL(selectedImg)
                    : assets.avatar_icon
                }
                className={`w-12 h-12 ${selectedImg && "rounded-full"}`}
                alt=""
              />
              Upload Image Here
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              placeholder="Your Name"
              required
              className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 "
            />
            <textarea
              onChange={(e) => setBio(e.target.value)}
              className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500"
              rows={4}
              placeholder="Enter Profile Details"
              value={bio}
              id=""
            ></textarea>

            <button
              className="bg-gradient-to-r from-purple-400 to-violet-600 text-white p-2 rounded-full text-lg cursor-pointer"
              type="submit"
            >
              Save
            </button>
          </form>
          <img
              src={authUser?.ProfilePic || assets.logo_icon}
              className={`max-w-44 ascept-square rounded-2xl mx-10 max-sm:mt-10 ${selectedImg && 'rounded-2xl'} `}
              alt="logo"
            />
        </div>
      </div>
    </>
  );
};

export default Profile;
