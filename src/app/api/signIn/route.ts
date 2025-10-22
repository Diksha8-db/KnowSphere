import { User } from "@/models/userModel";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken";
import { NextResponse} from "next/server";
import connectDB from "@/dbConfig/connectDB";
import { cookies } from "next/headers";

// db connection
await connectDB();

export async function POST(request:Request){
    try {
        const {email, password} = await request.json()
        console.log(email)
        console.log(password)

        if(!email || !password){
            throw new Error("All fields are required!")
        }

        const existingUser = await User.findOne({ email: email });
        if(!existingUser){
            return NextResponse.json({
                message : "User not found",
                success : false
            },{status : 404})
        }

        console.log(existingUser)

        // checking the password
        const isPasswordValid = await bcrypt.compare(password,existingUser.password);
        if(!isPasswordValid){
            throw new Error("Invalid credentials!")
        }

        const token = jwt.sign(
            {id : existingUser._id, email : existingUser.email},
             process.env.JWT_TOKEN_SECRET, 
            {expiresIn: '2d'}
        );

        console.log(token)
        
        const cookieStore = await cookies();
        cookieStore.set("token",token, {
            httpOnly:true,
            maxAge : 24*60*60*2 // 2days
        });

        return NextResponse.json({
            message : "User logged in successfully!",
            success : true,
            data : {
                fullName : existingUser.fullName,
                email : existingUser.email
            }
        },{status : 200})
    } 
    catch (error) {
        console.log("Error logging user : ", error);
        return NextResponse.json({
            message : "Error logging user!",
            success : false
        },{status : 500})
    }
}