import { User } from "@/models/userModel";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken";
import { NextResponse} from "next/server";
import connectDB from "@/dbConfig/connectDB";
import { cookies } from "next/headers";

// db connection
connectDB();

export async function POST(request: Request){
    try {
        const {fullName, email, password} = await request.json()

        if(!fullName || !email || !password){
            throw new Error("All fields are required!")
        }

        const existingUser = await User.findOne({ email: email });
        if(existingUser){
            return NextResponse.json({
                message : "User already registered",
                success : false
            },{status : 404})
        }

        // encrypting the password
        const hashedPassword = await bcrypt.hash(password,10);

        const newUser = new User({
            fullName: fullName,
            email : email,
            password : hashedPassword
        })

        await newUser.save();
        const token = jwt.sign(
            {id : newUser._id, email : newUser.email},
             process.env.JWT_TOKEN_SECRET, 
            {expiresIn: '2d'}
        );
        
        const cookieStore = await cookies();
        cookieStore.set("token",token, {
            httpOnly:true,
            maxAge : 24*60*60*2 // 2days
        });

        return NextResponse
                .json({
                    message : "User registered successfully!",
                    success : true,
                    data : {
                        fullName : newUser.fullName,
                        email : newUser.email
                    }
                    },{status : 200})
    } 
    catch (error) {
        console.log("Error registering user : ", error);
        return NextResponse.json({
            message : "Error regitsering user!",
            success : false
        },{status : 500})
    }
}