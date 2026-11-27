export default function PageHead({ label, title, lead }: { label: string; title: string; lead?: string }) {
  return (
    <div className="page-head">
      <span className="lbl">{label}</span>
      <h1 className="dm page-title">{title}</h1>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}
