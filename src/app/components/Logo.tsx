"use client"

import { Bot } from "lucide-react"

export default function Logo(){
    return(
        <div>
            <div
            className="flex gap-2 justify-center items-center"
            >
                <Bot className="text-pink-600 h-10 w-10"/>
                <h1 className="text-[22px] font-semibold text-white">KnowSphere</h1>
            </div>
        </div>
    )
}

// # Primary (Deep Pink/Maroon): #C22972
// # Accent (Vibrant Dark Pink): #A01258
// # Secondary (Dark Maroon): #422634
// # Background (Almost Black): #121212
// # Foreground (Light Gray): #F4F1F2
// # Border/Input (Dark Maroon): #3D2633
// # Muted (Muted Dark): #261A21
// # Destructive (Red): #E63946