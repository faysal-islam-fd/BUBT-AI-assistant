import React from 'react';
import { Message } from '../types';

interface MessageListProps {
  messages: Message[];
}

const renderTextSegments = (line: string, keyPrefix: string) => {
  return line
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((segment, idx) => {
      if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
        return (
          <span key={`${keyPrefix}-bold-${idx}`} className="font-semibold text-current">
            {segment.slice(2, -2)}
          </span>
        );
      }
      return (
        <span key={`${keyPrefix}-text-${idx}`} className="text-current">
          {segment}
        </span>
      );
    });
};

const formatMessageContent = (text: string, baseKey: string) => {
  const lines = text.split('\n');
  const content: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length === 0) return;
    content.push(
      <ul
        key={`${baseKey}-list-${content.length}`}
        className="list-disc pl-5 space-y-1 text-sm leading-relaxed text-white/90"
      >
        {listBuffer.map((item, idx) => (
          <li key={`${baseKey}-li-${idx}`}>{renderTextSegments(item, `${baseKey}-li-${idx}`)}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      return;
    }

    if (/^[-*•]/.test(line)) {
      listBuffer.push(line.replace(/^[-*•]\s*/, ''));
      return;
    }

    flushList();
    content.push(
      <p key={`${baseKey}-p-${content.length}`} className="whitespace-pre-wrap break-words text-base leading-relaxed">
        {renderTextSegments(line, `${baseKey}-p-${content.length}`)}
      </p>
    );
  });

  flushList();
  return content;
};

const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  if (messages.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/20 p-6 text-center text-white/70 text-sm bg-white/5">
        <p className="font-semibold text-white">👋 Welcome to BUBT AI Assistant</p>
        <p className="mt-2">
          Ask anything about programs, tuition, policies, or campus support. I respond with insights from verified BUBT
          knowledge.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {messages.map((message) => {
        const isUser = message.isUser;
        const baseKey = `${message.id}`;

        return (
          <div
            key={message.id}
            className={`flex items-start gap-4 ${isUser ? 'flex-row-reverse text-right' : 'text-left'}`}
          >
            <div
              className={`h-11 w-11 rounded-2xl flex items-center justify-center text-[0.65rem] font-semibold uppercase tracking-[0.3em] shadow-lg ${
                isUser
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white border border-white/20'
              }`}
            >
              {isUser ? 'YOU' : 'AI'}
            </div>

            <div
              className={`max-w-[75%] rounded-3xl px-5 py-4 text-sm leading-relaxed shadow-xl ${
                isUser
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'bg-gradient-to-br from-sky-600/90 via-indigo-600/90 to-blue-700/90 text-white border border-white/20 shadow-sky-900/30'
              }`}
            >
              {!isUser && (
                <div className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.4em] text-emerald-200/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  BUBT AI • VERIFIED
                </div>
              )}

              <div className={`mt-2 space-y-3 ${isUser ? 'text-slate-800' : 'text-white'}`}>
                {formatMessageContent(message.text, baseKey)}
              </div>

              <p className={`text-xs mt-3 ${isUser ? 'text-slate-500' : 'text-white/70'}`}>
                {message.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MessageList;

