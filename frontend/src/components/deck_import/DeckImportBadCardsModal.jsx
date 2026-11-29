import { useState } from "react";
import { CardSelect, DeckCardQuantity, Modal } from "@/components";
import { ID } from "@/constants";
import { deckCardChange, inventoryCardChange, useApp } from "@/context";

const DeckImportBadCardsModal = ({ deckid, badCards, setBadCards, inInventory }) => {
  const { cryptCardBase, libraryCardBase, isMobile } = useApp();

  const [cards, setCards] = useState(
    badCards.map(() => ({
      c: null,
      q: null,
    })),
  );

  const handleCardChange = (deckid, card, q) => {
    if (card && q >= 0) {
      if (inInventory) {
        inventoryCardChange(card, q);
      } else {
        deckCardChange(deckid, card, q);
      }
      const index = cards.findIndex((c) => c.c === card);
      setCards((prevState) => prevState.map((i, idx) => (idx === index ? { ...i, q: q } : i)));
    }
  };

  const handleSetCard = (v, index) => {
    const card = v.value > 200000 ? cryptCardBase[v.value] : libraryCardBase[v.value];

    setCards((prevState) => prevState.map((i, idx) => (idx === index ? { c: card, q: 0 } : i)));
  };

  return (
    <Modal handleClose={() => setBadCards([])} title="Fix Bad Import" noPadding={isMobile}>
      {badCards.map((c, idx) => {
        return (
          <div key={idx} className="flex items-center gap-1 sm:gap-3">
            <div className="basis-1/3 sm:basis-2/5">{c}</div>
            <div className="min-w-[75px]">
              <DeckCardQuantity
                deckid={deckid}
                cardChange={handleCardChange}
                card={cards[idx]?.c}
                q={cards[idx]?.q}
                isEditable
              />
            </div>
            <div className="basis-2/3 sm:basis-3/5">
              <CardSelect
                autoFocus={!isMobile || !cards[idx]?.c?.[ID]}
                onChange={(card) => handleSetCard(card, idx)}
                value={cards[idx].c ? { value: cards[idx].c[ID] } : null}
              />
            </div>
          </div>
        );
      })}
    </Modal>
  );
};

export default DeckImportBadCardsModal;
