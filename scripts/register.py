# Mendaftarkan semua file di data/ ke index.html secara otomatis (urut: aset, jarkom, mcq1, mcq2, pmk).
import os,re
files=sorted(f for f in os.listdir('data') if f.endswith('.js') and f!='_assets.js')
order=lambda f:(['jk-','m1-','m2-','pmk'].index(next(p for p in ['jk-','m1-','m2-','pmk'] if f.startswith(p))),f)
files.sort(key=order)
s=open('index.html').read()
s=re.sub(r'<script src="data/(?!_assets)[^"]+"></script>\n','',s)
s=s.replace('<script src="data/_assets.js"></script>\n','<script src="data/_assets.js"></script>\n'+''.join(f'<script src="data/{f}"></script>\n' for f in files))
open('index.html','w').write(s)
print(len(files),'paket terdaftar')
