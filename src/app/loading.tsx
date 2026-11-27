export default function Loading() {
  return (
    <div className="wrap boot" role="status" aria-live="polite">
      <span className="dm" style={{ fontSize: 48 }}>
        LOADING
      </span>
      <span className="typing" aria-hidden>
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
