export default function ChatBubble({ message }) {
    console.log("message in chat bubble", message);
    const { content, role } = message;
  
    const bubbleStyle =
      role === "user"
        ? "bg-pink-900 text-white ml-2" 
        : "bg-pink-300 text-black mr-2"; 
    return (
      <div className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}>
        <div
          className={`${bubbleStyle} p-3 m-2 rounded-xl border-none shadow-2xl text-left max-w-xs`}
          style={{ wordWrap: "break-word" }}
        >
          {content}
        </div>
      </div>
    );
  }
  