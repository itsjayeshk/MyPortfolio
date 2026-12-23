"use client";
import { useEffect, useId, useState } from "react";
import type { Field } from "./schemas";

type Obj = Record<string, unknown>;

const parseLines = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean);

function LinesInput({ id, value, rows, onChange }: { id: string; value: string[]; rows?: number; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join("\n"));
  useEffect(() => {
    if (value.join("\n") !== parseLines(text).join("\n")) setText(value.join("\n"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <textarea
      id={id}
      className="adm-in"
      rows={rows ?? 4}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseLines(e.target.value));
      }}
    />
  );
}

export function FieldRow({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  if (field.type === "bool") {
    return (
      <label className="adm-check">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        <span>{field.label}</span>
        {field.hint && <small>{field.hint}</small>}
      </label>
    );
  }
  if (field.type === "group") {
    const v = (value ?? {}) as Obj;
    return (
      <fieldset className="adm-group">
        <legend>{field.label}</legend>
        <Fields fields={field.fields} value={v} onChange={onChange as (v: Obj) => void} />
      </fieldset>
    );
  }
  if (field.type === "list") {
    const items = (Array.isArray(value) ? value : []) as Obj[];
    return (
      <div className="adm-sub">
        <span className="lbl">{field.label}</span>
        {items.map((it, i) => (
          <div key={i} className="adm-subitem">
            <Fields fields={field.fields} value={it} onChange={(n) => onChange(items.map((x, j) => (j === i ? n : x)))} />
            <button type="button" className="adm-link" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              Remove this {field.noun}
            </button>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...items, field.blank()])}>
          + Add {field.noun}
        </button>
      </div>
    );
  }
  return (
    <div className="adm-field">
      <label htmlFor={id}>{field.label}</label>
      {field.type === "lines" ? (
        <LinesInput id={id} value={Array.isArray(value) ? (value as string[]) : []} rows={field.rows} onChange={onChange} />
      ) : field.type === "textarea" ? (
        <textarea id={id} className="adm-in" rows={field.rows ?? 3} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
      ) : field.type === "select" ? (
        <select id={id} className="adm-in" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : field.type === "number" ? (
        <input id={id} className="adm-in" type="number" min={0} value={(value as number) ?? 0} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
      ) : (
        <input id={id} className="adm-in" type={field.type === "date" ? "date" : "text"} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
      )}
      {"hint" in field && field.hint && <small>{field.hint}</small>}
    </div>
  );
}

export function Fields({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <>
      {fields
        .filter((f) => !("hidden" in f && f.hidden))
        .map((f) => (
          <FieldRow key={f.k} field={f} value={value?.[f.k]} onChange={(v) => onChange({ ...value, [f.k]: v })} />
        ))}
    </>
  );
}
