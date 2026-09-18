import { cn } from "../utils/cn";

export type ProgrammeCardStatus = "live" | "upcoming" | "completed" | "scheduled";

export interface ProgrammeCardProps {
  time: string;
  title: string;
  speaker?: string | null;
  status?: ProgrammeCardStatus;
}

const statusLabels: Record<ProgrammeCardStatus, string> = {
  live: "● Live Now",
  upcoming: "Up Next",
  completed: "Completed",
  scheduled: "",
};

export function ProgrammeCard({ time, title, speaker, status = "scheduled" }: ProgrammeCardProps) {
  return (
    <article
      className={cn(
        "gah-programme-card",
        status === "live" && "gah-programme-card--live",
        status === "upcoming" && "gah-programme-card--upcoming",
      )}
    >
      <time className="gah-programme-card__time" dateTime={time}>
        {time}
      </time>
      <div>
        <h3 className="gah-programme-card__title">{title}</h3>
        {speaker && <p className="gah-programme-card__speaker">{speaker}</p>}
      </div>
      {status !== "scheduled" && statusLabels[status] && (
        <span className="gah-programme-card__status">{statusLabels[status]}</span>
      )}
    </article>
  );
}
