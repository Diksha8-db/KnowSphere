"use client";
import React, {useState } from "react";
import Logo from "@/app/components/Logo";
import {motion} from "motion/react";
import Link from "next/link";
import axios from "axios"
import { ToastContainer, toast } from 'react-toast'
import { useRouter } from "next/navigation";

export default function SignIn() {

  const router = useRouter();

  const [user,setUser] = useState({
    email : "",
    password : ""
  })

  // button action
  const handleLogin = async(e:React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/signIn',user);
      console.log(response);
      toast("User logged in successfully!")
      if(response?.data?.success){
        router.push("/dashboard")
      }
    } 
    catch (error) {
      console.log("Error : ", error)
      toast(error?.message || "Something went wrong!")
    }
  }

  return (
    <div className="bg-black min-h-screen flex items-center justify-center">
      <ToastContainer/>
      {/* heading and subheading */}
      <div className="mx-auto flex flex-col gap-10 w-[90%]">
      <div className="flex flex-col gap-4">
        <Logo />
        <p className="text-gray-400 text-lg text-center">Welcome back! Please sign in to continue</p>
      </div>

      {/* form div */}
      <motion.div 
      initial={{ opacity: 0, y : 30}}
      animate={{ opacity : 100, y : 0}}
      transition={{ duration: 0.4, delay : 0.1}}
      className="bg-[#181818] border-1 shadow-lg border-pink-950 rounded-xl max-w-lg flex flex-col gap-7 mx-auto w-full">
        {/* tab */}
        <div
        className="w-full grid grid-cols-2 bg-[#3d262f]
        p-1 rounded-lg items-center"
        >
          <Link
          href="/auth/signIn"
          className="bg-black text-white font-semibold text-center py-1 rounded-lg">
            Sign In
          </Link>
          <Link
          href="/auth/signUp"
          className="text-gray-300 font-semibold text-center"
          >
            Sign Up
          </Link>
        </div>
        <form
        className="w-full flex flex-col gap-4 p-5"
        >
          <motion.div 
          initial={{ x: 30, opacity: 0 }}
          whileInView={{ x: 0, opacity:100 }}
          transition={{ duration: 0.5, delay: 0.4}}
          className="flex flex-col gap-2">
            <label
            className="text-white font-semibold"
            >Email</label>
            <input 
            type="email" 
            name="email"
            value={user.email}
            onChange={(e) => (setUser({...user,email : e.target.value}))}
            placeholder="abc@email.com"
            className="bg-black text-gray-300 border-pink-950 border-1 rounded-lg p-2"
            />
          </motion.div>
          <motion.div
          initial={{ x: -30, opacity: 0 }}
          whileInView={{ x: 0, opacity:100 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex flex-col gap-2">
            <label className="text-white font-semibold">Password</label>
            <input 
            type="password"
            name="password" 
            placeholder="•••••••••"
            value={user.password}
            onChange={(e) => setUser({...user, password: e.target.value})}
            className="bg-black text-gray-300 border-pink-950 border-1 rounded-lg p-2"
            />
          </motion.div>
          <motion.button
          onClick={handleLogin}
          initial={{ x: 30, opacity: 0 }}
          animate={{ x : 0, opacity : 100 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          whileHover={{ scale: 1.04, opacity:85 }}
          className="bg-pink-950 text-white p-2 rounded-lg w-full cursor-pointer font-semibold">
            Sign In
          </motion.button>
        </form>
      </motion.div>
      </div>
    </div>
  );
}
