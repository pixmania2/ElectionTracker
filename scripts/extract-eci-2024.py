# Extract each tracked state's rows of three ECI Lok Sabha 2024 statistical reports to CSV.
#   python scripts/extract-eci-2024.py <folder with the .xls files> data/raw/eci
# Reports (from https://www.eci.gov.in/general-election-to-loksabha-2024-statistical-reports):
#   34-Details-Of-Assembly-Segment-Of-PC.xls        candidate votes in each assembly segment
#   15-Assembly-SegmentWise-Information-Electors.xls  electors by sex in each assembly segment
#   13-PC-Wise-Voters-Turn-Out.xls                   voters and turnout by sex in each Lok Sabha seat
# Needs xlrd (pip install xlrd). ECI's files need ignore_workbook_corruption=True.
import csv, os, sys, xlrd

src, out = sys.argv[1], sys.argv[2]

STATES = {"Uttar Pradesh": "UP", "Punjab": "Punjab", "Uttarakhand": "Uttarakhand", "Goa": "Goa", "Manipur": "Manipur"}

def rows(name):
    b = xlrd.open_workbook(os.path.join(src, name), ignore_workbook_corruption=True, logfile=open(os.devnull, "w"))
    sh = b.sheet_by_index(0)
    return [sh.row_values(r) for r in range(sh.nrows)]

def write(name, header, data):
    with open(os.path.join(out, name), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(data)
    print(name, len(data))

i = lambda v: int(v) if v != "" else 0

r34 = rows("GE2024-34-Details-Of-Assembly-Segment-Of-PC.xls")
r15 = rows("GE2024-15-Assembly-SegmentWise-Information-Electors.xls")
r13 = rows("GE2024-13-PC-Wise-Voters-Turn-Out.xls")

for state, prefix in STATES.items():
    # Manipur's rows numbered 61 and 62 are special polling stations for displaced voters. They
    # count towards the Lok Sabha seat but belong to no assembly seat; the build handles that.
    write(prefix + "_GE2024_AC_segments.csv",
          ["pc_no", "pc_name", "ac_no", "ac_name", "electors_ac", "nota_evm", "candidate", "party", "votes_evm"],
          [[i(v[1]), v[2], i(v[4]), v[5], i(v[6]), i(v[8]), v[9], v[10], i(v[11])] for v in r34 if v[0] == state])
    # Report 15 has no AC number; rows run in AC order within the state, which the build checks by name.
    write(prefix + "_GE2024_AC_electors.csv",
          ["ac_name", "pc_name", "male", "female", "tg", "total_electors"],
          [[v[1], v[2], i(v[3]) + i(v[7]) + i(v[11]), i(v[4]) + i(v[8]) + i(v[12]), i(v[5]) + i(v[9]), i(v[14])]
           for v in r15 if v[0] == state])
    write(prefix + "_GE2024_PC_turnout.csv",
          ["pc_no", "pc_name", "electors_male", "electors_female", "voters_male", "voters_female", "turnout", "turnout_male", "turnout_female"],
          [[i(v[1]), v[2], i(v[4]), i(v[5]), i(v[9]), i(v[10]), v[16], v[17], v[18]] for v in r13 if v[0] == state])
