import { Sparkles } from "lucide-react";

export default function Header({ badgeText, title, subtitle }) {
  return (
    <div className="text-center mb-9">
      {title && (
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900">
          {title}
        </h1>
      )}
      {subtitle && (
        <p className="text-stone-600 text-sm sm:text-base mt-2 max-w-md mx-auto font-medium">
          {subtitle}
        </p>
      )}
    </div>
  );
}
