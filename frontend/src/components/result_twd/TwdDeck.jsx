import cardtypeSortedFull from "@/assets/data/cardtypeSortedFull.json";
import {
  Hr,
  PdaResultDescription,
  ResultLibraryTypeImage,
  TdaResultDescription,
  TwdResultCryptTable,
  TwdResultDescription,
  TwdResultLibraryByTypeTable,
  TwdResultLibraryKeyCardsTable,
  TwdResultTags,
} from "@/components";
import { FINALIST, CARDS, CRYPT, LIBRARY, TAGS } from "@/constants";
import { useApp } from "@/context";
import { useDeckLibrary } from "@/hooks";
import { parseDeck } from "@/utils";

const TwdDeck = ({ deck, inPda, inTda }) => {
  const { cryptCardBase, libraryCardBase, isNarrow } = useApp();
  const { [CRYPT]: crypt, [LIBRARY]: library } = inTda
    ? deck
    : parseDeck(cryptCardBase, libraryCardBase, deck?.[CARDS]);
  const parsedDeck = { ...deck, [CRYPT]: crypt, [LIBRARY]: library };
  delete parsedDeck[CARDS];
  const { libraryByTypeTotal } = useDeckLibrary(library);

  return (
    <div className="group flex flex-col gap-6">
      <div className="flex max-lg:flex-col sm:gap-2">
        <div className="basis-full lg:basis-1/4">
          {inPda ? (
            <PdaResultDescription deck={parsedDeck} />
          ) : inTda ? (
            <TdaResultDescription deck={parsedDeck} />
          ) : (
            <TwdResultDescription deck={parsedDeck} />
          )}
          <div className="flex items-center max-sm:px-2 md:hidden">
            <div className="basis-4/9">
              <TwdResultTags tags={parsedDeck[TAGS]} />
            </div>
            <div className="basis-5/9">
              {cardtypeSortedFull
                .filter((t) => libraryByTypeTotal[t])
                .map((i) => (
                  <div key={i} className="inline-block pr-2.5 whitespace-nowrap">
                    <div className="flex items-center gap-0.5">
                      <ResultLibraryTypeImage value={i} />
                      <div className="flex">{libraryByTypeTotal[i]}</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
        <div className="flex basis-full gap-2 lg:basis-3/4">
          <div className="basis-1/2 md:basis-1/3">
            <TwdResultCryptTable crypt={crypt} />
          </div>
          <div className="flex basis-1/2 gap-2 md:basis-2/3">
            <div className="basis-4/9 max-md:hidden">
              <TwdResultLibraryByTypeTable library={library} />
            </div>
            <div className="basis-5/9 max-md:basis-full">
              <TwdResultLibraryKeyCardsTable withHeader={isNarrow} library={library} />
            </div>
          </div>
        </div>
      </div>
      <div className="group-last:hidden">
        <Hr isThick />
      </div>
    </div>
  );
};

export default TwdDeck;
