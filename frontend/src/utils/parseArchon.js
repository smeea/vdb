import { DATE, DQ, EVENT, GW, LOCATION, NAME, PLAYERS, RANK, ROUNDS, SCORE, VP } from "@/constants";
import { sanitizeScoreSheet } from "@/utils";

const parseArchon = async (file, decks) => {
  const { default: readExcelFile } = await import("read-excel-file/browser");

  const excelFile = await readExcelFile(file);
  const book = Object.fromEntries(excelFile.map(({ sheet, data }) => [sheet, data]));


  const getFinalPlace = (playerNumber) => {
    return Number.parseInt(book["Final Round"]
                           .filter((i) => Number.parseInt(i[0]) === playerNumber && i[21])[0][21])
  };

  let totalPlayers = 0;
  let totalRounds = 0;
  let totalMatches = 0;
  let totalGw = 0;
  let totalVp = 0;
  let medianVp = 0;
  let medianGw = 0;
  const reportedRanks = [];
  let event;
  let date;
  let location;

  book["Tournament Info"].forEach((i) => {
    if (i[0] === "Number of Players:") totalPlayers = Number.parseInt(i[1]);
    if (i[0] === "Number of Rounds (including final):") totalRounds = i[1];
    if (i[0] === "Number of Event Matches:") totalMatches = i[1];
    if (i[0] === "Event Name:") event = i[1];
    if (i[0] === "Event Date (DD-MON-YY):") date = i[1];
    if (i[0] === "City:") location = i[1];
  });

  const archonIds = [];
  const tdaDecks = {};

  sanitizeScoreSheet(book["Methuselahs"]).forEach((i, idx) => {
    if (idx < 6) return;
    const playerId = i[4];
    const playerNumber = Number.parseInt(i[0]);
    if (!playerId) return;
    archonIds.push(playerId);

    const rank =
      i[20] === DQ
        ? DQ
        : Number.parseInt(i[20]) > 5
          ? Number.parseInt(i[20])
          : book["Final Round"]
            ? getFinalPlace(playerNumber)
            : Number.parseInt(i[17]);

    const name = `${i[1]} ${i[2]}`;

    const score = {
      [NAME]: name,
      [RANK]: rank,
      [GW]: Number(i[7]),
      [VP]: Number(i[8]),
      [PLAYERS]: totalPlayers,
    };

    if (decks[playerId]) {
      reportedRanks.push(score[RANK] === DQ ? totalPlayers : score[RANK]);
      tdaDecks[playerId] = {
        ...decks[playerId],
        [SCORE]: score,
      };
    }

    if (score[RANK] > Math.ceil(totalPlayers / 2)) {
      if (medianVp < score[VP]) medianVp = score[VP];
      if (medianGw < score[GW]) medianGw = score[GW];
    }
    totalGw += score[GW];
    totalVp += score[VP];
  });

  let medianReportedRank;
  reportedRanks.sort((a, b) => a > b);
  if (reportedRanks.length % 2) {
    medianReportedRank = reportedRanks[(reportedRanks.length - 1) / 2];
  } else {
    const min = reportedRanks[reportedRanks.length / 2 + 1];
    const max = reportedRanks[reportedRanks.length / 2 - 1];
    medianReportedRank = (min + max) / 2;
  }

  const info = {
    [EVENT]: event,
    [DATE]: date,
    [LOCATION]: location,
    [PLAYERS]: totalPlayers,
    [ROUNDS]: totalRounds,
    matches: totalMatches,
    totalGw: totalGw,
    totalVp: totalVp,
    avgMatchGw: Math.round((totalGw / totalMatches) * 10) / 10,
    avgMatchVp: Math.round((totalVp / totalMatches) * 10) / 10,
    medianPlayerGw: medianGw,
    medianPlayerVp: medianVp,
    medianReportedRank: medianReportedRank,
  };

  return { info, tdaDecks };
};

export default parseArchon;
