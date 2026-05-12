interface StatusMessageProps {
  title: string;
  description: string;
  tone?: "neutral" | "error";
}

export function StatusMessage({ title, description, tone = "neutral" }: StatusMessageProps) {
  const toneStyles =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-slate-200 bg-white text-slate-600";

  return (
    <div className={`rounded-xl border p-6 ${toneStyles}`}>
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm">{description}</p>
    </div>
  );
}
