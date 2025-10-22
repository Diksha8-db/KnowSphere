"use client"
import React from "react";
import {motion} from "motion/react";
import Logo from "./components/Logo";
import Features from "./components/Features"
import Link from "next/link";

export default function Page(){
  return(
    <div className="bg-gradient-to-b bg-[#29071a] via-[#18020d] to-[#29071a] pb-20 min-h-screen">
        {/* Header : logo and button */}
        <header className="flex bg-[#14010c] justify-between px-3 py-2 shadow-2xl/10">
          <Logo/>
          <Link
          href="/auth/signIn"
          className="bg-pink-800 text-white font-semibold px-5 hover:border-3 transition-all duration-200 ease-in-out cursor-pointer border-pink-900 hover:bg-transparent rounded-lg flex items-center">
            Sign Up
          </Link>
        </header>

        {/* home page */}
        <motion.div
        className="text-white max-h-screen py-30 flex items-center justify-center"
        >
          <div className="w-[90%] lg:w-[80%] mx-auto flex flex-col gap-8 items-center">
          <motion.h1
          initial={{ opacity:0, y: -20 }}
          animate={{ opacity:1, y: 0}}
          transition={{ duration:0.6, ease:"easeInOut" }}
          className="bg-clip-text bg-gradient-to-br from-pink-950 via-pink-700 to-pink-950 text-5xl lg:text-6xl font-bold text-transparent text-center py-3"
          >Your Intelligent Tech Companion</motion.h1>
          <motion.p
          initial={{opacity: 0, y:20}}
          animate={{ opacity: 1, y: 0}}
          transition={{ duration:0.8, delay: 0.5}}
          className="text-lg text-gray-400 text-center tracking-wider"
          >Get instant answers to your tech questions with advanced RAG chatbot. From programming to latest tech worlds, we have got it covered for you</motion.p>
        <motion.button
        initial={{opacity: 0, y: 20}}
        animate={{ opacity: 1, y: 0}}
        transition={{ duration:0.8, delay: 0.7}}
        className="bg-pink-800 p-2 flex gap-3 items-center justify-center rounded-xl font-semibold px-8 cursor-pointer hover:opacity-75 transition-all duration-300 ease-in-out hover:bg-transparent hover:border-2 border-pink-800">
          <Link href="/auth/signUp">Start Chatting →</Link>
        </motion.button>
          </div>
        </motion.div>

        {/* Features div */}
        <Features/>
    </div>
  )
}
