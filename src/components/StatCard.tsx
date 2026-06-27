type Props = {
  title: string;
  value: string;
};

export default function StatCard({
  title,
  value,
}: Props) {
  return (
    <div
      className="
      bg-[#F7F7F9]
      rounded-3xl
      p-6
      shadow-md
      border border-[#D8D8E0]
      "
    >
      <h3 className="text-gray-500 text-sm">
        {title}
      </h3>

      <h2 className="text-4xl font-bold mt-4 text-[#1F1F2E]">
        {value}
      </h2>
    </div>
  );
}