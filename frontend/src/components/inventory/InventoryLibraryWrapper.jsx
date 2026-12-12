import { useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { Input, InventoryLibrary, NewCardSelect } from "@/components";
import { ID, NAME, LIBRARY, OK } from "@/constants";
import { inventoryStore, sharedStore, useApp } from "@/context";
import { filterLibrary } from "@/utils";

const InventoryLibraryWrapper = ({
  inShared,
  category,
  onlyNotes,
  discipline,
  setDiscipline,
  type,
  setType,
  clan,
  setClan,
}) => {
  const { libraryCardBase } = useApp();
  const { [LIBRARY]: sharedLibrary } = useSnapshot(sharedStore);
  const inventoryLibrary = useSnapshot(inventoryStore)[LIBRARY];
  const [newCardId, setNewCardId] = useState();
  const newCardFocus = () => newCardRef.current.focus();
  const newCardRef = useRef();
  const handleClick = (e) => setNewCardId(e.value);

  const [text, setText] = useState("");
  const handleChange = (e) => setText(e.target.value);
  const sharedFiltered = sharedLibrary ? Object.fromEntries(
    filterLibrary(
      { [NAME]: text },
      Object.fromEntries(Object.keys(sharedLibrary).map((k) => [k, sharedLibrary[k].c])),
    ).map((k) => [k[ID], { c: k, q: sharedLibrary[k[ID]].q }])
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
      ) : (<>
          <div className="max-sm:p-2">
            <NewCardSelect onChange={handleClick} ref={newCardRef} target={LIBRARY} inInventory />
          </div>
          {newCardId && (
            <InventoryLibrary
              cards={{
                [newCardId]: inventoryLibrary[newCardId]
                  ? inventoryLibrary[newCardId]
                  : { c: libraryCardBase[newCardId], q: 0 },
              }}
              newFocus={newCardFocus}
              compact
            />
          )}
        </>
      )}
      <div>
        <InventoryLibrary
          cards={inShared ? sharedFiltered : inventoryLibrary}
          category={inShared ? OK : category}
          discipline={discipline}
          setDiscipline={setDiscipline}
          type={type}
          setType={setType}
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

export default InventoryLibraryWrapper;
