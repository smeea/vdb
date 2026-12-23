import CalendarEvent from "@icons/calendar-event.svg?react";
import GeoAltFill from "@icons/geo-alt-fill.svg?react";
import PersonFill from "@icons/person-fill.svg?react";
import TagFill from "@icons/tag-fill.svg?react";
import TrophyFill from "@icons/trophy-fill.svg?react";
import { Link, useNavigate } from "react-router";
import { TwdResultDescriptionTextTr, TwdResultTags } from "@/components";
import { LINK, AUTHOR, CREATION_DATE, DECKID, EVENT, LOCATION, NAME, TAGS, TWD } from "@/constants";
import { clearSearchForm, searchTwdForm, useApp } from "@/context";

const TwdResultDescriptionText = ({ deck }) => {
  const { isNarrow, isMobile } = useApp();
  const navigate = useNavigate();

  const handleClick = (target, value) => {
    clearSearchForm(TWD);
    const finalValue = target === LOCATION ? { city: value } : value;

    searchTwdForm[target] = finalValue;
    navigate(`/twd?q=${encodeURIComponent(JSON.stringify({ [target]: finalValue }))}`);
  };

  return (
    <>
      <table>
        <tbody>
          <TwdResultDescriptionTextTr
            iconed={isMobile}
            title={isMobile ? <CalendarEvent /> : "Date:"}
          >
            {deck[CREATION_DATE]}
          </TwdResultDescriptionTextTr>
          <TwdResultDescriptionTextTr
            iconed={isMobile}
            title={isMobile ? <TrophyFill /> : "Event:"}
          >
            <Link
              target="_blank"
              rel="noreferrer"
              to={deck[LINK]}
            >
              {deck[EVENT]}
            </Link>
          </TwdResultDescriptionTextTr>
          <TwdResultDescriptionTextTr
            iconed={isMobile}
            title={isMobile ? <GeoAltFill /> : "Place:"}
          >
            <div
              className="text-fgSecondary dark:text-fgSecondaryDark hover:underline"
              onClick={() => handleClick(LOCATION, deck[LOCATION])}
            >
              {deck[LOCATION]}
            </div>
          </TwdResultDescriptionTextTr>
          <TwdResultDescriptionTextTr
            iconed={isMobile}
            title={isMobile ? <PersonFill /> : "Player:"}
          >
            <div
              className="text-fgSecondary dark:text-fgSecondaryDark hover:underline"
              onClick={() => handleClick(AUTHOR, deck[AUTHOR])}
            >
              {deck[AUTHOR]}
            </div>
          </TwdResultDescriptionTextTr>
          <TwdResultDescriptionTextTr iconed={isMobile} title={isMobile ? <TagFill /> : "Deck:"}>
            {deck[NAME]}
          </TwdResultDescriptionTextTr>
        </tbody>
      </table>
    <div className="max-md:hidden">
      <TwdResultTags tags={deck[TAGS]} />
    </div>
    </>
  );
};

export default TwdResultDescriptionText;
