import { useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { Input, InventoryCrypt, NewCardSelect } from "@/components";
import { ID, NAME, CRYPT, OK } from "@/constants";
import { inventoryStore, sharedStore, useApp } from "@/context";
import { filterCrypt } from "@/utils";

const InventoryCryptWrapper = ({ inShared, category, onlyNotes, clan, setClan }) => {
  const { cryptCardBase } = useApp();
  const { [CRYPT]: sharedCrypt } = useSnapshot(sharedStore);
  const inventoryCrypt = useSnapshot(inventoryStore)[CRYPT];
  const [newCardId, setNewCardId] = useState();
  const newCardFocus = () => newCardRef.current.focus();
  const newCardRef = useRef();
  const handleClick = (e) => setNewCardId(e.value);

  const [text, setText] = useState("");
  const handleChange = (e) => setText(e.target.value);
  const sharedFiltered = sharedCrypt ? Object.fromEntries(
    filterCrypt(
      { [NAME]: text },
      Object.fromEntries(Object.keys(sharedCrypt).map((k) => [k, sharedCrypt[k].c])),
    ).map((k) => [k[ID], { c: k, q: sharedCrypt[k[ID]].q }])
  ) : {};

  return (
    <>
      {inShared ? (
        <div>
          <Input
            placeholder="Card Name"
            value={text}
            onChange={handleChange}
          />
        </div>
      ) : (
        <>
          <div className="max-sm:p-2">
            <NewCardSelect onChange={handleClick} ref={newCardRef} target={CRYPT} inInventory />
          </div>
          {newCardId && (
            <InventoryCrypt
              cards={{
                [newCardId]: inventoryCrypt[newCardId]
                  ? inventoryCrypt[newCardId]
                  : { c: cryptCardBase[newCardId], q: 0 },
              }}
              newFocus={newCardFocus}
              compact
            />
          )}
        </>
      )}
      <div>
        <InventoryCrypt
          cards={inShared ? sharedFiltered : inventoryCrypt}
          category={inShared ? OK : category}
          clan={clan}
          setClan={setClan}
          inShared={inShared}
          onlyNotes={onlyNotes}
          withCompact={newCardId}
        />
      </div>
    </>
  );
};

export default InventoryCryptWrapper;
