import EyeFill from "@icons/eye-fill.svg?react";
import EyeSlashFill from "@icons/eye-slash-fill.svg?react";
import { twMerge } from "tailwind-merge";
import { Hr, PlaytestScoresStars } from "@/components";
import { SCORE, TEXT } from "@/constants";
import { useApp } from "@/context";

const Report = ({ id, text, score, isPlayed }) => {
  const { showPlaytestNames, isMobile } = useApp();
  const maxLength = isMobile ? 15 : 30;

  return (
    <div className="flex flex-col gap-2 sm:gap-3">
      <div className="flex h-6 w-full items-center justify-between">
        <div
          title={id}
          className="text-fgName dark:text-fgNameDark print:dark:text-fgName print:max-w-[150px] print:overflow-hidden print:text-ellipsis"
        >
          {showPlaytestNames && (
            <>
              {id.substring(0, maxLength)}
              {id.length > maxLength && "…"}
            </>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 sm:gap-4">
          <PlaytestScoresStars value={score} isSmall disabled />
          <div
            className={isPlayed ? "print:text-fgPrimary" : "text-fgRed dark:text-fgRedDark"}
            title={`Was ${isPlayed ? "" : "not "}seen in play`}
          >
            {isPlayed ? <EyeFill /> : <EyeSlashFill />}
          </div>
        </div>
      </div>
      {text && (
        <div className="print:dark:text-fgPrimary">
          {text.split("\n").map((line, idx) => (
            <div key={idx}>{line}</div>
          ))}
        </div>
      )}
    </div>
  );
};

const PlaytestReportEntry = ({ value }) => {
  const { showEmptyReports, username } = useApp();

  return (
    <div className="flex basis-full flex-col gap-4">
      {Object.keys(value)
        .sort((a, b) => value[a][TEXT] < value[b][TEXT])
        .sort((a, b) => value[a][SCORE] < value[b][SCORE])
        .filter((id) => showEmptyReports || value[id][TEXT].trim())
        .map((id) => {
          return (
            <div
              key={id}
              className={twMerge(
                "group flex flex-col gap-2 sm:gap-3",
                username === id && "hidden print:flex",
              )}
            >
              <Report
                id={id}
                text={value[id][TEXT]}
                score={value[id][SCORE]}
                isPlayed={value[id].isPlayed}
              />
              <Hr className="group-last:hidden" />
            </div>
          );
        })}
    </div>
  );
};

export default PlaytestReportEntry;
