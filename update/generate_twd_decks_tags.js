import { getTags } from "./getTags.js";
import twdDecks from "./twd_decks.json" with { type: "json" };
import twdFinalistDecks from "./twd_finalist_decks.json" with { type: "json" };
import cryptCardBase from "./cardbase_crypt.json" with { type: "json" };
import libraryCardBase from "./cardbase_lib.json" with { type: "json" };
import fs from "fs";

Object.values({...twdDecks, ...twdFinalistDecks}).forEach((d) => {
  const crypt = {};
  const library = {};
  Object.keys(d.cards).forEach((cardid) => {
    const q = d.cards[cardid];
    const c = cardid > 200000 ? cryptCardBase[cardid] : libraryCardBase[cardid];
    const src = cardid > 200000 ? crypt : library;

    src[cardid] = {
      c: c,
      q: q,
    };
  });

  d.tags = getTags(crypt, library);
});

const twdDecksJson = JSON.stringify(twdDecks, null, 4);
const twdFinalistDecksJson = JSON.stringify(twdFinalistDecks, null, 4);

fs.writeFile("twd_decks.json", twdDecksJson, "utf8", () => {});
fs.writeFile("twd_finalist_decks.json", twdFinalistDecksJson, "utf8", () => {});
