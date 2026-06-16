import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

export const Markdown: React.FC<{ children: string }> = ({ children }) => {
  // Map heading levels to smaller sizes so imported docs' H1/H2 don't dominate the card layout
  // slugify function must match the TOC generator in MethodDetailPage
  const slugify = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');

  const headingWithId = (Tag: any, className: string) => ({ node, ...props }: any) => {
    // derive plain text from children for stable slug
    const getText = (c: any): string => {
      if (c == null) return '';
      if (typeof c === 'string') return c;
      if (Array.isArray(c)) return c.map(getText).join('');
      if (typeof c === 'object' && c.props && c.props.children) return getText(c.props.children);
      return String(c);
    };
    const text = getText(props.children);
    const id = slugify(text || '');
    return <Tag id={id} className={className} {...props} />;
  };

  const components = {
    h1: headingWithId('h3', 'text-lg font-semibold'),
    h2: headingWithId('h4', 'text-md font-semibold'),
    h3: headingWithId('h5', 'text-sm font-semibold'),
  } as any;

  return (
    <ReactMarkdown
      components={components}
      rehypePlugins={[rehypeRaw, rehypeSanitize, rehypeHighlight]}
      remarkPlugins={[remarkGfm]}
    >
      {children}
    </ReactMarkdown>
  );
};

export default Markdown;
