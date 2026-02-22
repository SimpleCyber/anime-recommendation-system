import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../appwrite";
import { TiUser, TiHome, TiLocationArrow } from "react-icons/ti";

const Sidebar = ({ user, setUser, activeView, setActiveView, profilePic }) => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      if (setUser) setUser(null);
      navigate("/");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-black/40 backdrop-blur-2xl border-r border-white/10 flex flex-col z-50">
      {/* Top: Logo */}
      <div className="p-8">
        <h1 className="special-font font-zentry text-3xl uppercase text-blue-100">
          ANIME
        </h1>
        <p className="text-[10px] uppercase tracking-widest text-blue-50/40 mt-1 ml-0.5">
          The Hub
        </p>
      </div>

      <nav className="flex-1 px-4 mt-8 space-y-2">
        <button
          onClick={() => setActiveView("discover")}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeView === "discover" ? "bg-violet-600/20 text-blue-100 border border-violet-500/20" : "text-blue-50/60 hover:bg-white/5 hover:text-blue-100"}`}
        >
          <TiHome className="text-xl" />
          <span className="text-sm font-semibold">Home</span>
        </button>

        <button
          onClick={() => setActiveView("profile")}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeView === "profile" ? "bg-violet-600/20 text-blue-100 border border-violet-500/20" : "text-blue-50/60 hover:bg-white/5 hover:text-blue-100"}`}
        >
          <TiUser className="text-xl" />
          <span className="text-sm font-semibold">Profile</span>
        </button>
      </nav>

      <div className="p-4 relative">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 group">
          <div className="size-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white text-xl overflow-hidden shrink-0">
            {profilePic ? (
              <img
                src={profilePic}
                alt="Profile"
                className="size-full object-cover"
              />
            ) : user?.name ? (
              user.name[0].toUpperCase()
            ) : (
              <TiUser />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-blue-100 truncate">
              {user?.name || "User"}
            </p>
            <p className="text-[10px] text-blue-50/40 truncate">
              {user?.email}
            </p>
          </div>
          <button
            onClick={() => setShowLogout(!showLogout)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-blue-50/40 hover:text-red-400"
          >
            <TiLocationArrow className="rotate-45" />
          </button>
        </div>

        {showLogout && (
          <div className="absolute bottom-20 left-4 right-4 bg-black/80 backdrop-blur-3xl border border-white/10 rounded-2xl p-2 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200 z-50">
            <button
              onClick={handleLogout}
              className="w-full py-2.5 rounded-xl bg-red-500/20 text-red-400 text-xs font-bold uppercase tracking-widest hover:bg-red-500/30 transition-all"
            >
              Logout Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
