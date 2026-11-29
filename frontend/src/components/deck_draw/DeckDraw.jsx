import { useEffect, useState } from "react";
import { DeckDrawModal } from "@/components";
import { CRYPT, LIBRARY } from "@/constants";
import { useApp } from "@/context";
import { getCardsArray } from "@/utils";

const HAND = "hand";
const REST = "rest";
const DRAWED = "drawed";
const BURNED = "burned";

const DEFAULT_CRYPT_HAND = 4
const DEFAULT_LIBRARY_HAND = 7;

const getRandomInt = (max) => {
  return Math.floor(Math.random() * Math.floor(max));
};

const getRandomTransfers = () => {
  const t = [1, 2, 3, 4, 4];
  return t[getRandomInt(5)];
};

const DeckDraw = ({ deck, setShow }) => {
  const { setShowFloatingButtons } = useApp();
  const cryptList = getCardsArray(deck[CRYPT]);
  const libraryList = getCardsArray(deck[LIBRARY]);
  const [initialTransfers, setInitialTransfers] = useState(getRandomTransfers());

  const [cryptDraw, setCryptDraw] = useState({
    [HAND]: DEFAULT_CRYPT_HAND,
    [DRAWED]: [],
    [BURNED]: [],
    [REST]: [...Array(cryptList.length).keys()],
  });
  const restCrypt = cryptDraw[REST].map((i) => cryptList[i]);
  const drawedCrypt = cryptDraw[DRAWED].map((i) => cryptList[i]);
  const burnedCrypt = cryptDraw[BURNED].map((i) => cryptList[i]);

  const [libraryDraw, setLibraryDraw] = useState({
    [HAND]: DEFAULT_LIBRARY_HAND,
    [DRAWED]: [],
    [BURNED]: [],
    [REST]: [...Array(libraryList.length).keys()],
  });
  const restLibrary = libraryDraw[REST].map((i) => libraryList[i]);
  const drawedLibrary = libraryDraw[DRAWED].map((i) => libraryList[i]);
  const burnedLibrary = libraryDraw[BURNED].map((i) => libraryList[i]);

  const drawCards = (cards, quantity) => {
    const restArray = [...cards];
    const drawArray = [];
    for (let i = 0; i < quantity && restArray.length > 0; i++) {
      const randomId = getRandomInt(restArray.length);
      drawArray.push(restArray[randomId]);
      restArray.splice(randomId, 1);
    }
    return [drawArray, restArray];
  };

  const handleClose = () => {
    setShow(false);
    setShowFloatingButtons(true);
  };

  const handleReDrawCrypt = () => {
    setInitialTransfers(getRandomTransfers());
    const [drawed, rest] = drawCards([...Array(cryptList.length).keys()], DEFAULT_CRYPT_HAND);

    setCryptDraw({
      [HAND]: DEFAULT_CRYPT_HAND,
      [DRAWED]: drawed,
      [REST]: rest,
      [BURNED]: [],
    });
  };

  const handleReDrawLibrary = () => {
    const [drawed, rest] = drawCards([...Array(libraryList.length).keys()], DEFAULT_LIBRARY_HAND);

    setLibraryDraw({
      [HAND]: DEFAULT_LIBRARY_HAND,
      [DRAWED]: drawed,
      [REST]: rest,
      [BURNED]: [],
    });
  };

  const handleCryptHandSize = (q) => {
    setCryptDraw((prevState) => ({
      ...prevState,
      [HAND]: prevState[HAND] + q,
    }));
  };

  const handleLibraryHandSize = (q) => {
    setLibraryDraw((prevState) => ({
      ...prevState,
      [HAND]: prevState[HAND] + q,
    }));
  };

  const handleBurnCrypt = (index) => {
    setCryptDraw((prevState) => ({
      ...prevState,
      [HAND]: prevState[HAND] > 0 ? prevState[HAND] - 1 : prevState[HAND],
      [DRAWED]: prevState[DRAWED].filter((_i, idx) => idx !== index),
      [BURNED]: [prevState[DRAWED][index], ...prevState[BURNED]],
    }));
  };

  const handleBurnLibrary = (index) => {
    const [newDrawedCards, newRestCards] = drawCards(libraryDraw[REST], 1);

    setLibraryDraw((prevState) => ({
      [HAND]:
        prevState[REST].length > 0 || prevState[HAND] === 0 ? prevState[HAND] : prevState[HAND] - 1,
      [DRAWED]: [...prevState[DRAWED].filter((_i, idx) => idx !== index), ...newDrawedCards],
      [BURNED]: [prevState[DRAWED][index], ...prevState[BURNED]],
      [REST]: newRestCards
      })
    );
  };

  useEffect(() => {
    if (cryptDraw[DRAWED].length < cryptDraw[HAND]) {
      if (cryptDraw[HAND] - drawedCrypt.length <= restCrypt.length) {
        const diff = cryptDraw[HAND] - cryptDraw[DRAWED].length;
        const [draw, rest] = drawCards(cryptDraw[REST], diff);

        setCryptDraw((prevState) => ({
          ...prevState,
          [DRAWED]: [...prevState[DRAWED], ...draw],
          [REST]: rest,
        }));
      }
    } else if (cryptDraw[DRAWED].length > cryptDraw[HAND]) {
      setCryptDraw((prevState) => {
        const diff = prevState[DRAWED].length - prevState[HAND];

        return {
          ...prevState,
          [REST]: [...prevState[REST], ...prevState[DRAWED].slice(-diff)],
          [DRAWED]: prevState[DRAWED].slice(0, prevState[HAND])
        };
      });
    }
  }, [cryptDraw[DRAWED], cryptDraw[HAND]]);

  useEffect(() => {
    if (libraryDraw[DRAWED].length < libraryDraw[HAND]) {
      if (libraryDraw[HAND] - drawedLibrary.length <= restLibrary.length) {
        const diff = libraryDraw[HAND] - libraryDraw[DRAWED].length;
        const [draw, rest] = drawCards(libraryDraw[REST], diff);

        setLibraryDraw((prevState) => {
          return {
            ...prevState,
            [DRAWED]: [...prevState[DRAWED], ...draw],
            [REST]: rest,
          };
        });
      }
    } else if (libraryDraw[DRAWED].length > libraryDraw[HAND]) {
        setLibraryDraw((prevState) => {
          const diff = prevState[DRAWED].length - prevState[HAND];

          return {
            ...prevState,
            [REST]: [...prevState[REST], ...prevState[DRAWED].slice(-diff)],
            [DRAWED]: prevState[DRAWED].slice(0, prevState[HAND]),
          }
        });
    }
  }, [libraryDraw[DRAWED], libraryDraw[HAND]]);

  return (
    <DeckDrawModal
      burnedCrypt={burnedCrypt}
      burnedLibrary={burnedLibrary}
      drawedCrypt={drawedCrypt}
      drawedLibrary={drawedLibrary}
      handleClose={handleClose}
      handleBurnCrypt={handleBurnCrypt}
      handleBurnLibrary={handleBurnLibrary}
      handleCryptHandSize={handleCryptHandSize}
      handleLibraryHandSize={handleLibraryHandSize}
      handleReDrawCrypt={handleReDrawCrypt}
      handleReDrawLibrary={handleReDrawLibrary}
      initialTransfers={initialTransfers}
      restCrypt={restCrypt}
      restLibrary={restLibrary}
    />
  );
};

export default DeckDraw;
