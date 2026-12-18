"use client";

import { useEffect } from "react";

export default function ReferenceScreen({ bodyClass = "", interactions = [], styles = "", fonts = [], children }) {
  useEffect(() => {
    const scripts = interactions.map((source) => {
      const script = document.createElement("script");
      script.textContent = source;
      document.body.appendChild(script);
      return script;
    });

    return () => scripts.forEach((script) => script.remove());
  }, [interactions]);

  return (
    <>
      {fonts.map((href) => <link key={href} rel="stylesheet" href={href} />)}
      <div className={`reference-page ${bodyClass}`}>
        {children}
        {styles && <style>{styles}</style>}
      </div>
    </>
  );
}
