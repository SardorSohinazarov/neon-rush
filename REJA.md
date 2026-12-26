# Toshkent City: ishlar rejasi

Maqsad: Toshkent City'ni haqiqiysiga o'xshatib, 1:1 o'lchamda qurish. Eng muhimi haqiqiylik va haydash hissi, o'yin rejimlari keyin.

Ishlash qoidalari va kim qaysi faylga javob berishi: [PROMPT-toshkent-city.md](PROMPT-toshkent-city.md). Holat 2026-12-25 kuni kod bilan solishtirilgan.

## Tayyor
- [x] Yo'llar, yer balandligi, Furqat ko'chasidagi yer osti yo'llari
- [x] Nest One, Hilton, Bomi, SQB, Asaka, Aloqabank
- [x] Tashkent City Mall, Summit, Fairmont
- [x] Park: daraxtlar, yo'laklar, ko'priklar, amfiteatr; ko'l va favvora; Kongress-xoll
- [x] Planetariy
- [x] Xalqlar do'stligi saroyi va metro kirishi
- [x] O'zbekiston va Xalqlar do'stligi metro bekatlarining soyabonli kirishlari (tashqi ko'rinishi). Odamlar tushib-chiqishi keyinga qoldirildi
- [x] Navoiy ko'chasi: daraxtlar, svetoforlar, belgilar, bekatlar
- [x] Alisher Navoiy opera teatri: `tashkent-opera.js`. Old tomoni surat va videoga solishtirilgan
- [x] Eski teleminora: `tashkent-tvtower.js`. Uchi suratlardan 204 m chiqdi
- [x] Central Plaza, Park in Mall, yonidagi Agrobank va Park Inn minoralari: `tashkent-plaza.js`
- [x] Ko'cha bo'yidagi oddiy binolar: Navoiy, Furqat, Islom Karimov, Olmazor, Zargar va Xadra; MB City korpuslari, Holiday Inn, Nest One ofisi, Uzbekfilm, Iqtisodiyot universiteti, teleradiokompaniya: `tashkent-blocks.js`
- [x] Salondagi ko'zgular va kamera harakati
- [x] Toshkent City yagona va asosiy xarita, kirish kadri shu xaritada

## Ishlar
Har ish alohida chatda bajariladi. Bir bosqichdagi ishlar bir-birining asosiy fayliga tegmaydi, shuning uchun birga ketaveradi. Keyingi bosqich oldingisi tugab, commit qilingach boshlanadi. Qavs ichida x, z.

### 1-bosqich: hozir, birga
**1-ish. Asosiy ko'chalarni bezash.** Fayl: `tashkent-streets.js`
- [ ] Kodni istalgan yo'nalishdagi ko'chaga moslash: hozir `ready` va `trees` faqat Navoiy chizig'iga (`z=at+slope*x`) bog'langan. Navoiy ko'rinishi o'zgarmasin
- [ ] Furqat: daraxtlar, svetoforlar, belgilar, bekatlar, chiqindi qutilari. Tunnel ichiga va uning devoriga narsa tushmasin
- [ ] Islom Karimov, keyin Olmazor (Botir Zokirov)
- Har ko'chadan keyin to'xtab hisobot berish. Svetofor va bekatlar joyi OSM'dan, daraxtlar havodan olingan suratdan

**2-ish. Konservatoriya.** Fayl: `tashkent-conservatory.js`
- [ ] O'zbekiston davlat konservatoriyasi (610, 274), konturi `tashkentData.buildings[13]`

**3-ish. Kichik mashhur joylar.** Fayllar: `tashkent-olympic.js`, `tashkent-youth-theatre.js`, `tashkent-navoi.js`
- [ ] Milliy olimpiya qo'mitasi (616, 24), konturi `buildings[59]`
- [ ] Yoshlar teatri (648, -344), konturi `buildings[50]`
- [ ] Alisher Navoiy haykali (657, -434): konturi yo'q, joyini avval OSM'dan tekshirish kerak

**4-ish. Boshqa mashinalar.** Fayl: `tashkent-traffic.js`
- [ ] Mashinalar asosiy yo'llarda `roads` chiziqlari bo'ylab o'z tomonida yuradi, bir-biriga va o'yinchiga urilmay sekinlashadi, svetoforda to'xtaydi
- [ ] Yer osti yo'lida to'g'ri balandlikda yuradi, xarita chetida ko'zga tashlanmay yo'qoladi
- [ ] O'yinchi ursa, to'qnashuv sezilsin. O'yinchi mashinasining fizikasi o'zgarmasin
- Svetofor joylari `tashkentStreets.signals` dan faqat o'qiladi: 1-ish yangi svetofor qo'shsa, o'zi ishlab ketsin

### 2-bosqich: 1-bosqich tugagach
**5-ish. Tungi yoritish.** Fayl: `tashkent-night.js`
- [ ] Tun rejimi: osmon, ko'cha chiroqlari, derazalar, o'yinchi va boshqa mashinalar faralari. Kunduzgi ko'rinish o'zgarmasin
- Har chiroqqa alohida `PointLight` qo'yilmaydi, bu juda sekin

**6-ish. Ovoz va yo'l hissi.** Fayllar: `tashkent-feel.js`, `game.js`
- [ ] Shahar ovozi: boshqa mashinalar, favvora, tunnel ichidagi aks-sado
- [ ] Yo'l choklari, lyuklar va yamoqlar, ularga mos ruldagi va kuzovdagi titrash
- [ ] Salonda oynadagi aks
- `vehicle.js` faqat boshqa yo'li bo'lmasa o'zgartiriladi

**7-ish. Odamlar.** Fayl: `tashkent-people.js`
- [ ] Yo'laklarda va bekatlarda yuradigan odamlar. Ular yo'lga faqat piyodalar o'tish joyida chiqadi

**8-ish. Ichki ko'chalar va qolgan binolar.** Fayllar: `tashkent-streets.js`, `tashkent-blocks.js`
- [ ] Zargar, Xadra, Yangi Toshkent va Uqchi: daraxt, belgi, to'xtash joylari
- [ ] Abay, Afrosiyob, Uqchi va G'ofurov ko'chalari bo'yidagi oddiy binolar
- [ ] Xarita chetidagi binolar, g'arbdagi mahallalar va hovlilardagi uylar: oddiy quti shakli yetadi

### 3-bosqich: oxirida, bitta chat
**9-ish. Yakuniy yig'ish.** Hamma fayl; boshqa chatlar to'xtagan bo'lishi kerak
- [ ] Binolar bir-biriga va yo'llarga tushib qolmaganini, devorlarni butun xarita bo'yicha tekshirish
- [ ] Ko'cha daraxtlarini uzoqda soddalashtirish: bitta chinor uzoqda ham 812 uchburchak
- [ ] Tezlikni qayta o'lchash. Maqsad: Intel Iris Xe, 1280x720 da 60 fps (kadr 16,7 ms dan oshmasin)
- [ ] Telefonda tekshirish: foydalanuvchi sinaydi
- [ ] Eskirgan matn va kodni tozalash. README'dagi "qolgan joylar" ro'yxati eskirgan, uni shu fayl bo'yicha to'g'rilash
- [ ] Foydalanuvchi ruxsat bersa, `tashkent-map` branchini `main` ga qo'shish

## Taxminiy joylar
Aniq manba topilsa tuzatiladi.
- Opera: orqa tomoni, soyabon va yon arkalarning aniq chiqishi, favvora otilishi, gul va butalar turi
- Yer osti yo'llarining chuqurligi (6,6 m)
- Planetariyning shimoliy tomoni: surati topilmadi
- Parkdagi alohida daraxtlar, skameykalar va "Tashkent City" yozuvining aniq joyi
