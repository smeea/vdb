import ky from "ky";
import {
  CARDS,
  ENABLED,
  GENERAL,
  ID,
  NAME,
  PLAYTEST,
  PRECONS,
  SCORE,
  TEXT,
  USERNAME,
} from "@/constants";

export const submitReport = (id, value, isPrecon) => {
  const url = `${import.meta.env.VITE_API_URL}/playtest/${isPrecon ? PRECONS : CARDS}/${id}`;
  return ky.put(url, { json: value }).json();
};

export const changePlaytester = (username, field, value) => {
  const url = `${import.meta.env.VITE_API_URL}/playtest/users`;
  return ky(url, {
    method: field === ENABLED ? (value ? "POST" : "DELETE") : "PUT",
    json: { [USERNAME]: username, [field]: value },
  }).json();
};

export const getReports = async (value, isPrecon) => {
  const url = `${import.meta.env.VITE_API_URL}/playtest/export/${
    isPrecon ? PRECONS : CARDS
  }/${value[ID]}`;

  return ky.get(url).json();
};

export const updateProfile = (target, value) => {
  const url = `${import.meta.env.VITE_API_URL}/playtest/profile`;
  return ky.put(url, { json: { [target]: value } }).json();
};

export const exportXlsx = async (reports, users, cryptCardBase, libraryCardBase, preconDecks) => {
  const { default: writeExcelFile } = await import("write-excel-file/browser");

  const cardsData = Object.keys(reports)
    .filter((id) => !Number.isNaN(Number(id)))
    .reduce((obj, key) => {
      obj[key] = reports[key];
      return obj;
    }, {});

  const preconsData = Object.keys(reports)
    .filter((id) => Number.isNaN(Number(id)) && id !== GENERAL)
    .reduce((obj, key) => {
      obj[key] = reports[key];
      return obj;
    }, {});

  const generalData = reports[GENERAL];

  const getSheet = (data) => {
    return [
      [  "User",   "Is Played",   "Score",   "Report",   "Games",   "Liaison"],
      ...Object.entries(data).map((value) => {
        const [username, report] = value;
        const user = users[username];

        return [
          username,
          report.isPlayed ? "Y" : "N",
          report[SCORE],
          report[TEXT],
          user.games,
          user.liaison,
        ];
      })
    ];
  };


  const sheetData = [];

  sheetData.push({
    sheet: "General",
    data: [
      ["User", "Report", "Games", "Liaison"],
      ...Object.keys(generalData).map((username) => {
        return [
          username,
          generalData[username],
          users[username].games,
          users[username].liaison,
        ]
      })
    ]
  });

  Object.entries(preconsData).forEach((i) => {
    const [id, reportsData] = i;
    if (!preconDecks[`${PLAYTEST}:${id}`]) return;

    sheetData.push({
      sheet: `P ${preconDecks[`${PLAYTEST}:${id}`][NAME].replace(/\W+/g, " ").substring(0, 20)}`,
      data: getSheet(reportsData),
    });
  });


  Object.entries(cardsData).forEach((i) => {
    const [cardid, reportsData] = i;
    const cardBase = cardid > 200000 ? cryptCardBase : libraryCardBase;
    if (!cardBase[cardid]) return;

    sheetData.push({
      sheet: `${cardid > 200000 ? "C" : "L"} ${cardBase[cardid][NAME].replace(/\W+/g, " ").substring(0, 20)}`,
      data: getSheet(reportsData),
    });
  });

  return await writeExcelFile(sheetData).toBlob()
};
