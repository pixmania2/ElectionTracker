# Extract the Uttar Pradesh rows of ECI's Lok Sabha 2024 report 34 to CSV.
#   python scripts/extract-eci-2024.py <34-Details-Of-Assembly-Segment-Of-PC.xls> data/raw/eci/UP_GE2024_AC_segments.csv
# Needs xlrd (pip install xlrd).
import os,sys,csv,xlrd,collections
b=xlrd.open_workbook(sys.argv[1],ignore_workbook_corruption=True,logfile=open(os.devnull,'w'))
sh=b.sheet_by_index(0)
hdr=sh.row_values(1)
out=csv.writer(open(sys.argv[2],'w',newline='',encoding='utf-8'))
out.writerow(['pc_no','pc_name','ac_no','ac_name','electors_ac','nota_evm','candidate','party','votes_evm'])
n=0;parties=collections.Counter();acs=set()
for r in range(2,sh.nrows):
    v=sh.row_values(r)
    if v[0]!='Uttar Pradesh':continue
    out.writerow([int(v[1]),v[2],int(v[4]),v[5],int(v[6]),int(v[8]),v[9],v[10],int(v[11])]);n+=1;parties[v[10]]+=v[11];acs.add(int(v[4]))
print(n,len(acs));print(parties.most_common(14))
