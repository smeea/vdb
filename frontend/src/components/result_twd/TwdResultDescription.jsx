import ForkKnife from "@icons/fork-knife.svg?react";
import TrophyFill from "@icons/trophy-fill.svg?react";
import {
  DeckCloneButton,
  TwdOpenDeckButton,
  TwdResultDescriptionPlayers,
  TwdResultDescriptionText,
} from "@/components";
import { DECKID, FINALIST, PLAYERS } from "@/constants";
import { useApp } from "@/context";

const TwdResultDescription = ({ deck }) => {
  const { username } = useApp();

  return (
    <div className="flex justify-between lg:flex-col lg:gap-2">
      <div>
        <div className="flex gap-1 py-1.5 max-lg:hidden">
          <div className="flex w-full">
            <TwdResultDescriptionPlayers players={deck[PLAYERS]} />
          </div>
          <div
            className="bg-bgSecondary dark:bg-darkGrayDark text-fgFourth dark:text-fgPrimaryDark m-0.5 flex min-w-[28px] items-center justify-center rounded"
            title={deck[FINALIST] ? "Finalist" : "Winner"}
          >
            {deck[FINALIST] ? (
              <ForkKnife width="17" height="17" viewBox="0 0 16 16" />
            ) : (
              <TrophyFill width="14" height="14" viewBox="0 0 16 16" />
            )}
          </div>
        </div>
        <TwdResultDescriptionText deck={deck} />
      </div>
      <div className="flex gap-2 max-lg:flex-col max-lg:p-1">
        <div className="flex gap-1 lg:hidden">
          <div className="flex w-full">
            <TwdResultDescriptionPlayers players={deck[PLAYERS]} />
          </div>
          <div
            className="bg-bgSecondary dark:bg-darkGrayDark text-fgFourth dark:text-fgPrimaryDark m-0.5 flex min-w-[28px] items-center justify-center rounded"
            title={deck[FINALIST] ? "Finalist" : "Winner"}
          >
            {deck[FINALIST] ? (
              <ForkKnife width="17" height="17" viewBox="0 0 16 16" />
            ) : (
              <TrophyFill width="14" height="14" viewBox="0 0 16 16" />
            )}
          </div>
        </div>
        <div className="flex justify-between gap-1 max-lg:flex-col lg:basis-full">
          <div className="basis-full">
            <TwdOpenDeckButton deckid={deck[DECKID]} />
          </div>
          {username && (
            <div className="basis-full">
              <DeckCloneButton deck={deck} inTwdPda />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TwdResultDescription;
