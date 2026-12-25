import ArchiveFill from "@icons/archive-fill.svg?react";
import { useSnapshot } from "valtio";
import { ButtonFloat } from "@/components";
import { CRYPT, LIBRARY } from "@/constants";
import { inventoryStore, useApp } from "@/context";

const ButtonFloatInventory = ({ position, className }) => {
  const { toggleInventoryMode, inventoryMode, showFloatingButtons } = useApp();

  const inventory = useSnapshot(inventoryStore);
  const isInventory = Object.keys({ ...inventory[CRYPT], ...inventory[LIBRARY] }).length > 0;

  const handleClick = () => {
    toggleInventoryMode();
  };

  return (
    <>
      {isInventory && showFloatingButtons && (
        <ButtonFloat className={className} position={position} onClick={handleClick}>
          <div className={inventoryMode ? "" : "text-darkGray dark:text-darkGray"}>
            <ArchiveFill width="25" height="25" viewBox="0 0 16 16" />
          </div>
        </ButtonFloat>
      )}
    </>
  );
};

export default ButtonFloatInventory;
