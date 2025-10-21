"use client"
import {motion} from "motion/react"

export default function PromptSuggestionRow({onPromptClick}) {

    // prompts
    const prompts = [
        "What is RAG (Retrieval-Augmented Generation)?",
        "What’s a hook in React?",
        "What is context API?",
        "Explain DevOps."
    ]

  return (
    <motion.div
        initial={{ x:-30 , opacity : 0}}
        animate={{ x:0 , opacity: 100}}
        transition={{ delay:0.4 , duration: 0.6}}
        className="flex flex-wrap"
    >
      {prompts.map((prompt, idx) => (
        <motion.button
        onClick={() => onPromptClick(prompt)}
        initial={{ x:-30 , opacity : 0}}
        animate={{ x:0 , opacity: 100}}
        transition={{ delay:0.4 , duration: 0.6}}
        key={idx}
        className="bg-pink-900 font-semibold px-5 py-2 m-2 rounded-xl shadow-2xl/20 hover:scale-105 cursor-pointer transition duration-500 hover:bg-transparent hover:border-3 border-pink-900 ease-in-out"
        >
        {prompt}
        </motion.button>
      ))}  
    </motion.div>
  )
}


