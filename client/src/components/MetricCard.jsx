export function MetricCard({ label, value, tone = "brand" }) {
  const tones = {
    brand: "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-100",
    coral: "bg-orange-50 text-orange-800 dark:bg-orange-950 dark:text-orange-100",
    blue: "bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-100"
  };

  return (
    <div className={`rounded-lg p-5 shadow-soft ${tones[tone]}`}>
      <p className="text-sm opacity-75">{label}</p>
      <strong className="mt-2 block text-3xl">{value}</strong>
    </div>
  );
}
