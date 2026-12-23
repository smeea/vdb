import gzip
import json
import math
import pycountry

PLAYERS_THRESHOLD = 8

with (
    gzip.open("archon.jsonl.gz", "rt", encoding="utf-8") as archon_file,
    open("twda_archon.json", "w") as twd_file,
):
    tournaments = {}
    decks = {}
    users = {}
    good_decks = {}

    for line in archon_file:
        line = line.strip()
        if not line:
            continue
        obj = json.loads(line)

        if obj["type"] == "deck":
            d = obj["data"]
            uuid = d.get("user_uid")
            if not uuid:
                continue

            if not d["finalist"]:
                continue

            decks[uuid] = {
                "name": d["name"],
                "comments": d["comments"],
                "cards": d["cards"],
                "tuid": d["tournament_uid"],
                "winner": d["winner"],
                "finalist": d["finalist"],
            }

        if obj["type"] == "tournament":
            tuid = obj["data"]["uid"]
            tournaments[tuid] = obj["data"]

        if obj["type"] == "user":
            uuid = obj["data"]["uid"]
            users[uuid] = obj["data"]["vekn_id"]

    for uuid, d in decks.items():
        tuid = d["tuid"]
        t = tournaments[tuid]

        if (
            t["state"] != "Finished"
            or t["multideck"]
            or t["format"] != "Standard"
            or not t["start"]
            or len(t["players"]) < PLAYERS_THRESHOLD
        ):
            continue

        vekn_id = users[uuid]
        event_id = (
            t["external_ids"].get("twda_entry")
            or t["external_ids"].get("twda")
            or t["external_ids"].get("vekn")
            or t["event_code"]
        )

        krcg_cards = []
        for cardid, q in d["cards"].items():
            krcg_cards.append({"id": int(cardid), "count": q})

        city = t.get("city")
        country = "Unknown"
        if t["online"]:
            country = "Online"
        elif t.get("country"):
            country = pycountry.countries.get(alpha_2=t["country"]).name

        id = event_id if d["winner"] else f"{event_id}_{vekn_id}"

        good_decks[id] = {
            "cards": krcg_cards,
            "player": vekn_id,  # TODO name from vekn_id
            "id": id,
            "comment": d["comments"],
            "name": d["name"],
            "event": {
                "name": t["name"],
                "players_count": len(t["players"]),
                "url": f"https://archon.vekn.net/tournaments/{tuid}",
                "date": t["start"].split("T")[0],
                "place": f"{city}, {country}" if country and city else country,
            },
            "finalist": not d["winner"],  # NEW
            "isNC": t["rank"] in ["National Championship", "Continental Championship"],  # NEW
        }

    json.dump(
        good_decks,
        twd_file,
        indent=4,
        separators=(",", ":"),
    )
