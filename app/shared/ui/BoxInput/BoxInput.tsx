import React from "react";

export interface BoxInputProps {
  variant:
    | "empty"
    | "filled"
    | "selected"
    | "error"
    | "disabled"
    | "uneditable";
  question: string;
  answer?: string;
  errorMessage?: string;
  showIcon?: boolean;
  className?: string;
}

export function BoxInput({
  variant = "empty",
  question,
  answer = "",
  errorMessage,
  showIcon = true,
  className = "",
}: BoxInputProps) {
  // 상태별 스타일 정의
  const getVariantStyles = () => {
    const baseStyles =
      "flex items-center gap-2 h-12 px-3.5 py-2.5 border border-solid transition-colors";

    switch (variant) {
      case "filled":
        return `${baseStyles} bg-white border-[#dbdbdb]`;
      case "selected":
        return `${baseStyles} bg-white border-[#222]`;
      case "error":
        return `${baseStyles} bg-white border-[#ef4444]`;
      case "disabled":
        return `${baseStyles} bg-[#f5f5f5] border-[#dbdbdb] cursor-not-allowed pointer-events-none`;
      case "uneditable":
        return `${baseStyles} bg-white border-[#dbdbdb] cursor-default pointer-events-none`;
      case "empty":
      default:
        return `${baseStyles} bg-white border-[#dbdbdb]`;
    }
  };

  // SearchIcon SVG
  const SearchIcon = () => (
    <svg
      className="w-3.5 h-3.5 shrink-0"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.5 5.5C2.5 3.84315 3.84315 2.5 5.5 2.5C7.15685 2.5 8.5 3.84315 8.5 5.5C8.5 7.15685 7.15685 8.5 5.5 8.5C3.84315 8.5 2.5 7.15685 2.5 5.5Z"
        stroke="#222"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 7.5L11.5 11.5"
        stroke="#222"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      <div className={getVariantStyles()}>
        {variant === "filled" ? (
          <div className="flex flex-col gap-0.5 flex-1 min-w-0">
            <p className="text-[10px] leading-[1] text-[#7d8487]">{question}</p>
            <p className="text-[14px] leading-[1] text-[#222]">{answer}</p>
          </div>
        ) : (
          <p className="text-[14px] leading-[1] text-[#7d8487] flex-1 min-w-0">
            {variant === "uneditable" && answer ? answer : question}
          </p>
        )}

        {showIcon && (
          <div className="flex items-center justify-center">
            <SearchIcon />
          </div>
        )}
      </div>

      {variant === "error" && errorMessage && (
        <p className="text-[12px] leading-[1.5] text-[#ef4444] px-3.5">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
