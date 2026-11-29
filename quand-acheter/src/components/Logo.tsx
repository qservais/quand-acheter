// Logo original : un Q dont la queue est une courbe de prix qui descend.
export function Mark({ size = 30 }: { size?: number }) {
  return (<svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="29" cy="29" r="21" fill="none" stroke="currentColor" strokeWidth="8" />
    <path d="M28 30H38V44H54V58" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
  </svg>);
}
export default function Logo() {
  return <span className="logo"><Mark /><span>quandacheter</span></span>;
}
