import { format } from "date-fns";
import { strToU8, zip } from "fflate";
import ky from "ky";
import { redirect } from "react-router";
import {
  ADV,
  AUTHOR,
  BASE,
  BLOOD,
  BRANCH_NAME,
  BRANCHES,
  CAPACITY,
  CARDS,
  CLAN,
  CRYPT,
  DECK,
  DECKID,
  DECKS,
  DESCRIPTION,
  DISCIPLINE,
  DISCIPLINES,
  GROUP,
  ID,
  INVENTORY_TYPE,
  IS_ANONYMOUS,
  IS_AUTHOR,
  IS_BRANCHES,
  IS_PUBLIC,
  LIBRARY,
  LOGIC,
  MASTER,
  NAME,
  NEW,
  POOL,
  PUBLIC_CHILD,
  PUBLIC_PARENT,
  SECT,
  SUPERIOR,
  SURPLUS,
  SURPLUS_FIXED,
  SURPLUS_USED,
  TAGS,
  TEXT,
  TIMESTAMP,
  TYPE,
  WISHLIST,
  XLSX,
} from "@/constants";
import { deckStore } from "@/context";
import { exportDeck, getIsPlaytest, getTags, getTextDisciplines, saveFile } from "@/utils";

const b64ToU8 = (b64) => {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

const zipAsync = (data) =>
  new Promise((res, rej) => zip(data, (err, out) => (err ? rej(err) : res(out))));

export const update = (deckid, field, value) => {
  const url = `${import.meta.env.VITE_API_URL}/deck/${deckid}`;
  return ky.put(url, { json: { [field]: value } }).json();
};

export const cardChange = (deckid, cardid, q) => {
  const url = `${import.meta.env.VITE_API_URL}/deck/${deckid}`;
  return ky.put(url, { json: { [CARDS]: { [cardid]: q } } }).json();
};

export const deckImport = (deck) => {
  const url = `${import.meta.env.VITE_API_URL}/deck`;
  const cards = {};
  Object.values({ ...deck[CRYPT], ...deck[LIBRARY] }).forEach((card) => {
    cards[card.c[ID]] = card.q;
  });

  return ky
    .post(url, {
      json: {
        [NAME]: deck[NAME],
        [DESCRIPTION]: deck[DESCRIPTION],
        [AUTHOR]: deck[AUTHOR],
        [CARDS]: cards,
        [IS_ANONYMOUS]: deck[IS_ANONYMOUS],
      },
    })
    .json();
};

export const deckDelete = (deck) => {
  const url = `${import.meta.env.VITE_API_URL}/deck/${deck[DECKID]}`;
  return ky.delete(url).then(() => delete deckStore[DECKS][deck[MASTER] ?? deck[DECKID]]);
};

export const deckDeletePlaytest = (deck) => {
  const playtestCards = {};
  Object.keys({ ...deck[CRYPT], ...deck[LIBRARY] }).forEach((id) => {
    if (getIsPlaytest(id)) playtestCards[id] = -1;
  });

  const url = `${import.meta.env.VITE_API_URL}/deck/${deck[DECKID]}`;
  return ky.put(url, { json: { [CARDS]: playtestCards } }).json();
};

export const deckClone = (deck) => {
  const url = `${import.meta.env.VITE_API_URL}/deck`;
  const name = `${deck[NAME]} [by ${deck[AUTHOR]}]`;
  const cards = {};
  Object.keys(deck[CRYPT]).forEach((cardid) => {
    cards[cardid] = deck[CRYPT][cardid].q;
  });
  Object.keys(deck[LIBRARY]).forEach((cardid) => {
    cards[cardid] = deck[LIBRARY][cardid].q;
  });

  const tags =
    deck[TAGS][BASE] && deck[TAGS][SUPERIOR]
      ? [...deck[TAGS][SUPERIOR], ...deck[TAGS][BASE]]
      : deck[TAGS];

  return ky
    .post(url, {
      json: {
        [NAME]: name,
        [DESCRIPTION]: deck[DESCRIPTION],
        [AUTHOR]: deck[AUTHOR],
        [CARDS]: cards,
        [TAGS]: tags,
      },
    })
    .json()
    .then((data) => {
      if (data.error === undefined) {
        deckStore[DECKS][data[DECKID]] = {
          [BRANCH_NAME]: null,
          [BRANCHES]: [],
          [CRYPT]: { ...deck[CRYPT] },
          [LIBRARY]: { ...deck[LIBRARY] },
          [DECKID]: data[DECKID],
          [MASTER]: null,
          [NAME]: name,
          [TIMESTAMP]: new Date().toISOString(),
          [TAGS]: tags,
          [AUTHOR]: deck[AUTHOR],
          [DESCRIPTION]: deck[DESCRIPTION],
          [IS_AUTHOR]: true,
          [IS_BRANCHES]: false,
        };

        return data[DECKID];
      }
    });
};

export const deckSnapshot = (deck) => {
  const url = `${import.meta.env.VITE_API_URL}/deck`;
  const cards = {};
  Object.keys(deck[CRYPT]).forEach((cardid) => {
    cards[cardid] = deck[CRYPT][cardid].q;
  });
  Object.keys(deck[LIBRARY]).forEach((cardid) => {
    cards[cardid] = deck[LIBRARY][cardid].q;
  });

  return ky
    .post(url, {
      json: {
        [NAME]: deck[NAME],
        [DESCRIPTION]: deck[DESCRIPTION],
        [AUTHOR]: deck[AUTHOR],
        [CARDS]: cards,
        [TAGS]: deck[TAGS],
        [IS_ANONYMOUS]: true,
      },
    })
    .json()
    .then((data) => data[DECKID]);
};

export const branchesImport = (masterId, branches) => {
  const url = `${import.meta.env.VITE_API_URL}/deck/${masterId}/branch`;

  return ky
    .post(url, {
      json: { branches: branches },
    })
    .json()
    .then((data) => {
      data.forEach((branch, idx) => {
        branches[idx][DECKID] = branch[DECKID];
        branches[idx][BRANCH_NAME] = branch[BRANCH_NAME];
      });

      return branches;
    });
};

export const branchDelete = (deckid, decks) => {
  const url = `${import.meta.env.VITE_API_URL}/deck/${deckid}/branch`;

  return ky.delete(url).then(() => {
    let masterId = decks[deckid][MASTER] || null;
    const branches = masterId ? [...decks[masterId][BRANCHES]] : [...decks[deckid][BRANCHES]];

    if (masterId) {
      branches.splice(branches.indexOf(deckid), 1);
      deckStore[DECKS][masterId][BRANCHES] = branches;
      deckStore[DECKS][masterId][IS_BRANCHES] = branches.length > 0;
    } else {
      masterId = branches.pop();
      deckStore[DECKS][masterId][BRANCHES] = branches;
      deckStore[DECKS][masterId][IS_BRANCHES] = branches.length > 0;
      deckStore[DECKS][masterId][MASTER] = null;
      branches.forEach((b) => {
        deckStore[DECKS][b][MASTER] = masterId;
      });
    }

    delete deckStore[DECKS][deckid];
    return masterId;
  });
};

export const branchCreate = (deck, branch) => {
  const master = deck[MASTER] ?? deck[DECKID];
  const url = `${import.meta.env.VITE_API_URL}/deck/${master}/branch`;
  const date = format(new Date(), "yyyy-MM-dd");

  return ky
    .post(url, { json: { [DECKID]: branch[DECKID] } })
    .json()
    .then((data) => {
      deckStore[DECKS][master][MASTER] = null;
      deckStore[DECKS][master][IS_BRANCHES] = true;
      deckStore[DECKS][master][BRANCHES] = deckStore[DECKS][master][BRANCHES]
        ? [...deckStore[DECKS][master][BRANCHES], data[0][DECKID]]
        : [data[0][DECKID]];

      deckStore[DECKS][data[0][DECKID]] = {
        ...deck,
        [DECKID]: data[0][DECKID],
        [DESCRIPTION]: `[${date}]\n${branch[DESCRIPTION]}`,
        [TAGS]: branch[TAGS],
        [CRYPT]: { ...branch[CRYPT] },
        [LIBRARY]: { ...branch[LIBRARY] },
        [INVENTORY_TYPE]: "",
        [MASTER]: master,
        [BRANCH_NAME]: data[0][BRANCH_NAME],
        [IS_PUBLIC]: false,
        [IS_BRANCHES]: true,
        [TIMESTAMP]: new Date().toISOString(),
      };
      return data[0][DECKID];
    });
};

export const publicSync = (deck, decks) => {
  const url = `${import.meta.env.VITE_API_URL}/pda/${deck[DECKID]}`;
  return ky
    .put(url, {
      json: { tags: getTags(deck[CRYPT], deck[LIBRARY]) },
    })
    .json()
    .then(() => {
      deckStore[DECK][CRYPT] = { ...decks[deck[PUBLIC_PARENT]][CRYPT] };
      deckStore[DECK][LIBRARY] = { ...decks[deck[PUBLIC_PARENT]][LIBRARY] };
    });
};

export const publicCreateOrDelete = (deck) => {
  const url = `${import.meta.env.VITE_API_URL}/pda/${deck[DECKID]}`;
  const isPublished = !!(deck[PUBLIC_PARENT] || deck[PUBLIC_CHILD]);
  const parentId = deck[PUBLIC_PARENT] ?? deck[DECKID];

  const payload = isPublished
    ? { method: "DELETE" }
    : {
        method: "POST",
        json: { tags: getTags(deck[CRYPT], deck[LIBRARY]) },
      };

  return ky(url, payload)
    .json()
    .then((data) => {
      deckStore[DECKS][parentId][PUBLIC_CHILD] = isPublished ? null : data[DECKID];
      return data[DECKID];
    });
};

export const getDeckFromAmaranth = async (deckUrl) => {
  const url = `${import.meta.env.VITE_AMARANTH_API_URL}/deck`;
  const id = deckUrl.replace(/.*#deck\//i, "");

  const deck = await ky
    .post(url, {
      body: `id=${id}`,
    })
    .json();

  return deck.result;
};

export const getDeckFromVtesdecks = async (deckUrl) => {
  const id = deckUrl.replace(/.*\/deck\//i, "");
  const url = `${import.meta.env.VITE_VTESDECKS_API_URL}/decks/${id}`;

  return await ky.get(url).json();
};

export const exportDecks = async (decks, exportFormat) => {
  const date = format(new Date(), "yyyy-MM-dd");
  const folder = `Decks ${date} [${exportFormat}]`;
  const files = {};

  const deckNameOf = (deck) => {
    let deckName = deck[NAME];
    if (deck[BRANCH_NAME] && (deck[MASTER] || deck[BRANCHES].length > 0)) {
      deckName += ` [${deck[BRANCH_NAME]}]`;
    }
    return deckName;
  };

  if (exportFormat === XLSX) {
    const deckExports = await Promise.all(
      Object.values(decks).map(async (deck) => ({
        [NAME]: deckNameOf(deck),
        file: await exportXlsx(deck),
      })),
    );

    deckExports.forEach((d) => {
      files[`${folder}/${d[NAME]}.xlsx`] = b64ToU8(d.file);
    });
  } else {
    Object.values(decks).forEach((deck) => {
      files[`${folder}/${deckNameOf(deck)}.txt`] = strToU8(exportDeck(deck, exportFormat));
    });
  }

  const out = await zipAsync(files);
  saveFile(new File([out], `${folder}.zip`, { type: "application/zip" }));
};

export const exportXlsx = async (deck) => {
  const { default: writeExcelFile } = await import("write-excel-file/browser");

  const crypt = [
    [
      "Quantity",
      "Card",
      "Disciplines",
      "Capacity",
      "Group",
      "Clan",
      "Sect",
      "Text",
      "Surplus Logic",
      "Surplus Target",
      "Surplus",
    ],
    ...Object.values(deck[CRYPT]).map((card) => {
      const c = card.c;
      let name = c[NAME];
      if (c[ADV]?.[0]) name += " (ADV)";
      if (c[NEW]) name += ` (G${c[GROUP]})`;

      const target = card?.[WISHLIST]?.q || "";
      const surplus = card?.[WISHLIST]?.[SURPLUS] || "";
      const logic =
        card?.[WISHLIST]?.[LOGIC] === SURPLUS_USED
          ? "Surplus over used"
          : card?.[WISHLIST]?.[LOGIC] === SURPLUS_FIXED
            ? "Fixed surplus"
            : "";

      return [
        card.q,
        name,
        getTextDisciplines(c[DISCIPLINES]),
        c[CAPACITY],
        c[GROUP],
        c[CLAN],
        c[SECT],
        c[TEXT].replace(/ ?\[\w+\]/g, ""),
        logic,
        target,
        surplus,
      ];
    }),
  ];

  const library = [
    [
      "Quantity",
      "Disciplines",
      "Card",
      "Type",
      "Clan",
      "Sect",
      "Blood Cost",
      "Pool Cost",
      "Text",
      "Surplus Logic",
      "Surplus Target",
      "Surplus",
    ],
    ...Object.values(deck[LIBRARY]).map((card) => {
      const c = card.c;
      const target = card?.[WISHLIST]?.q || "";
      const surplus = card?.[WISHLIST]?.[SURPLUS] || "";
      const logic =
        card?.[WISHLIST]?.[LOGIC] === SURPLUS_USED
          ? "Surplus over used"
          : card?.[WISHLIST]?.[LOGIC] === SURPLUS_FIXED
            ? "Fixed surplus"
            : "";

      return [
        card.q,
        c[DISCIPLINE],
        c[NAME],
        c[TYPE],
        c[CLAN],
        c[SECT],
        c[BLOOD],
        c[POOL],
        c[TEXT].replace(/ ?\[\w+\]/g, ""),
        logic,
        target,
        surplus,
      ];
    }),
  ];

  const sheetData = [
    { sheet: "Crypt", data: crypt },
    { sheet: "Library", data: library },
  ];
  return await writeExcelFile(sheetData).toBlob();
};

export const deckLoader = ({ params }) => {
  const deckid = params[DECKID];

  if (deckid === DECK || deckid.includes(":")) return null;
  if (deckid.length === 32) {
    return redirect(`/decks/${deckid.substring(0, 9)}`);
  }

  return { deck: getDeck(deckid) };
};

export const getDeck = (deckid) => {
  const url = `${import.meta.env.VITE_API_URL}/deck/${deckid}`;
  return ky.get(url).json();
};
