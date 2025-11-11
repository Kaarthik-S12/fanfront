import React, { useState, useRef } from "react";
import { FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const hoverTimeout = useRef(null);

  const handleLogout = () => {
     localStorage.removeItem("token");
     localStorage.removeItem("email");
    navigate("/"); // Redirect to home
  };

  // handle mouse enter smoothly
  const handleMouseEnter = () => {
    clearTimeout(hoverTimeout.current);
    setShowDropdown(true);
  };

  // delay hiding to prevent flicker
  const handleMouseLeave = () => {
    hoverTimeout.current = setTimeout(() => setShowDropdown(false), 200);
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-gradient-to-r from-white/80 to-indigo-50/70 backdrop-blur-lg border-b border-indigo-100 shadow-[0_4px_30px_rgba(0,0,0,0.08)] px-8 py-3 flex justify-between items-center transition-all duration-300">
      {/* Left: Logo & Brand */}
      <div
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => navigate("/home")}
      >
        <img
          src="/logo.png"
          alt="Logo"
          className="h-10 w-10 rounded-xl shadow-md ring-2 ring-indigo-300/30 transform transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
        />
         <span className="text-2xl font-extrabold text-gray-800 tracking-tight animate-fade-in">
              Fog<span className="text-indigo-600">Remover</span>
            </span>
      </div>

      {/* Right: Profile Icon with Smooth Dropdown */}
      <div
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button className="text-gray-700 hover:text-indigo-600 text-3xl focus:outline-none transition-transform duration-300 hover:scale-110">
          <FaUserCircle />
        </button>

        {showDropdown && (
          <div className="absolute right-0 mt-3 w-36 bg-white/90 backdrop-blur-md rounded-lg shadow-lg border border-gray-200 overflow-hidden animate-fade-in-down">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 w-full transition-all duration-200 font-medium"
            >
              <FaSignOutAlt className="text-lg" />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
