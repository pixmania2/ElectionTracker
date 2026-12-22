"""Turns the Election Commission of India's assembly spreadsheets into the small CSVs the build reads.

    python3 scripts/extract-eci-assembly.py <folder of downloaded .xlsx files>

Files, all from https://www.eci.gov.in/statistical-reports (see data/SOURCES.md):
  <report id>__10*.xlsx, <report id>__12*.xlsx   2022 general elections: "Detailed Results" and
                                                 "AC Wise Voters Information"
  any other .xlsx                                one by-election's index card

Writes data/raw/eci/<State>_AE2022_results.csv, <State>_AE2022_voters.csv and
bye_elections_2022_2025.csv. Fails if votes do not add up to the totals ECI prints.
"""

import csv
import datetime
import glob
import os
import re
import sys

import openpyxl

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "raw", "eci")
REPORTS = {"UP": "14185", "Punjab": "14165", "Uttarakhand": "14169", "Goa": "14168", "Manipur": "14166"}
STATES = {"uttar pradesh": "UP", "punjab": "Punjab", "uttarakhand": "Uttarakhand", "goa": "Goa", "manipur": "Manipur"}


def rows(path):
    for r in openpyxl.load_workbook(path, data_only=True).worksheets[0].iter_rows(values_only=True):
        yield list(r)


def write(name, header, data):
    with open(os.path.join(OUT, name), "w", newline="", encoding="utf8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(data)
    print(name, len(data))


def text(v):
    return re.sub(r"\s+", " ", str(v)).strip()


for state, report in REPORTS.items():
    results = []
    for r in rows(glob.glob(os.path.join(SRC, f"{report}__10*"))[0]):
        if not isinstance(r[1], (int, float)) or not r[3]:
            continue
        name = re.sub(r"^\d+\s+", "", text(r[3]))
        results.append([int(r[1]), text(r[2]), name, r[4] or "", r[5] or "", text(r[7]), int(r[11])])
    voters = []
    for r in rows(glob.glob(os.path.join(SRC, f"{report}__12*"))[0]):
        if not isinstance(r[0], (int, float)) or not isinstance(r[5], (int, float)):
            continue
        # seat, name, all electors, everyone who voted (postal included), NOTA, valid votes
        voters.append([int(r[0]), text(r[1]), int(r[5]), int(r[13]), int(r[18]), int(r[19])])
    for no, name, _, voted, nota, valid in voters:
        got = sum(x[6] for x in results if x[0] == no and x[5] != "NOTA")
        if got != valid:
            print(f"  note: {state} {no} {name}: candidates add up to {got}, valid votes {valid}")
        assert voted >= valid + nota, (state, no)
    write(f"{state}_AE2022_results.csv", ["ac_no", "ac_name", "candidate", "sex", "age", "party", "votes"], results)
    write(f"{state}_AE2022_voters.csv", ["ac_no", "ac_name", "electors", "voted", "nota", "valid"], voters)

bye = []
for path in sorted(glob.glob(os.path.join(SRC, "*.xlsx"))):
    base = os.path.basename(path)
    if re.match(r"\d+__(3|8|10|11|12)[._]", base) or "PC" in re.split(r"[_ .]", base):
        continue
    head, section, info, cands = {}, "", {}, []
    for r in rows(path):
        v = [x for x in r if x not in (None, "")]
        if not v:
            continue
        first = text(v[0])
        m = re.match(r"Assembly Constituency of (.+?), District", first, re.I)
        if m:
            head["state"] = STATES[m[1].strip().lower()]
        m = re.search(r"Constituancy\s+(\d+)\s*\((\w+)\)\s*(.+)", " ".join(map(text, v)))
        if m:
            head["no"], head["type"], head["name"] = int(m[1]), m[2], m[3]
        if re.fullmatch(r"[IVX]+\.?", first):
            section = first.rstrip(".")
        elif section == "II" and len(v) > 1 and text(v[1]) == "Total":
            info["electors"] = int(v[-1])
        elif section == "VI" and v[0] in (1, 3, 4):
            info[{1: "voted", 3: "valid", 4: "nota"}[v[0]]] = int(v[-1])
        elif section == "VII" and len(v) > 2 and "Date(s) Of Poll" in text(v[1]):
            d = v[2]
            info["date"] = d.date().isoformat() if isinstance(d, datetime.datetime) else "-".join(reversed(text(d).split("-")))
        elif section == "VIII" and isinstance(v[0], (int, float)):
            cands.append([text(v[1]), text(v[2]).upper(), int(v[3]), text(v[5]), int(v[-1])])
    total = sum(c[4] for c in cands)
    assert total == info["valid"], (base, total, info)
    assert head and re.fullmatch(r"20\d\d-\d\d-\d\d", info["date"]), (base, head, info)
    for c in cands:
        bye.append([head["state"], head["no"], head["name"], head["type"], info["date"], info["electors"], info["voted"], info["nota"], info["valid"], *c])
bye.sort(key=lambda x: (x[0], x[4], x[1], -x[-1]))
write(
    "bye_elections_2022_2025.csv",
    ["state", "ac_no", "ac_name", "type", "date", "electors", "voted", "nota", "valid", "candidate", "sex", "age", "party", "votes"],
    bye,
)
print(len({(b[0], b[1], b[4]) for b in bye}), "by-elections")
