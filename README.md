# Kuvasay Life

Brauzerda ishlaydigan 3D shahar o‘yini: Farg‘ona viloyati, Quvasoy shahrining haqiqiy ko‘chalari, adirlari va joylari. Mashinadan tushib piyoda yurish, 18 ta ochiq mashina, taksi ishi, poyga, yo‘l qoidalari va jarimalar, tez yordam, YPX, metan, velosiped, o‘zbekcha gapiradigan GPS, ta’mirlash, davlat raqami, harbiy xizmat, militsiya va tez yordam ishi, pitak, to‘y korteji, tyuning, bank, o‘z biznesi, avtobus, samolyot, kunlik topshiriqlar, telefon va katta xarita bor.

O‘ynash: https://kuvasay-life.vercel.app

Kod: https://github.com/rahimjon-dev/kuvasay-life

O‘rnatish yoki yig‘ish kerak emas, bu oddiy statik sayt (Three.js r128). Vercelda **Framework Preset: Other** bilan ishlaydi.

Boshqaruv: WASD yoki strelkalar, F tushish va o‘tirish, Shift yugurish, Space drift va sakrash, Y telefon, J faoliyat, I ta’mirlash, M xarita, K garaj, C kamera, G sekin kadr, E gaz quyish va velosiped, 1–4 suhbatda javob, X orqaga qarash, H signal, 1 va 2 burilish chirog‘i, 3 avariya chirog‘i, 4 faralar, 5 radio, R yo‘lga qaytish, T kun vaqti, V ob-havo, N ovoz, L kadr tezligi, Esc menyu.

O‘yin boshida nik so‘raladi, keyin qahramon yaratiladi: erkak yoki ayol, 18 ta yuz, yosh, teri, yuz shakli (14 ta sozlama), soch, soqol, bosh kiyim va kiyimlar. Nik va qahramon shu brauzerda saqlanadi, keyin telefondagi Sozlama bo‘limida yoki menyudagi Qahramon tugmasi bilan o‘zgaradi.

Telefonda o‘yin doim yonboshlab (gorizontal) ochiladi, `qobiq.js` shuni boshqaradi.

Jarima summalari o‘yin uchun, haqiqiy jarimalar emas. Hamma yengil mashina 3D model. Malibu (YHXB ham), Damas, Nexia 1 va Jiguli tayyor modellardan, qolganlari umumiy kuzovni haqiqiy o‘lchamga keltirib, old va orqa tomonini qayta yasab tayyorlangan, ular taxminiy o‘xshatma. Zavod nomlari va belgilari egalariniki, o‘yin ularga aloqador emas.

Hudud 18,2 × 13,2 km: Quvasoy shahri va atrofidagi qishloqlar (Muyon, Pakana, O‘rtaqishloq, Avval, Mash’al, Yangiariq, Rizomahalla, Qal’acha va boshqalar), haqiqiy o‘lchamda.

Yo‘l, bino o‘rni, joy nomlari, adirlar, yer rangi va katta binolarning tom rangi haqiqiy ma’lumotdan olingan. Binolarning balandligi, devorlari va kichik uylarning tomi taxminiy.

## Faoliyat (`faoliyat.js`)

J tugmasi panelni ochadi: taksi, poyga, piyoda yurish, har kuni uchta topshiriq, 11 ta bosqich, kunlik bepul sovg‘a, jarimalar, mashina holati va raqami. Pul faqat o‘yin ichida, haqiqiy pulga hech narsa sotilmaydi.

