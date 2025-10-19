"use client";
import React from "react";
import Logo from "@/app/components/Logo";
import {motion} from "motion/react";
import Link from "next/link";

export default function SignIn() {
  return (
    <div className="bg-black min-h-screen flex items-center justify-center">
      {/* heading and subheading */}
      <div className="mx-auto flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <Logo />
        <p className="text-gray-400 text-lg text-center">Welcome back! Please sign in to continue</p>
      </div>

      {/* form div */}
      <motion.div 
      initial={{ opacity: 0, y : 30}}
      animate={{ opacity : 100, y : 0}}
      transition={{ duration: 0.4, delay : 0.1}}
      className="bg-[#181818] border-1 shadow-lg border-[#C22972] min-w-md rounded-xl max-w-xl flex flex-col gap-7">
        {/* tab */}
        <div
        className="w-full grid grid-cols-2 bg-[#3d262f]
        p-1 rounded-lg"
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
            placeholder="abc@email.com"
            className="bg-black text-gray-300 border-[#c22972] border-1 rounded-lg p-2"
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
            className="bg-black text-gray-300 border-[#c22972] border-1 rounded-lg p-2"
            />
          </motion.div>
          <motion.button
          initial={{ x: 30, opacity: 0 }}
          animate={{ x : 0, opacity : 100 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          whileHover={{ scale: 1.04, opacity:85 }}
          className="bg-[#ce0566f4] text-white p-2 rounded-lg w-full cursor-pointer font-semibold">
            Sign In
          </motion.button>
        </form>
      </motion.div>
      </div>
    </div>
  );
}

// # Primary (Deep Pink/Maroon): #C22972
// # Accent (Vibrant Dark Pink): #A01258
// # Secondary (Dark Maroon): #422634
// # Background (Almost Black): #121212
// # Foreground (Light Gray): #F4F1F2
// # Border/Input (Dark Maroon): #3D2633
// # Muted (Muted Dark): #261A21
// # Destructive (Red): #E63946
