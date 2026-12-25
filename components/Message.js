import Markdown from 'react-markdown';

import ToolCall, { isToolPart } from './ToolCall';

const PHOTO_PREFIX = 'https://epic.gsfc.nasa.gov/archive/';

/** Image URLs that get_earth_photo returned in this message. */
function photoUrls(toolParts) {
  const urls = new Set();
  for (const part of toolParts) {
    if (part.state !== 'output-available') continue;
    for (const [url] of JSON.stringify(part.output ?? '').matchAll(/https:\/\/epic\.gsfc\.nasa\.gov\/archive\/[\w/.-]+/g)) {
      urls.add(url);
    }
  }
  return urls;
}

// Replies are model output, and the model sometimes makes up image addresses.
// An image is only shown if a tool returned exactly that URL; otherwise its alt
// text is dropped as well, because it would describe a photo nobody took.
const markdownComponents = (photos) => ({
  a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
  img: ({ src, alt }) =>
    typeof src === 'string' && src.startsWith(PHOTO_PREFIX) && photos.has(src) ? (
      <img className="earth-photo" src={src} alt={alt || 'Earth seen from space'} width="1080" height="1080" />
    ) : (
      <em>(photo not available)</em>
    ),
});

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

  const components = markdownComponents(photoUrls(toolParts));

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
              <Markdown key={i} components={components}>
                {part.text}
              </Markdown>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
