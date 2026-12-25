import Markdown from 'react-markdown';

import ToolCall, { isToolPart } from './ToolCall';

const markdownComponents = {
  a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
};

export default function Message({ message }) {
  const parts = message.parts ?? [];
  const toolParts = parts.filter(isToolPart);
  const textParts = parts.filter((p) => p.type === 'text' && p.text);

  if (message.role === 'user') {
    return (
      <div className="msg user">
        <div className="bubble">
          {textParts.map((part, i) => (
            <p key={i}>{part.text}</p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="msg assistant">
      <img className="avatar" src="/earth-open.png" alt="" width="26" height="26" />
      <div className="msg-body">
        {toolParts.length > 0 && (
          <div className="tools">
            {toolParts.map((part, i) => (
              <ToolCall key={i} part={part} />
            ))}
          </div>
        )}
        {textParts.length > 0 && (
          <div className="bubble">
            {textParts.map((part, i) => (
              <Markdown key={i} components={markdownComponents}>
                {part.text}
              </Markdown>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
