import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
export default function Markdown({
  value,
  privateText = false,
}: {
  value: string;
  privateText?: boolean;
}) {
  return (
    <ReactMarkdown
      skipHtml
      remarkPlugins={[remarkGfm]}
      components={{
        img: ({ alt }) => <span>{alt}</span>,
        a: ({ href, children }) =>
          privateText ? (
            <span>{children}</span>
          ) : (
            <a href={href} rel="noreferrer">
              {children}
            </a>
          ),
        table: ({ children }) => (
          <div className="table-wrap">
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {value}
    </ReactMarkdown>
  );
}
