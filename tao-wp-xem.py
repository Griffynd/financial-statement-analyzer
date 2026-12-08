# Tao boi: Ngo Ba Hung - Ngay: 2026-12-03 (v57)
# Doc cac file WP mau (gia tri da tinh) trong wp/ va wp/2024/, ghi wp/xem.json va wp/2024/xem.json
# de trang hoc mo xem sheet ngay tren web, khong can tai file.
# Chay lai moi khi doi file WP: python -X utf8 -I tao-wp-xem.py
import glob, json, os, re, datetime
import openpyxl

BO = ('Tickmarks', 'Remarks')
# v91 (Ngo Ba Hung 2026-12-08): bo WP final khong ghi version; chi doc file ten khong co ' Vn' (file _Vx cu giu de link cu khong gay)


def o(v):
    if isinstance(v, float): return round(v, 9)  # v62 (Ngo Ba Hung 2026-12-03): giu du thap phan, chi bo nhieu do may tinh (truoc day lam tron 2 chu so)
    if isinstance(v, (datetime.date, datetime.datetime)): return v.strftime('%d/%m/%Y')
    return v


for thu in ('wp', 'wp/2024'):
    kq = {}
    for f in sorted(f for f in glob.glob(thu + '/*.xlsx') if not re.search(r' V\d+\.xlsx$', f)):
        ma = os.path.basename(f).split(' ')[0]
        wb = openpyxl.load_workbook(f, data_only=True)
        kq[ma] = {}
        for ws in wb:
            if ws.title in BO: continue
            dong = [[o(v) for v in r] for r in ws.iter_rows(values_only=True)]
            dong = [r for r in dong if any(v not in (None, '') for v in r)]
            rong = max((max((i + 1 for i, v in enumerate(r) if v not in (None, '')), default=0) for r in dong), default=0)
            kq[ma][ws.title] = [r[:rong] for r in dong]
    with open(thu + '/xem.json', 'w', encoding='utf-8') as g:
        json.dump(kq, g, ensure_ascii=False, separators=(',', ':'))
    print('Da ghi', thu + '/xem.json')
