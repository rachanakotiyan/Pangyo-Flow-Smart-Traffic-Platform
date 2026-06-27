type Props = {
  title: string;
  value: string;
};

export default function StatCard({
  title,
  value,
}: Props) {
  return (
    <div className="
      bg-[#23253b]
      rounded-3xl
      p-6
      shadow-lg
      border border-[#34385e]
    ">

      <h3 className="text-gray-400 text-sm">
        {title}
      </h3>

      <h2 className="text-3xl font-bold mt-3">
        {value}
      </h2>

    </div>
  );
}