- **Poyga**: to‘rtta yo‘l haqiqiy ko‘chalardan (`POYGA`, `Net.E` dagi qirralar raqami). `quvasoy.js` qayta tayyorlansa, bu raqamlarni ham yangilash kerak.
- **Zarar**: urilish mashinani ezadi va kuchini kamaytiradi, ta’mirlash pullik.
- **Raqam**: boshida yo‘q, garajdan olinadi (`Nomer`). Raqamsiz mashinani radar jarimaga tortadi.
- **Ob-havo**: [Open-Meteo](https://open-meteo.com/) dan Quvasoyning hozirgi holati olinadi (CC BY 4.0). Javob kelmasa, oxirgi ob-havo qoladi.
- **GPS ovozi**: `gps.mp3` va `ovoz.js`, sun’iy ovoz. [Gapiring by Gapi](https://gapi.uz), [Kyutai Pocket TTS](https://huggingface.co/kyutai/pocket-tts) asosida, CC BY 4.0. Matnlari `tools/ovoz-matn.json` da, yozish `tools/ovoz.mjs`, yig‘ish `tools/ovoz-yig.py`.

## Real hayot

- `soat.js`: Quvasoyning haqiqiy vaqti (UTC+5), hafta kuni va harorati, o‘ng tepada. O‘yindagi kun vaqti ham shunga qarab o‘zgaradi («Haqiqiy vaqt»), menyu yoki telefondan boshqasini tanlasa bo‘ladi. Harorat Open-Meteo’dan, javob kelmasa oyning o‘rtacha qiymati «≈» belgisi bilan chiqadi.
- **Jarima**: pul avtomatik yechilmaydi, faqat yozib qo‘yiladi. O‘yinchi telefondagi Jarimalar bo‘limida yoki inspektor oldida o‘zi to‘laydi. Kamerasiz joyda ham ruxsatdan 20 km/soat oshsa, jarima yoziladi.
- `xizmat.js`: tez yordam (103) va YPX. Qattiq avariyada (`zarba`, 13 m/s dan) tez yordam keladi, shifokorlar savol beradi, rozi bo‘lsa shifoxonaga olib boradi. YPX qoidabuzarni quvib to‘xtatadi, bayonnoma yozadi, yo‘l chetidagi postda boshqa mashinalarni ham tekshiradi. Qochgan uchun alohida jarima. Suhbat javobga qarab ketadi (`ypxSuhbat`, `tezSuhbat`): to‘lash, pul yo‘qligi (hamyon tekshiriladi), rad etish, kechirim so‘rash; umuman bo‘ysunmasa, mashina jarima maydoniga olib ketiladi. Pul hech qachon o‘zi yechilmaydi. Kiyimlar `odam/p16–p18`, `tools/xizmat.py` tayyorlaydi.
- `gaz.js`: metan. Har mashinaning o‘z baki bor (`HAJM` 12 m³, `UZ` 12 km), zapravkada E bilan quyiladi. Tugasa, mashina to‘xtaydi, biroz gaz yetkazib berishni chaqirsa bo‘ladi. Narxlar o‘yin uchun.
- `velo.js`: velosiped. Turgan joyida E bilan minadi yoki telefondagi Garaj bo‘limidan chaqiradi.
- Telefonda piyoda yurish uchun chap tomonda joystik (`#joy`).
- Kirish suratlari `rasm/*.webp`: o‘yinning o‘zidan olingan Quvasoy joylari, `rasm/atlas.svg` — atlas naqshi.

## Ishlar va o‘sish

Telefondagi «Ishlar», «Transport», «Tyuning», «Bank», «Biznesim» va «Radio» ilovalaridan boshlanadi. Umumiy asos `ish.js` da (`Ish.R` ishlar ro‘yxati, `Ish.on` hozirgi ish), yangi ish shu ro‘yxatga qo‘shiladi.

- `pitak.js`: shaharlararo yo‘lovchi. `toy.js`: to‘y korteji. `tyun.js`: tyuning. `radio.js`: radio, o‘yinchining o‘z musiqa fayllari ham (fayl faqat qurilmada qoladi).
- `bank.js`: faqat omonat, kredit yo‘q. `biznes.js`: yo‘l chetida 7 xil biznes ochish.
- `harbiy.js`: harbiy qism, saf buyruqlari, qurol yig‘ish, nishonga otish, qasamyod, unvonlar. Qasamyod matni o‘yin uchun yozilgan, rasmiy matn emas. Turish holatlari `poza.js` da.
- `militsiya.js`: qonunbuzarni to‘xtatish, o‘g‘rini ushlash, janjalni tinchitish. `shifokor.js`: tez yordam chaqiruvlari. Undagi maslahatlar o‘yin uchun soddalashtirilgan.
- `avtobus.js`: sotib olinadigan avtobus va 6 bekatli yo‘nalish. `samolyot.js`: aerodrom va samolyot. Harbiy qism va aerodrom joyi o‘yin uchun o‘ylab topilgan, haqiqatda u yerda ochiq maydon.

## Harakat va ko‘rinish tizimlari

- `zarra.js`: zarrachalar (tutun, uchqun, shisha siniqlari, suv, chang, barg, olov). Bitta chizuvda, hisobi videokartada.
- `avariya.js`: avariya tizimi. Bamper, kapot va oynaklar osilib qoladi yoki uziladi, chiroq o‘chadi, oyna darz ketadi, boshqa mashinalar ham eziladi. Ta’mirlash hammasini joyiga qaytaradi. Sekin kadr (G) ham shu faylda, qattiq urilishda o‘zi yoqiladi.
- `olomon.js`: olomon. Odamlar bozor, skver va eshiklar oldida to‘planadi, guruh bo‘lib yuradi, zebradan o‘tadi, avariyaga qaraydi, tez mashinadan qochadi.
- `traffic.js`: mashinalar bo‘lak almashtiradi, turgan mashinani aylanib o‘tadi, taksi va avtobus chetga to‘xtaydi, burilish va to‘xtash chiroqlari ishlaydi.
- `asfalt.js`: protsedura asfalt. Shovqin teksturasi bir necha o‘lchamda o‘qiladi va `RAMP` dagi rang o‘tishlari (colorramp) orqali rangga aylanadi: och va to‘q joylar, mayda dog‘, yamoq, darz, g‘ildirak izi. Ranglarni shu ro‘yxatda o‘zgartirsa bo‘ladi. Normal map ham shu yerda hisoblanadi: Voronoi (tosh, darz) va Noise balandligidan bo‘rtma (Bump) olinadi, yamoq va yotqizish choklari `wet.js` dagi yo‘l maskasidan keladi. Roughness ham Noise orqali `RAMP` ning oxirgi qatoridan olinadi: quruq asfalt xira, moy va bitum sal silliq, ho‘l joy yaltiroq, ko‘lmak ko‘zgudek.
- `fx.js` ichida ambient occlusion: chuqurlik teksturasidan burchak soyasi hisoblanadi (1.3 m doira mashina tagi va devor oldi uchun, 0.32 m doira bordyur va tirqishlar uchun), yarim o‘lchamda, chuqurlikka qarab tekislanadi. O‘yinchi mashinasi tagida kuzov izi bo‘yicha qo‘shimcha zich soya bor. Namunalar soni `game.js` dagi `QL` ro‘yxatida: `ao` (0 bo‘lsa o‘chadi, eng past sifatda shunday).
- `osmon.js`: HDRI osmon («Shom» vaqti). `osmon/botish.hdr` — Poly Haven’ning `belfast_sunset_puresky` panoramasi (CC0), `botish.jpg` — uning 4K detal qatlami (telefonda `botish-k.jpg`). Yorug‘lik (9 ta sferik garmonika), quyosh va soya yo‘nalishi, tuman rangi, oyna va mashina aksi shu fayldan hisoblanadi. Fayl yuklanmasa, o‘rniga Sky Texture (Nishita usuli) ishlaydi. Boshqa HDRI qo‘yish: `tools/osmon.py fayl.exr osmon/botish`, keyin `Osmon.N` raqamini oshirish. `K` — yorug‘lik kuchi, `KO` — osmon yorqinligi, `AZ` — quyosh botadigan tomon.
- `soya.js`: yumshoq quyosh soyasi. `Soya.BURCHAK` — quyosh burchagi (5°, Blender’dagi Sun > Angle kabi): to‘suvchi narsa qancha uzoq bo‘lsa, soya cheti shuncha xira (eng ko‘pi 0.8 m radius). Namunalar soni `game.js` dagi `QL` ro‘yxatida: `so`.
- `deraza.js`: derazalar nuri (emission). Har bir deraza o‘z raqami bo‘yicha tasodifiy yonadi yoki o‘chiq turadi (`Deraza.ULUSH` — yoniqlar ulushi, 0.46), rangi iliq sariq (`dzRang`), vaqt o‘tishi bilan ayrimlari o‘chib, boshqalari yonadi. Nur yoyilishi (bloom) `fx.js` da: `FX.nur`, eng past sifatda o‘chiq. Fara linzalarining o‘rni `Model.LP` da.
- `qor.js`: qor zarrachalari (particle system). O‘yinchi ustida 110 × 110 m ko‘rinmas tekislik yuradi (`EN`, `BAL`), mayda oq zarrachalar shundan tug‘ilib, har biri o‘z tezligida (`TEZ`, 0.55–1.75 m/s) chayqalib tushadi, o‘lchami `RAD`. Faqat o‘yinchi «Qor» ob-havosini tanlaganda yog‘adi: «Haqiqiy» ob-havo rejimi qorni yoqmaydi.
- `hajm.js`: hajmli nur (volumetric light). Havoda juda yengil tuman bor (`ZICH`, yerdan `BAL` metrda siyraklashadi), mashina faralari esa Spot light konusi (`FARA`: uzunligi `R`, kengligi `co`, havodagi kuchi `havo`, yuzani yoritishi `yuza`). Konus `fx.js` da havoda ham, yo‘l va devorlarda ham hisoblanadi: o‘yinchi mashinasi va eng yaqin 3 ta mashina (kuchsiz qurilmada 2 ta). Nur to‘siqdan o‘tib ketishi mumkin, fara uchun alohida soya hisoblanmaydi.
- `iz.js`: harakat izi (motion blur). `SHUTTER` .5: iz kadr vaqtining yarmiga teng. Kamera, oʻyinchi mashinasi, eng yaqin 6 ta (telefonda 3 ta) yurayotgan mashina va gʻildirak aylanishi alohida hisoblanadi. Trafik gʻildiraklari `gl` (radius, markaz) va `ez.w` (burchak) orqali vertex shaderda aylanadi. Yoqish yoki oʻchirish: `B` tugmasi yoki menyudagi «Harakat izi».
- `rang.js`: rang ishlovi (color grade). View Transform AgX, Look «Medium High Contrast» (three.js `CustomToneMapping` orqali, `tools/agx.py` Blender’ning haqiqiy AgX natijasi bilan solishtiradi), `fx.js` oxirida soyaga sovuq koʻk (`SOYA`), yorugʻ joyga iliq rang (`YORUG`, koʻk osmonga tegmaydi), toʻyinlik (`TOY`) va vinyetka (`VIN`). Vaqtga qarab kuchi `K` da.
- Ho‘l yo‘l: `Asfalt.HOL` — ho‘l joyning roughness qiymati (0.05), `Wet.MQ` — har ob-havoda suv sathi, `uGz` — chiroq izining kuchi. Aks ekran nurlari bilan emas, sahnani yo‘l tekisligiga nisbatan ikkinchi marta chizib olinadi (`Wet.render`), shuning uchun ekranda ko‘rinmay turgan bino va chiroq ham aks etadi. Yo‘l faqat yomg‘irda ho‘l bo‘ladi: 25 soniyada suv yig‘iladi, yomg‘ir to‘xtagach 70 soniyada quriydi (`Wet.step`).
- `wet.js`: ko‘lmak maskasi. Yomg‘irda yo‘l cheti va chuqurlarda suv yig‘iladi, keyin asta quriydi.
- `cars.js`: lak qatlami (clearcoat), yomg‘ir tomchilari va tirnalish. `city.js` va `fx.js`: “Oltin soat” kun vaqti.
- `qism.js`: 20 ta tayyor qism (konditsioner, tarelka, panjara, suv baki, quyosh paneli, bekat, o‘rindiq va boshqalar). Ularning joyi hisoblab qo‘yiladi, haqiqiy joylashuv emas.

## Xarita manbasi

`quvasoy.js` [Overture Maps](https://overturemaps.org) ma’lumotlaridan `tools/prep.py` bilan tayyorlangan. © [OpenStreetMap](https://www.openstreetmap.org/copyright) ishtirokchilari (ODbL), Microsoft ML Buildings.

Daraxtlar joyi, bo‘yi va toj kengligi Meta va World Resources Institute ning [Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/) xaritasidan (CC BY 4.0). Mahallalardagi yetishmagan uylar, devorlar va hovli daraxtlari `tools/mahalla.py` bilan to‘ldirilgan, ular taxminiy. Markazdagi maydon, bozor, masjid hovlisi va favvora joylari Esri World Imagery sun’iy yo‘ldosh suratiga qarab belgilangan, suratning o‘zi o‘yinda ishlatilmaydi.

`yer.js`, `yer.jpg`, `yer2.jpg`: relyef [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, SRTM va boshqalar), yer rangi Sentinel-2. Contains modified Copernicus Sentinel data 2025–2026. Tayyorlovchi skriptlar: `tools/sat.py`, `tools/prep2.py`, `tools/hor.py`.

## Butun hudud (`hudud.js`, `hudud.bin`, `bolak.js`, `nusxa.js`)

Shahar markazi (`quvasoy.js`) atrofidagi yo‘l, bino, daraxt, soy, temir yo‘l va dalalar `tools/hudud.py` va `tools/hudud2.py` bilan tayyorlangan. Manbalari markaznikidek: Overture/OSM, Meta/WRI daraxt xaritasi (`tools/hudud_chm.py`), Terrain Tiles va Sentinel-2 (`tools/hudud_rel.py`). Google xaritasi yoki surati ishlatilmagan.

- `bolak.js` hududni 300 metrlik kataklarga bo‘lib, o‘yinchi yaqinidagisini yuklaydi, uzoqdagisini o‘chiradi.
- `bino/uylar.bin`: Blender’da yasalgan hovli uylari, devor, darvoza va omborlar (`tools/uylar.py`). `nusxa.js` ularni xaritadagi bino o‘lchamiga cho‘zib, joyiga qo‘yadi.
- `bino/hudud.bin`: qishloqlardagi 204 ta maktab, do‘kon va boshqa joylar (`tools/bino.py`).
- **Haqiqiy**: yo‘llar, xaritadagi binolarning o‘rni va o‘lchami, joy nomlari, tepaliklar. **Taxminiy**: binolarning ko‘rinishi va balandligi, tom turi, devor va darvozalar, qishloq do‘konlari, xaritada yo‘q bo‘lgan 10 mingdan ortiq uy (sun’iy yo‘ldosh suratidagi yorug‘ tomlarga qarab qo‘shilgan). Aholi yashaydigan joylar tekislangan.

## Binolar

`bino/bino.bin` Blender bilan tayyorlangan (`tools/bino.py`, turlari `tools/bino_tur.py`), o‘yinga `bino.js` qo‘yadi. Bino o‘rni, shakli va nomi xaritadan olingan, ko‘rinishi (oyna, eshik, peshtoq, rang) ko‘pida turiga qarab taxminan yasalgan. IT Academy hokimlik yonidagi binoda (o‘rni mahalliy odam tomonidan tasdiqlangan).

- **Ochiq suratlarga qarab yasalgan**: IT Academy, SAG Premium, Sherxon, Skver City, Akmal Farm, Neom School, Sohil choyxonasi, Ziyo-Nur, shahar darvozasi, hokimlik, madaniyat markazi, shahar tibbiyot birlashmasi va poliklinika, Dehqon bozori, Islom jome masjidi, "Sementchi" o‘yingohi va darvozasi, Yoshlar bog‘i darvozasi va charxpalagi, "Ona" haykali, sement zavodining minoralari, 1-IDUM, 6-, 8-, 11-, 29- va 90-maktab, 1-son sport maktabi. Suratlarning o‘zi loyihada yo‘q.
- Shulardan poliklinika, "Ona" haykali, charxpalak va o‘yingoh darvozasining aniq o‘rni taxminiy.
- **Nomi haqiqiy, ko‘rinishi taxminiy** (surati topilmadi): vokzal, texnikum, 1-, 4-, 24-maktab, 2-IDUM, chetdagi boshqa maktablar, Prestige School, Stomatologiya, Kolizey, Hamkorbank, Universal bank, Sayohat, Nazirabegim, Don markazi, Optimum Kids, Oila Market, 777 Baliqxona, Fargis.
- Do‘konlarning o‘rni e’lonlardagi manzil va mo‘ljalga qarab topilgan. SAG Premium, Neom School, Fargis, Sayohat, Universal bank, Optimum Kids, Oila Market, 777 Baliqxona va shahar darvozasining aniq o‘rni taxminiy.
- Skver, hokimlik va madaniyat markazi oldidagi maydonchalar `tools/bino_tur.py` da (`skver`, `oldi`, `maysa`). Xaritada binosi yo‘q joylar (stadion, darvozalar, charxpalak, haykal) shu fayldagi `QOSH` ro‘yxatida.

Fayl yuklanmasa, oddiy binolar chiziladi.

### Do‘kon, kafe, bank va boshqa joylar

- Nomli joylar ro‘yxati `tools/joylar.json` da, ularning turlari (yoqilg‘i shoxobchasi, masjid, dorixona, choyxona, bank va h.k.) `tools/bino_joy.py` da yasaladi.
- Nomlar ochiq manbalardan yig‘ilgan. Bir qismi manzili bo‘yicha aniq qo‘yilgan, qolganlari yaqin mo‘ljal bo‘yicha eng yaqin mos binoga qo‘yilgan: ular `quvasoy.js` va `hudud.js` da oxirgi `1` belgisi bilan yozilgan va o‘yin xaritasida “joyi taxminiy” deb chiqadi. Binolar ko‘rinishi turiga qarab yasalgan, surat nusxasi emas.

### Haqiqiy joyiga qo‘yilgan belgilar va binolar (`belgi.js`, `joylar.js`)
- `belgi.js`: piyodalar o‘tish joylari, svetoforlar, kamera arkalari va ikki yo‘nalish orasidagi daraxt qatorlari. Joyi Esri World Imagery sun’iy yo‘ldosh suratiga qarab qo‘lda belgilangan, ba’zilarida bir necha metr xato bo‘lishi mumkin.
- Uy va binolar tomining rangi (`yer.js`, `QT.roof`) shu suratdagi o‘rtacha rangdan olingan. Surat loyihaga qo‘yilmagan.
- `joylar.js`: Madaniyat markazining qizil tomi va hovlisi, Ko‘prikboshi yoqilg‘i shoxobchasi, katta bozor zali, ayvonlari va konteynerlari, hamda mahalliy e’lon suratlariga qarab yasalgan uch do‘kon (dorixona, xo‘jalik mollari, go‘sht markazi). Do‘konlarning mo‘ljali aniq, lekin qaysi uyda ekani taxminiy.

### To‘rt hudud (`mintaqa.js`)

Personajdan keyin o‘yinchi boshlanish hududini tanlaydi: Katta bozor; Kichkina bozor, Kirpichniy, Skver; Pakana; Mirzalar, Bobur, Stansiya. Taksi buyurtmalari shu hudud ichidan beriladi, butun shahar esa ochiq qoladi.

## Mashina modellari

Gentra, Cobalt, Nexia 2, Nexia 3, Onix, Granta, Spark, Matiz, Tracker, Captiva va BYD kuzovlari loyihaning o‘z ishi: `tools/korpus.py` ularni zavod o‘lchamlari (`tools/korpus_r.py`) bo‘yicha noldan yasaydi. Ularning salon va g‘ildiraklari quyidagi asos modellardan olingan.

`mashina/` papkasi quyidagi modellardan Blender (`tools/mashina.py`) bilan tayyorlangan: o‘lchami haqiqiysiga keltirilgan, bo‘laklarga ajratilgan, ranglari almashtirilgan, soddalashtirilgan. Hammasi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [Objaverse](https://huggingface.co/datasets/allenai/objaverse) to‘plamidan olingan.

- Malibu: ["Chevrolet Malibu Premier 2022"](https://sketchfab.com/3d-models/55aa80115ee04aa79c802f3baf454326), Type_S
- Damas: ["Chevrolet Damas"](https://sketchfab.com/3d-models/70f8556e4b3840e7b975f0e000b54757), own.guest
- Nexia 1: ["Daewoo - Nexia\Cielo"](https://sketchfab.com/3d-models/90006f59fd594d2b95f1469f651491f1), SevKa
- Gentra, Cobalt, Nexia 2, Nexia 3, Onix, Granta saloni: ["Generic sedan 2010 - Low poly model"](https://sketchfab.com/3d-models/7fd6e15785fa4aa9bfd6e31eb7c97ba6), DanielZhabotinsky
- Spark, Matiz saloni: ["Modern Hatchback - Low Poly model"](https://sketchfab.com/3d-models/055ff8a21b8d4d279debca089e2fafcd), DanielZhabotinsky
- Tracker, Captiva, BYD saloni: ["2015 Hyundai Tucson"](https://sketchfab.com/3d-models/7674a3bd168a451daf73fc0a33d39589), razor24
- Sport kupe: ["Fictional supercar - V12 Goblin"](https://sketchfab.com/3d-models/0a20e49ad5774d778567cb5c3f345786), ollitei
- Jiguli: ["Old Car - VAZ 2107"](https://sketchfab.com/3d-models/91270dab9d1a47c7ba7ffaaf8c8b0beb), prephonat

Asosdan haqiqiy mashinaga o‘tkazish `tools/kuzov.py` da: `tools/olcham.json` dagi o‘lchamlarga cho‘zadi, old va orqa tomonini (fara, panjara, bamper, chiroq) va g‘ildiraklarni yangidan yasaydi. Yengil nusxa uchun `meshoptimizer` kerak.

Gentra, Cobalt, Nexia 2, Nexia 3, Spark, Onix, Granta, BYD Song Plus, Tracker, Captiva va Matiz ning old va orqa tomonidagi shakllar (fara, panjara, belgi, yozuv) `tools/yuz_r.py` da: ochiq suratlar o‘lchov uchun ishlatilgan (Captiva orqasi bundan mustasno, u taxminiy), suratlarning o‘zi loyihada yo‘q.

Do‘kon peshtaxtalari, bannerlari va mollari `tools/dokon_3d.py`, `tools/dokon.py` va `tools/bino_dokon.py` da yasalgan. Ular o‘ylab topilgan umumiy ko‘rinish, aniq do‘konning nusxasi emas.

`<id>.bin` o‘yinchi mashinasi, `<id>-l.bin` trafik va soya uchun yengil nusxa. Fayl yuklanmasa, kod bilan chizilgan mashina qoladi (`Model`, `cars.js`).

## Odam modellari

`odam/` papkasi [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) modellaridan `tools/odam.py` va `tools/qosh.py` bilan tayyorlangan (MIT, © 2020 Microsoft, matni `odam/LICENSE.txt` da). Do‘ppi naqshi va ro‘mol ranglari shu o‘yin uchun qilingan.

Avvalgi New York shahri git tarixida, `699f5d0` commitida turibdi.

Ko‘chadagi piyodalar (`piyoda.js`, `odam/p0`–`p15`) ham shu Rocketbox odamlaridan yengillashtirib tayyorlangan.

## Telefon

- Telefon videokartasi teksturani past aniqlikda o‘qigani uchun soyalar yo‘l-yo‘l bo‘lib qolardi: endi hamma shader `highp` bilan o‘qiydi.
- Telefonning o‘z sifat darajalari bor (`game.js`, `QL`): o‘yin sekinlashsa avval bezaklar kamayadi, tasvir tiniq qoladi.
- Telefon tik turganda o‘yin 90° buriladi, ro‘yxatlarni surish `qobiq.js` da qilinadi.
