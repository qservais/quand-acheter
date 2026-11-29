// Logotype original, construit sur un cercle et une hampe. La queue du q descend en marches, comme un prix qui baisse.
const B = (x: number) => `M${x + 42} 42A21 21 0 1 1 ${x} 42A21 21 0 1 1 ${x + 42} 42Z`;
export const Q = `${B(8)}M50 21V66H62V82H74`;
const U = "M84 21V44A19 19 0 0 0 122 44M122 21V63", A = `${B(142)}M184 21V63`, N = "M204 63V21M204 40A19 19 0 0 1 242 40V63", D = `${B(262)}M304 0V63`;
const A2 = `${B(334)}M376 21V63`, C = "M434 28.500A21 21 0 1 0 434 55.500", H = "M454 0V63M454 40A19 19 0 0 1 492 40V63", E = "M512 44H553A21 21 0 1 0 547 56.500", T = "M580 4V48A15 15 0 0 0 597 63M567 23H597", E2 = "M610 44H651A21 21 0 1 0 645 56.500", R = "M670 63V21M670 42A20 20 0 0 1 692 22.500";
const line = { fill: "none", strokeWidth: 13, strokeLinecap: "butt" as const, strokeLinejoin: "miter" as const };
export function Wordmark({ className }: { className?: string }) {
  return (<svg className={className} viewBox="0 -6 702 96" role="img" aria-label="quandacheter">
    <g {...line} className="wm-1">{[Q, U, A, N, D].map((d) => <path key={d} d={d} />)}</g>
    <g {...line} className="wm-2">{[A2, C, H, E, T, E2, R].map((d) => <path key={d} d={d} />)}</g>
  </svg>);
}
export default function Logo() { return <Wordmark className="logo" />; }
