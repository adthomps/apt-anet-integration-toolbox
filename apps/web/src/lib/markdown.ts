import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import rehypeHighlight from 'rehype-highlight';

export const Markdown: React.FC<{ children: string }> = ({ children }) => {
  return React.createElement(ReactMarkdown, { rehypePlugins: [rehypeRaw, rehypeSanitize, rehypeHighlight] }, children);
};

export default Markdown;
