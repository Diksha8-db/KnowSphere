"use client"
import {motion} from "motion/react"

export default function Features(){
    const features = [
        {
            id:1,
            title : "AI-Powered Knowledge",
            desc: "Get clear and accurate answers to your tech questions, powered by real-time data from a vector database"
        },
        {
            id:2,
            title : "Lightning-Fast Responses",
            desc : "Ask anything about the latest in tech — from frameworks to tools — and get instant, relevant answers"
        },
        {
            id:3,
            title : "Secure User Experience",
            desc : "Your data and queries are private. Get a personalized dashboard and saved chat history when logged in."
        }
    ]
    return(
        <section className="w-[90%] lg:w-[80%] mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {features.map((feature) => (
                <motion.div
                key={feature.id}
                initial={{opacity: 0, x: -30}}
                animate={{ opacity: 1, x: 0}}
                transition={{ duration:0.8, delay: 0.3}}
                className="bg-[#13010c] flex flex-col gap-4 border-1 border-pink-950 rounded-xl px-4 py-5 justify-center"
                >
                    <motion.h1 
                    initial={{opacity: 0, x: -20}}
                    animate={{ opacity: 1, x: 0}}
                    transition={{ duration:0.6, delay: 0.2}}
                    className="text-xl font-semibold text-pink-800">{feature.title}</motion.h1>
                    <motion.p 
                    initial={{opacity: 0, x: -30}}
                    animate={{ opacity: 1, x: 0}}
                    transition={{ duration:0.7, delay: 0.5}}
                    className="text-gray-400 tracking-wide">
                        {feature.desc}
                    </motion.p>
                </motion.div>
            ))}
        </section>
    )
}