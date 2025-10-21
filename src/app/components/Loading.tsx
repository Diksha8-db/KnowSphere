export default function Loading() {
    return (
      <div className="flex gap-2 items-center justify-center">
        <div
        className="h-3 w-3 rounded-full bg-pink-500 animate-pulse"
        ></div>
        <div
        className="h-4 w-4 rounded-full bg-pink-600 animate-pulse"
        ></div>
        <div
        className="h-5 w-5 rounded-full bg-pink-700 animate-pulse"
        ></div>
        <div
        className="h-6 w-6 rounded-full bg-pink-800 animate-pulse"
        ></div>
      </div>
    );
  }
  