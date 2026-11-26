import { warnaMatch } from "../utils/skillMatch";

interface MatchBadgeProps {
  percent: number;
}

export function MatchBadge({ percent }: MatchBadgeProps) {
  return <span className={`badge match ${warnaMatch(percent)}`}>{percent}% Match</span>;
}
