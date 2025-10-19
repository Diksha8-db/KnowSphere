import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(){
    try {
        const cookieStore = await cookies();

        const tokenData = cookieStore.get("token");

        if(!tokenData){
            return NextResponse.json({
                message : "No token data found",
                success : false
            })
        }

        cookieStore.delete("token");

        return NextResponse.json({
            message : "Logged out successfully!",
            success : true
        },{status : 200})
    } 
    catch (error) {
        console.log("Logging out error : ", error);
        return NextResponse.json({
            message : "Error logging out!",
            success : false
        },{status : 500})
    }
}