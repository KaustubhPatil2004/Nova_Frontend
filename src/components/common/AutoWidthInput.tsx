import React, { useRef, useEffect } from "react";

interface AutoWidthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const AutoWidthInput: React.FC<AutoWidthInputProps> = ({
  value,
  style,
  ...props
}) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (spanRef.current && inputRef.current) {
      spanRef.current.textContent = value ? String(value) : props.placeholder || "";
      const newWidth = spanRef.current.offsetWidth + 10; // 10px padding
      inputRef.current.style.width = `${newWidth}px`;
    }
  }, [value, props.placeholder]);

  return (
    <>
      <span
        ref={spanRef}
        style={{
          position: "absolute",
          visibility: "hidden",
          whiteSpace: "pre",
          fontFamily: "monospace",
          fontSize: "13px",
        }}
      />
    
      <input
        ref={inputRef}
        value={value}
        {...props}
        style={{
          ...style,
          flex: "1 1 auto",
        }}
      />
    </>
  );
};
