import mongoose, { Model, Schema, Document } from "mongoose";

interface IMessage extends Document{
  chatId : mongoose.Types.ObjectId,
  content : string,
  role : string
}

const messageSchema = new Schema(
  {
    chatId: {
      type: mongoose.Types.ObjectId,
      ref: "Chat",
      required: true,
    },
    content : {
        type : String,
        required : true
    },
    role : {
        type : String,
        enum : ["user", "assistant"],
        required : true
    }
  },
  { timestamps: true }
);

export const Message:Model<IMessage> =
  mongoose.models.Message || mongoose.model<IMessage>("Message", messageSchema);
