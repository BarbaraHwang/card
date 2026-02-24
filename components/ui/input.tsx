import * as React from "react";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className = "", type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={`flex min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-base ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [font-size:16px] ${className}`}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
