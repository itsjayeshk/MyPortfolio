import type { TimelineItem } from "@/types";

export default function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <div>
      {items.map((t) => (
        <div key={t.id} className="tl-r">
          <div className="tl-d">
            {t.when}
            <div className="tag" style={{ marginTop: 6 }}>
              {t.category}
            </div>
          </div>
          <div className="tl-m">
            <b>{t.title}</b>
            <span>{t.org}</span>
            {t.note && <span>{t.note}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
