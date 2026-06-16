// client/app/components/chat.tsx
'use client'

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import * as React from 'react';
// Import Clerk authentication components right into the workspace
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

interface IMessage {
    role: 'assistant' | 'user';
    content?: string;
}

const ChatComponent: React.FC = () => {
    const [message, setMessage] = React.useState<string>('');
    const [messages, setMessages] = React.useState<IMessage[]>([]);
    const [isLoading, setIsLoading] = React.useState<boolean>(false);
    const chatEndRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSendChatMessage = async () => {
        if (!message.trim()) return;

        const userQueryText = message;
        setMessages((prev) => [...prev, { role: 'user', content: userQueryText }]);
        setMessage('');
        setIsLoading(true);

        try {
            const res = await fetch(`http://localhost:8000/chat?query=${encodeURIComponent(userQueryText)}`);
            const data = await res.json();
            if (data.reply) {
                setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
            }
        } catch (error) {
            console.error("Network error:", error);
            setMessages((prev) => [...prev, { role: 'assistant', content: "Failed to grab response." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full w-full overflow-hidden bg-background">
            {/* STATIC HEADER - Auth actions live beautifully right here */}
            <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-background shrink-0 z-10">
                <div className="flex items-center gap-x-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        RAG Workspace Session
                    </span>
                </div>

                {/* Clerk Auth Actions integrated seamlessly into your interface */}
                <div className="flex items-center gap-x-3">
                    <Show when="signed-out">
                        <SignInButton mode="modal">
                            <button className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                                Sign In
                            </button>
                        </SignInButton>
                        <SignUpButton mode="modal">
                            <button className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity shadow-xs">
                                Sign Up
                            </button>
                        </SignUpButton>
                    </Show>
                    <Show when="signed-in">
                        <UserButton />
                    </Show>
                </div>
            </header>

            {/* Scrollable Conversation Stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-3">
                        <div className="text-2xl p-3 bg-secondary rounded-2xl text-secondary-foreground">📂</div>
                        <h3 className="font-medium text-sm text-foreground">No Active Conversation</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Drop a data document inside the upload panel. Your queries will automatically reference the contents using embeddings.
                        </p>
                    </div>
                ) : (
                    messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`p-3.5 rounded-2xl max-w-[70%] text-sm leading-relaxed shadow-xs ${msg.role === 'user'
                                ? 'bg-primary text-primary-foreground rounded-tr-none'
                                : 'bg-secondary text-secondary-foreground border border-border/40 rounded-tl-none'
                                }`}>
                                {msg.content}
                            </div>
                        </div>
                    ))
                )}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-secondary text-muted-foreground p-3.5 rounded-2xl rounded-tl-none text-xs flex items-center gap-x-1.5 border border-border/40">
                            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce"></span>
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Static Input Container */}
            <div className="p-4 bg-background border-t border-border shrink-0">
                <div className="max-w-2xl mx-auto flex items-center gap-x-2 bg-card border border-input p-1.5 rounded-xl shadow-xs">
                    <Input
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Search document structure or ask questions..."
                        className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent h-9 text-sm shadow-none"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendChatMessage();
                            }
                        }}
                    />
                    <Button
                        onClick={handleSendChatMessage}
                        disabled={!message.trim() || isLoading}
                        className="h-8 px-4 bg-primary text-primary-foreground rounded-lg hover:opacity-90 font-medium text-xs transition-opacity shrink-0"
                    >
                        Send
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ChatComponent;