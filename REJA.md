# Toshkent City: ishlar rejasi

Maqsad: Toshkent City'ni haqiqiysiga o'xshatib, 1:1 o'lchamda qurish. Eng muhimi haqiqiylik va haydash hissi, o'yin rejimlari keyin.

Ishlash qoidalari va kim qaysi faylga javob berishi: [PROMPT-toshkent-city.md](PROMPT-toshkent-city.md). Holat 2026-12-24 kuni yozilgan.

## Tayyor
- [x] Yo'llar, yer balandligi, Furqat ko'chasidagi yer osti yo'llari
- [x] Nest One, Hilton, Bomi, SQB, Asaka, Aloqabank
- [x] Tashkent City Mall, Summit, Fairmont
- [x] Park: daraxtlar, yo'laklar, ko'priklar, amfiteatr; ko'l va favvora; Kongress-xoll
- [x] Planetariy
- [x] Xalqlar do'stligi saroyi va metro kirishi
- [x] Navoiy ko'chasi: daraxtlar, svetoforlar, belgilar, bekatlar
- [x] Alisher Navoiy opera teatri: `tashkent-opera.js`. Old tomoni surat va videoga solishtirilgan
- [x] Eski teleminora: `tashkent-tvtower.js`. Uchi suratlardan 204 m chiqdi
- [x] Central Plaza, Park in Mall, yonidagi Agrobank va Park Inn minoralari: `tashkent-plaza.js`
- [x] Toshkent City yagona va asosiy xarita, kirish kadri shu xaritada

## Qurilyapti
- [ ] Furqat, Islom Karimov va Olmazor ko'chalarining ko'rinishi: `tashkent-streets.js`. Kod hozir faqat Navoiyga moslangan (`ready`, `trees`), shimoldan janubga ketadigan Furqat va Olmazor uchun avval umumlashtirish kerak
- [ ] Oddiy binolar: Navoiy bo'yidagi birinchi qator bor, qolgan ko'chalar qoldi: `tashkent-blocks.js`. Old tomon faqat shimol yoki janubga qaraydi deb hisoblangan, buni ham umumlashtirish kerak
- [ ] Mashinalar, odamlar va tungi yoritish: loyihada hali kodi yo'q

## Navbatda
### 1. Chizilmagan joylar, muhimligi bo'yicha
2026-12-24 kuni xaritadan hisoblangan: 140 ga yaqin bino konturi bo'sh edi, shundan keyin teleminora, Central Plaza va Park in Mall qurildi. Qavs ichida x, z.

**A. Eng kerakli**
- [ ] MB City turar joylari: Furqat bo'yidagi uchta uzun hovlili korpus (-389, 254), (-370, 73), (-354, -117). Neoklassik uslub, 7-8 qavat, pastda do'konlar, orasida ikki ravoqli darvozalar
- [ ] MB City'ning park tomondagi to'rtta kichik hovlili korpusi va Holiday Inn: OSM'da konturi yo'q, sun'iy yo'ldosh suratidan olinadi
- [ ] O'zbekiston davlat konservatoriyasi (610, 274), 10 500 m²: `tashkent-conservatory.js`

**B. Kerakli**
- [ ] Milliy olimpiya qo'mitasi (616, 24): `tashkent-olympic.js`
- [ ] Yoshlar teatri (648, -344): `tashkent-youth-theatre.js`
- [ ] Milliy teleradiokompaniya (590, 486), 9 200 m²
- [ ] Alisher Navoiy haykali (657, -434): `tashkent-navoi.js`. Joyini OSM'dan tekshirish kerak.
- [ ] Zargar ko'chasi bo'yidagi 10 ta bino
- [ ] Ichki ko'chalarni bezash: daraxt, belgi, to'xtash joylari

**C. Keyinroq**
- [ ] Navoiy ortidagi ichki kvartal binolari (z -330 dan -370 gacha)
- [ ] Nest One ofisi (393, 458), Uzbekfilm (638, -238), Iqtisodiyot universiteti (114, 654)
- [ ] Abay, Afrosiyob, Uqchi va G'ofurov ko'chalaridagi oddiy binolar

**D. Ahamiyatsiz, oddiy quti shakli ham yetadi**
- [ ] Furqatning g'arbidagi Qoratosh va Yalonkor mahallalari
- [ ] Xarita chetidagi binolar: Turon bank, Uztelecom, poliklinika, BTS Express
- [ ] Hovlilardagi mayda uylar

### 2. Haydash hissi
- [ ] Shahar ovozi: boshqa mashinalar, favvora, tunnel ichidagi aks-sado
- [ ] Yo'l notekisliklari: choklar, lyuklar, yamoqlar; ruldagi va kuzovdagi titrash
- [x] Ko'zgular va kamera harakati
- [ ] Salondan ko'rinish: oynadagi aks

### 3. Tezlik
- [ ] Ko'cha daraxtlarini uzoqda soddalashtirish: bitta chinor hozir uzoqda ham 812 uchburchak
- [ ] Hamma ish qo'shilgach tezlikni qayta o'lchash. Maqsad: Intel Iris Xe, 1280x720 da 60 fps (kadr 16,7 ms dan oshmasin)
- [ ] Telefonda tekshirish

### 4. Yakuniy yig'ish
- [ ] Binolar bir-biriga va yo'llarga tushib qolmaganini, to'qnashuvlarni butun xarita bo'yicha tekshirish
- [ ] Eskirgan matn va kodni tozalash, README'ni yangilash
- [ ] `tashkent-map` branchini `main` ga qo'shish

## Taxminiy joylar
Aniq manba topilsa tuzatiladi.
- Opera: orqa tomoni, soyabon va yon arkalarning aniq chiqishi, favvora otilishi, gul va butalar turi
- Yer osti yo'llarining chuqurligi (6,6 m)
- Planetariyning shimoliy tomoni: surati topilmadi
- Parkdagi alohida daraxtlar, skameykalar va "Tashkent City" yozuvining aniq joyi
