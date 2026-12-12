import { Children, type ReactNode } from "react";
import Image from "next/image";

export function Wordmark({ lightBackground = false }: { lightBackground?: boolean }) {
  return (
    <Image
      className="wordmark"
      src={lightBackground ? "/brand/dan-logo.png" : "/brand/dan-logo-dark.png"}
      width={173}
      height={72}
      sizes="76px"
      alt="DAN Services"
    />
  );
}

export function Title({
  children,
  page = false,
}: {
  children: ReactNode;
  page?: boolean;
}) {
  const Tag = page ? "h1" : "h2";
  return (
    <Tag className="display" data-reveal>
      {Children.map(children, (line, i) => (
        <span className="mask">
          <span style={{ animationDelay: i * 115 + "ms" }}>{line} </span>
        </span>
      ))}
    </Tag>
  );
}

export function Label({
  index,
  children,
}: {
  index: string;
  children: ReactNode;
}) {
  return (
    <p className="eyebrow">
      <i>{index}</i>
      {children}
    </p>
  );
}

export function Snow() {
  return (
    <div className="snow" aria-hidden="true" data-ambient>
      {Array.from({ length: 64 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 61.803) % 100) + "%",
            width: 1 + (i % 4) + "px",
            opacity: 0.24 + ((i * 13) % 52) / 100,
            animationDelay: -((i * 17.47) % 26) + "s",
            animationDuration: 12 + ((i * 7) % 17) + "s",
          }}
        />
      ))}
    </div>
  );
}
