import mongoose,{Schema,Document,Model} from "mongoose";

interface IChat extends Document{
    userId : mongoose.Types.ObjectId,
    title : string,
    messages: mongoose.Types.ObjectId[]
}

const chatSchema = new Schema({
    userId : {
        type : mongoose.Types.ObjectId,
        ref : "User"
    },
    title : {
        type : String,
        required : true,
        default : "New Chat"
    },
    messages : [{
        type : mongoose.Types.ObjectId,
        ref : "Message"
    }]
},{timestamps : true})

export const Chat: Model<IChat> =  mongoose.models.Chat || mongoose.model<IChat>("Chat", chatSchema);