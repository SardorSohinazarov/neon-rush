# Toshkent City: hamma chatlar uchun umumiy qoidalar

Neon Rush o'yinining asosiy xaritasi Toshkent City'ni (eski Codex xaritasi o'chirilgan, bu yagona xarita, `?map=claude` havolasi ham ishlayveradi) bir nechta chat birga quryapti. O'yin brauzerda ishlaydi (Three.js r160 + cannon-es, oddiy `<script>` fayllar, `file://` orqali ham ochilishi shart). Eng muhimi: haqiqiy hayotga o'xshashlik va haydash hissi. Foydalanuvchiga o'zbekcha javob ber.

**Faqat o'zingga berilgan ishni qil.** Tugatgach to'xta va qisqa hisobot ber, boshqa chatning ishini boshlama.

## Kim nima qiladi
| Ish | Fayllar |
|---|---|
| Tayyor: Nest One, Hilton, Bomi, SQB, Asaka, Aloqa, park, planetariy, opera, Xalqlar do'stligi saroyi, teleminora, Central Plaza, Park in Mall, Agrobank, Park Inn | `tashkent-nest.js`, `tashkent-hilton.js`, `tashkent-towers.js`, `tashkent-banks.js`, `tashkent-park.js`, `tashkent-planetarium.js`, `tashkent-opera.js`, `tashkent-saroy.js`, `tashkent-tvtower.js`, `tashkent-plaza.js` |
| Mall chati: Tashkent City Mall va ko'chalar ko'rinishi (ishlayapti) | `tashkent-mall.js`, `tashkent-streets.js` |
| Traffic chati: mashinalar, odamlar, tungi yoritish (ishlayapti) | o'zi ochgan fayllar |
| 1-chat: konservatoriya | `tashkent-conservatory.js` |
| 2-chat: Olimpiya qo'mitasi, Yoshlar teatri, Navoiy haykali | `tashkent-olympic.js`, `tashkent-youth-theatre.js`, `tashkent-navoi.js` |
| 3-chat: oddiy binolar | `tashkent-blocks.js` |

## Fayllar bilan ishlash
- Faqat o'z faylingni yoz. Jadvaldagi boshqa fayllarga va Codex fayllariga tegma: `lake.js`, `congress.js`, `garage.js`, `test-physics.cjs`. `tashkent-terrain.js` va `vehicle.js` ga ham tegma.
- `tashkent-kit.js` ga faqat yangi imkoniyat qo'shish mumkin, borini o'zgartirma.
- Umumiy fayllarga (`index.html`, `tashkent.js`, `README.md`) faqat kerakli qatorni qo'sh. Tahrirdan oldin o'sha joyni qayta o'qi. Faylni eski nusxadan butunlay qayta yozma, boshqalar qo'shgan qatorlarni saqla.
- Yangi funksiya nomlari butun loyihada yagona bo'lsin: fayllar oddiy skript, nomlar to'qnashsa o'yin ochilmaydi. Fayl yuklanayotganda `tashkentData` ni ishlatma, uni faqat funksiya ichida o'qi.
- Commit va push qilma. Boshqa chat ochgan server yoki dasturni to'xtatma, o'zingga bo'sh port ol.
- Boshqa chatning xatosini ko'rsang, o'zing tuzatma, foydalanuvchiga ayt.

## Koordinatalar
- Metrda: x sharqqa, z janubga, y yuqoriga. `x=(lon-69.248)*83640`, `z=190-(lat-41.315)*111100`. Xarita ±660 m.
- Yer balandligi `surface(x,z)`. Yer tekis emas, shuning uchun har narsani shu balandlikka qo'y.
- Yo'l, yo'lak va bino konturlari `tashkent.data.js` da: `roads`, `paths`, `crossings`, `buildings` (`p` kontur, `h` balandlik, `name`).

## Binoni qurish usuli
1. Internetdan binoning har tomondan suratlarini topib ko'r. Qaysi tomoni surati topilmasa, ayt.
2. Kontur va o'lchamni `tashkent.data.js` yoki OpenStreetMap'dan ol.
3. OSM'dagi balandlikka ishonib qolma: Bomi 160 m deb yozilgan, suratdan 120 m atrofida chiqdi. Qavatlarni sana yoki konturi ma'lum qo'shni bino bilan solishtir.
4. Binoni `tashkent-kit.js` yordamida qur, shunda u bir nechta chizish buyrug'i bilan chiqadi. Namuna: `tashkent-banks.js`. Funksiya ko'rinishi `buildTashkentX({T,kit,buildings,surface})`. Uni `tashkent.js` dagi `for(const build of [...])` ro'yxatiga, faylni `index.html` da `tashkent.js` dan oldin qo'sh.
5. To'qnashuv uchun `kit.solid(...)` ishlat. Yo'l va yo'laklar bino ichidan o'tib qolmasin.
6. Binoni alohida sahifada chiz va bir necha tomondan suratlar bilan solishtir. O'xshamasa tuzat, keyin ko'rsat.

## Tezlik
- Butun xaritaga yoyilgan narsani (daraxt, belgi, bino guruhi) bitta katta bo'lak qilma: orqadagi qismi ham har kadrda chiziladi. 80-165 m kataklarga bo'l.
- Tayyor yordamchilar `tashkent-kit.js` da: `tashkentCells(T,parent,data,material,{cell,far})` uchburchaklarni kataklarga bo'ladi, `tashkentLevels(T,[[yaqin,0],[uzoq,metr]])` uzoqda soddaroq variantni ko'rsatadi. Namuna: `tashkent-park.js` dagi daraxtlar.
- Daraxtning yaqin varianti ko'pi bilan 250 uchburchak, uzoq varianti 40-90 bo'lsin.

## Tekshirish
- `node --check` va `node test-physics.cjs` (xatosiz tugashi kerak).
- O'yinni `?map=claude` bilan bir marta och, konsolda xato yo'qligini ko'r. O'yinni o'zing o'ynab sinama, sinashni foydalanuvchi qiladi.
- Yaqin yo'llardan mashina to'siqsiz o'tishini va devorlar uni to'xtatishini kod orqali tekshir.
- Chizish buyruqlari sonini (`renderer.info.render.calls`) oldin va keyin yozib ol. Takrorlanadigan narsalarni `InstancedMesh` bilan chiz.
- Faylni o'zgartirsang, `index.html` da uning `?v=` raqamini yangila.
- Hisobotda nima suratdan o'lchangan, nima taxminiy ekanini ochiq ayt.
