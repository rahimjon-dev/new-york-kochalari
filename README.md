# Quvasoy ko‘chalari

Brauzerda ishlaydigan 3D shahar o‘yini: Farg‘ona viloyati, Quvasoy shahrining haqiqiy ko‘chalari, adirlari va joylari. Mashinadan tushib piyoda yurish, 15 ta ochiq mashina, taksi ishi, yo‘l qoidalari va jarimalar, telefon va katta xarita bor.

O‘ynash: https://new-york-kochalari.vercel.app

O‘rnatish yoki yig‘ish kerak emas, bu oddiy statik sayt (Three.js r128). Vercelda **Framework Preset: Other** bilan ishlaydi.

Boshqaruv: WASD yoki strelkalar, F tushish va o‘tirish, Shift yugurish, Space drift va sakrash, Y telefon, M xarita, K garaj, C kamera, X orqaga qarash, H signal, R yo‘lga qaytish, T kun vaqti, V ob-havo, N ovoz, L kadr tezligi, Esc menyu.

O‘yin boshida nik so‘raladi, keyin qahramon yaratiladi: erkak yoki ayol, 18 ta yuz, yosh, teri, yuz shakli (14 ta sozlama), soch, soqol, bosh kiyim va kiyimlar. Nik va qahramon shu brauzerda saqlanadi, keyin telefondagi Sozlama bo‘limida yoki menyudagi Qahramon tugmasi bilan o‘zgaradi.

Telefonda o‘yin doim yonboshlab (gorizontal) ochiladi, `qobiq.js` shuni boshqaradi.

Jarima summalari o‘yin uchun, haqiqiy jarimalar emas. Mashinalar zavod modellariga o‘xshatib qo‘lda yasalgan, belgilar ishlatilmagan.

Yo‘l, bino o‘rni, joy nomlari, adirlar, yer rangi va katta binolarning tom rangi haqiqiy ma’lumotdan olingan. Binolarning balandligi, devorlari va kichik uylarning tomi taxminiy.

## Xarita manbasi

`quvasoy.js` [Overture Maps](https://overturemaps.org) ma’lumotlaridan `tools/prep.py` bilan tayyorlangan. © [OpenStreetMap](https://www.openstreetmap.org/copyright) ishtirokchilari (ODbL), Microsoft ML Buildings.

Daraxtlar joyi, bo‘yi va toj kengligi Meta va World Resources Institute ning [Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/) xaritasidan (CC BY 4.0). Mahallalardagi yetishmagan uylar, devorlar va hovli daraxtlari `tools/mahalla.py` bilan to‘ldirilgan, ular taxminiy. Markazdagi maydon, bozor, masjid hovlisi va favvora joylari Esri World Imagery sun’iy yo‘ldosh suratiga qarab belgilangan, suratning o‘zi o‘yinda ishlatilmaydi.

`yer.js`, `yer.jpg`, `yer2.jpg`: relyef [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, SRTM va boshqalar), yer rangi Sentinel-2. Contains modified Copernicus Sentinel data 2025–2026. Tayyorlovchi skriptlar: `tools/sat.py`, `tools/prep2.py`, `tools/hor.py`.

## Odam modellari

`odam/` papkasi [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) modellaridan `tools/odam.py` va `tools/qosh.py` bilan tayyorlangan (MIT, © 2020 Microsoft, matni `odam/LICENSE.txt` da). Do‘ppi naqshi va ro‘mol ranglari shu o‘yin uchun qilingan.

Avvalgi New York shahri git tarixida, `699f5d0` commitida turibdi.

Ko‘chadagi piyodalar (`piyoda.js`, `odam/p0`–`p15`) ham shu Rocketbox odamlaridan yengillashtirib tayyorlangan.
