type Props = {
  title: string;
  value: string;
  note?: string;
};

export default function StatCard({
  title,
  value,
  note,
}: Props) {
  return (
    <div className="metric-card">
      <p className="metric-label">{title}</p>
      <p className="metric-value">{value}</p>
      {note && <p className="metric-note">{note}</p>}
    </div>
  );
}