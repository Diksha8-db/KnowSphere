"use client";

import {  useState } from "react";
import { Menu, X, LogOutIcon, Plus } from "lucide-react";
import Logo from "./Logo";
import axios from "axios";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toast";

export default function SideBar() {
    // toggling menu
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  // creating new chat session
  const handleNewChat = () => {
    window.location.reload();
  };


  // for redirection
  const router = useRouter();

  // handle logout functionality
  const handleLogout = async() => {
    try {
        const response = await axios.post('/api/logout')

        console.log(response)

        if (response?.data?.success) {
            toast.success("✅ Logged out successfully!");
            setTimeout(() => router.push("/"), 1500);
          } 
        else {
            toast.error(response?.data?.message || "Logout failed!");
          }
    } 
    catch (error) {
        toast(error?.message || "Something went wrong!");
    }
  };

  return (
    <section className={`${isOpen ? "w-64 border-r-1" : ""} lg:w-1/4 lg:px-5 relative bg-[#290113]  border-pink-950 lg:border-r-1 flex flex-col`}>
        <ToastContainer/>
        {/* mobile view */}
      <div className="lg:hidden h-2/32">
            <button 
            className="text-white p-3"
            onClick={(e) => toggleMenu()}>{isOpen ? <X size={28}/> : <Menu size={28}/>}
            </button>
      </div>

      {/* desktop view */}
      <div className={`w-full 
        h-30/32 lg:min-h-screen lg:flex flex-col  ${isOpen ? "flex" : "hidden"}`}>
        {/* logo + start chat button */}
        <div
        className="h-2/8 flex flex-col gap-5 py-4 px-3 border-b border-pink-900 shadow-xl">
            <div className="text-white text-2xl font-bold tracking-wide">
            <Logo/>
          </div>

          <button
            onClick={handleNewChat}
            className="flex gap-2 items-center font-bold text-white bg-pink-900 
                      w-full p-2 rounded-xl justify-center hover:opacity-80 transition"
          >
            <Plus /> New Chat
          </button>
        </div>

        {/* chat history display */}
        <div className="h-full">
        <div className="flex-1 overflow-y-auto p-3 text-white">
          <p className="text-sm opacity-70">No chats yet</p>
        </div>
        </div>
        {/* logout button */}
        <div className={` h-1/8 border-t border-pink-900 px-2 py-3.5`}>
        <button
            onClick={handleLogout}
            className="text-white flex gap-3 text-lg font-semibold border border-pink-950 
                       w-full justify-center items-center p-2 rounded-xl bg-pink-950 
                       hover:cursor-pointer hover:opacity-75 transition"
          >
            <LogOutIcon /> Logout
          </button>
        </div>
      </div>
    </section>
  );
}
