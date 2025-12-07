import { MessageCircle, User } from "lucide-react"
import ReactMarkdown from "react-markdown"

interface ChatMessageProps {
  message: string
  sender: "user" | "ai"
  timestamp: Date
  isLoading?: boolean
}

export default function ChatMessage({ message, sender, timestamp, isLoading }: ChatMessageProps) {
  const isUser = sender === "user"
  
  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
          <MessageCircle className="w-4 h-4 text-indigo-600" />
        </div>
      )}
      
      <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl ${
            isUser
              ? "bg-indigo-600 text-white rounded-br-sm"
              : "bg-slate-100 text-slate-900 rounded-bl-sm"
          }`}
        >
          {isLoading ? (
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
            </div>
          ) : (
            <div className={`text-sm leading-relaxed ${isUser ? "markdown-user" : "markdown-ai"}`}>
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
                  strong: ({ children }) => <strong className={isUser ? "font-bold" : "font-bold text-slate-900"}>{children}</strong>,
                  ul: ({ children }) => <ul className="space-y-3 my-2" style={{ listStyle: 'none', padding: 0 }}>{children}</ul>,
                  ol: ({ children }) => <ol className="space-y-3 my-2" style={{ listStyle: 'none', padding: 0 }}>{children}</ol>,
                  li: ({ children }) => (
                    <li className="relative pl-5" style={{ display: 'block' }}>
                      <span 
                        className={`absolute left-0 top-0 ${isUser ? "text-indigo-200" : "text-slate-600"}`}
                        style={{ lineHeight: 'inherit' }}
                      >
                        •
                      </span>
                      <div className="inline">{children}</div>
                    </li>
                  ),
                  code: ({ children }) => (
                    <code className={`px-1 py-0.5 rounded text-xs ${
                      isUser ? "bg-indigo-700" : "bg-slate-200"
                    }`}>
                      {children}
                    </code>
                  ),
                  a: ({ href, children }) => (
                    <a 
                      href={href} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className={`underline ${isUser ? "hover:text-indigo-200" : "hover:text-indigo-600"}`}
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {message}
              </ReactMarkdown>
            </div>
          )}
        </div>
        <span className="text-xs text-slate-500 mt-1">
          {timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
      
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-white" />
        </div>
      )}
    </div>
  )
}