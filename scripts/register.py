# Mendaftarkan semua file di data/ ke index.html secara otomatis (urut: aset, Blok 20 jarkom/mcq1/mcq2/pmk, lalu Blok 21).
import os,re
files=sorted(f for f in os.listdir('data') if f.endswith('.js') and f!='_assets.js')
P=['jk-','m1-','m2-','pmk','b21-jk-','b21-m1-','b21-m2-','b2-']
order=lambda f:(max(i for i,p in enumerate(P) if f.startswith(p)),f)
files.sort(key=order)
s=open('index.html').read()
s=re.sub(r'<script src="data/(?!_assets)[^"]+"></script>\n','',s)
s=s.replace('<script src="data/_assets.js"></script>\n','<script src="data/_assets.js"></script>\n'+''.join(f'<script src="data/{f}"></script>\n' for f in files))
open('index.html','w').write(s)
print(len(files),'paket terdaftar')
