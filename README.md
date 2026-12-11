# Liga Garuda Manager

Game manajer sepak bola berbasis browser (HTML + CSS + JavaScript murni, tanpa build step).

Fitur: pilih klub, formasi & taktik, simulasi laga live, klasemen 8 klub, latihan pemain, bursa transfer, musim berlanjut, auto-save (localStorage).

## Jalankan lokal
Buka `index.html` di browser, atau jalankan `npx serve .`

## Deploy ke GitHub + Vercel
1. Buat repo baru di GitHub, lalu:
   ```bash
   git init && git add . && git commit -m "Liga Garuda Manager"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
2. Buka vercel.com → Add New → Project → Import repo tadi.
3. Framework Preset: **Other**. Build Command dan Output Directory dikosongkan. Klik Deploy.
