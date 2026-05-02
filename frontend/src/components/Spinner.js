export default function Spinner({ className = "" }) {
  return <span className={`spinner ${className}`.trim()} aria-hidden="true" />;
}
