# Quvasoy ko‘chalari

Brauzerda ishlaydigan 3D shahar o‘yini: Farg‘ona viloyati, Quvasoy shahrining haqiqiy ko‘chalari, adirlari va joylari. Mashinadan tushib piyoda yurish, 18 ta ochiq mashina, taksi ishi, poyga, yo‘l qoidalari va jarimalar, o‘zbekcha gapiradigan GPS, ta’mirlash, davlat raqami, kunlik topshiriqlar, telefon va katta xarita bor.

O‘ynash: https://new-york-kochalari.vercel.app

O‘rnatish yoki yig‘ish kerak emas, bu oddiy statik sayt (Three.js r128). Vercelda **Framework Preset: Other** bilan ishlaydi.

Boshqaruv: WASD yoki strelkalar, F tushish va o‘tirish, Shift yugurish, Space drift va sakrash, Y telefon, J faoliyat, I ta’mirlash, M xarita, K garaj, C kamera, X orqaga qarash, H signal, R yo‘lga qaytish, T kun vaqti, V ob-havo, N ovoz, L kadr tezligi, Esc menyu.

O‘yin boshida nik so‘raladi, keyin qahramon yaratiladi: erkak yoki ayol, 18 ta yuz, yosh, teri, yuz shakli (14 ta sozlama), soch, soqol, bosh kiyim va kiyimlar. Nik va qahramon shu brauzerda saqlanadi, keyin telefondagi Sozlama bo‘limida yoki menyudagi Qahramon tugmasi bilan o‘zgaradi.

Telefonda o‘yin doim yonboshlab (gorizontal) ochiladi, `qobiq.js` shuni boshqaradi.

Jarima summalari o‘yin uchun, haqiqiy jarimalar emas. Malibu (YHXB ham), Damas, Nexia 1 va Jiguli tayyor 3D modellardan, qolgan mashinalar zavod modellariga o‘xshatib kod bilan yasalgan (old ko‘rinishi `cars.js` dagi `FACE` jadvalida). Zavod nomlari va belgilari egalariniki, o‘yin ularga aloqador emas.

Yo‘l, bino o‘rni, joy nomlari, adirlar, yer rangi va katta binolarning tom rangi haqiqiy ma’lumotdan olingan. Binolarning balandligi, devorlari va kichik uylarning tomi taxminiy.

## Faoliyat (`faoliyat.js`)

J tugmasi panelni ochadi: taksi, poyga, piyoda yurish, har kuni uchta topshiriq, 11 ta bosqich, kunlik bepul sovg‘a, jarimalar, mashina holati va raqami. Pul faqat o‘yin ichida, haqiqiy pulga hech narsa sotilmaydi.

- **Poyga**: to‘rtta yo‘l haqiqiy ko‘chalardan (`POYGA`, `Net.E` dagi qirralar raqami). `quvasoy.js` qayta tayyorlansa, bu raqamlarni ham yangilash kerak.
- **Zarar**: urilish mashinani ezadi va kuchini kamaytiradi, ta’mirlash pullik.
- **Raqam**: boshida yo‘q, garajdan olinadi (`Nomer`). Raqamsiz mashinani radar jarimaga tortadi.
- **Ob-havo**: [Open-Meteo](https://open-meteo.com/) dan Quvasoyning hozirgi holati olinadi (CC BY 4.0). Javob kelmasa, oxirgi ob-havo qoladi.
- **GPS ovozi**: `gps.mp3` va `ovoz.js`, sun’iy ovoz. [Gapiring by Gapi](https://gapi.uz), [Kyutai Pocket TTS](https://huggingface.co/kyutai/pocket-tts) asosida, CC BY 4.0. Matnlari `tools/ovoz-matn.json` da, yozish `tools/ovoz.mjs`, yig‘ish `tools/ovoz-yig.py`.

## Xarita manbasi

`quvasoy.js` [Overture Maps](https://overturemaps.org) ma’lumotlaridan `tools/prep.py` bilan tayyorlangan. © [OpenStreetMap](https://www.openstreetmap.org/copyright) ishtirokchilari (ODbL), Microsoft ML Buildings.

Daraxtlar joyi, bo‘yi va toj kengligi Meta va World Resources Institute ning [Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/) xaritasidan (CC BY 4.0). Mahallalardagi yetishmagan uylar, devorlar va hovli daraxtlari `tools/mahalla.py` bilan to‘ldirilgan, ular taxminiy. Markazdagi maydon, bozor, masjid hovlisi va favvora joylari Esri World Imagery sun’iy yo‘ldosh suratiga qarab belgilangan, suratning o‘zi o‘yinda ishlatilmaydi.

`yer.js`, `yer.jpg`, `yer2.jpg`: relyef [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, SRTM va boshqalar), yer rangi Sentinel-2. Contains modified Copernicus Sentinel data 2025–2026. Tayyorlovchi skriptlar: `tools/sat.py`, `tools/prep2.py`, `tools/hor.py`.

## Mashina modellari

`mashina/` papkasi quyidagi modellardan Blender (`tools/mashina.py`) bilan tayyorlangan: o‘lchami haqiqiysiga keltirilgan, bo‘laklarga ajratilgan, ranglari almashtirilgan, soddalashtirilgan. Hammasi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [Objaverse](https://huggingface.co/datasets/allenai/objaverse) to‘plamidan olingan.

- Malibu: ["Chevrolet Malibu Premier 2022"](https://sketchfab.com/3d-models/55aa80115ee04aa79c802f3baf454326), Type_S
- Damas: ["Chevrolet Damas"](https://sketchfab.com/3d-models/70f8556e4b3840e7b975f0e000b54757), own.guest
- Nexia: ["Daewoo - Nexia\Cielo"](https://sketchfab.com/3d-models/90006f59fd594d2b95f1469f651491f1), SevKa
- Jiguli: ["Old Car - VAZ 2107"](https://sketchfab.com/3d-models/91270dab9d1a47c7ba7ffaaf8c8b0beb), prephonat

`<id>.bin` o‘yinchi mashinasi, `<id>-l.bin` trafik va soya uchun yengil nusxa. Fayl yuklanmasa, kod bilan chizilgan mashina qoladi (`Model`, `cars.js`).

## Odam modellari

`odam/` papkasi [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) modellaridan `tools/odam.py` va `tools/qosh.py` bilan tayyorlangan (MIT, © 2020 Microsoft, matni `odam/LICENSE.txt` da). Do‘ppi naqshi va ro‘mol ranglari shu o‘yin uchun qilingan.

Avvalgi New York shahri git tarixida, `699f5d0` commitida turibdi.

Ko‘chadagi piyodalar (`piyoda.js`, `odam/p0`–`p15`) ham shu Rocketbox odamlaridan yengillashtirib tayyorlangan.
