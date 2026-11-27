export default function Chips({ items }: { items: string[] }) {
  return (
    <div className="chips">
      {items.map((i) => (
        <span key={i} className="chip">
          {i}
        </span>
      ))}
    </div>
  );
}
