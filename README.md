# Gazini bos

O‘yin WebGL ishlaydigan brauzer talab qiladi. Kompyuterda index.html faylini Chrome yoki Edge bilan oching.

Telefonda saytni ochib, telefonni yoniga burang. Chapdagi strelkalar rulni boshqaradi. Gaz, tormoz va drift tugmalarini rul bilan birga bosib turish mumkin. Orqaga yurish uchun to‘xtagandan keyin tormozni bosib turing. Brauzer qo‘llasa, Ekran tugmasi to‘liq ekran rejimini yoqadi.

| Tugma | Amal |
| --- | --- |
| W / S | Gaz, tormoz va orqaga yurish |
| A / D | Rul |
| Space | Qo‘l tormozi |
| C | Salon yoki tashqi kamera |
| M | Avtomatik yoki qo‘lda uzatma |
| Q / E | Uzatmani pasaytirish yoki oshirish |
| G | Tasvir sifati: Avto, 360p, 480p, 720p, 1080p |
| R | Tiklash |
| P | Poyga; poyga paytida qaytadan boshlash |
| Esc | Pauza |

O‘yin salon ichidan boshlanadi. Atrofga qarash yoki tashqi kamerada mashinani aylantirib ko‘rish uchun sichqoncha bilan sudrang.

Xaritani tekshirish uchun: o‘yin shu kompyuterda ochilganda (`index.html` fayli yoki `localhost`) V tugmasi shaharni yuqoridan ko‘rsatadi. Nashr qilingan saytda bu imkoniyat yo‘q. Kodi `local-view.js` da.

Three.js r160 va cannon-es 0.20.0 kutubxonalari loyiha bilan birga tarqatiladi. Litsenziyalar three-LICENSE.txt va cannon-LICENSE.txt fayllarida.

## Menyu

`menu.js`: sayohat yoki poyga, mashina va rang tanlash, pauza, marra jadvali. Shahar faqat **Boshlash** bosilgandan keyin yuklanadi. 3D salon `showroom.js` da: ko‘rilgan mashinalar xotirada turadi, o‘yin boshlanganda esa sahifa yangilanib, xotira shaharga bo‘shatiladi.

Yangi mashina: `profiles.js` ga fizikasi, `menu.js` dagi `menuCars` ga nomi va o‘lchangan tezligi, `<nom>-show.webp` surati qo‘shiladi. Qatordagi o‘rni ko‘rsatkichlaridan o‘zi chiqadi.

## Koenigsegg Agera RS (archived exterior)
[Koenigsegg Agera RS](https://sketchfab.com/3d-models/koenigsegg-agera-rs-a30e098257254fcfa1323f2841e26d13) by [RongstadJ](https://sketchfab.com/RongstadJ), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Adapted for Gazini bos with compressed textures, rescaled geometry, articulated wheels and spoiler, and brake lighting.
Rebuild the offline asset with Node and sharp installed using `node pack-agera.cjs koenigsegg_agera_rs.glb`.

## Toshkent City xaritasi

O‘yinning asosiy xaritasi, o‘yin ochilganda o‘zi yuklanadi. Yo‘llar 1:1 masshtabda. Yer balandligi NASA SRTM (30 m) ma’lumotidan, binolar shovqini tozalangan; aniqligi bir necha metr. Furqat ko‘chasi Navoiy va Islom Karimov ko‘chalari ostidan o‘tadi, bu yer osti yo‘llarining chuqurligi (6,6 m) taxminiy. Nest One 266,5 m (shpil uchigacha), konturi OpenStreetMap’dan, tom pog‘onalari va fasadi suratlar bo‘yicha taxminiy. Kodi `tashkent.js`, `tashkent-terrain.js`, `tashkent-kit.js` (binolar uchun umumiy qismlar), `tashkent-nest.js`, `tashkent-hilton.js`, `tashkent-towers.js` (Bomi va SQB), `tashkent-banks.js` (Asaka va Aloqabank), `tashkent-mall.js` (Tashkent City Mall, Summit, Fairmont va Residence; konturlari OpenStreetMap’dan, qavat va fasadlari suratlardan), `tashkent-saroy.js` (Xalqlar do‘stligi saroyi, maydoni va shu nomdagi metro binosi; saroy xarita chegarasidan tashqarida, haqiqiy joyida turadi), `tashkent-opera.js` (opera teatri, favvorasi va oldidagi gulzor; shakli suratlar va bosh rejadan), `tashkent-tvtower.js` (eski teleminora), `tashkent-plaza.js` (Central Plaza, Park in Mall, Agrobank va Park Inn; balandlik va joylari ko‘cha suratlaridan), `tashkent-planetarium.js` (planetariy), `tashkent-blocks.js` (ko‘cha bo‘yidagi oddiy binolarning birinchi qatori, Navoiy, Furqat, Islom Karimov, Olmazor va Zargar hamda Navoiy bilan Zargar orasidagi Xadra kvartali, MB City’ning park tomonidagi to‘rt hovlili korpusi va Holiday Inn; oxirgi beshta bino konturi sun’iy yo‘ldosh tasviridan taxminiy, qolganlari OpenStreetMap’dan, qavat va fasadlari ko‘cha suratlaridan, ko‘rinmagan joylari taxminiy), `tashkent-ground.js` (yer: o‘t va tuproq ranglari, binolarning yerdagi soyasi; yuklanayotganda bir marta hisoblanadi), `tashkent-stadium.js` (Paxtakor stadioni va yonidagi sport maydonchalari), `tashkent-landmarks.js` (xaritadan tashqaridagi, yo‘ldan ko‘rinadigan binolar: sirk, Banklar assotsiatsiyasi minorasi, Humo Arena; konturlari OpenStreetMap’dan, balandligi suratlardan hisoblangan, ko‘rinmagan joylari taxminiy), `tashkent-around.js` (xarita atrofidagi haqiqiy shahar: binolar, ko‘chalar, daraxtlar va chetdagi tuman; bino konturlari OpenStreetMap’dan, u yerda yo‘qlari Microsoft Global ML Building Footprints’dan (ikkalasi ODbL), to‘rtdan uch qismining balandligi, daraxtlar va ranglar taxminiy; ma’lumotni yangilash: `node build-around.cjs - fayl.csv.gz`, fayl manzili skript boshida, faylsiz faqat OpenStreetMap binolari qoladi), `tashkent-tunnel.js` (Furqat ko‘chasi janubiy tunnelining chiqishi: xaritadan tashqaridagi Bunyodkor ko‘chasi bo‘lagi; yo‘llar OpenStreetMap’dan, o‘rtadagi qayrilish joyi, belgi, panjara va yerning tekisligi taxminiy), `tashkent-park.js` (park: daraxtlar, chiroqlar, ko‘priklar, pavilyonlar; hovlilardagi daraxtlar ham shu yerda, ularning joyi taxminiy) va `maps.js` ichida, ma’lumotni yangilash: `node build-tashkent.cjs` (internet kerak). Ko‘cha bezagi (daraxtlar, svetoforlar, belgilar, bekatlar) `tashkent-streets.js` da, hozircha faqat Navoiy ko‘chasi: svetofor va bekatlar joyi OpenStreetMap’dan, ko‘rinishi suratlardan.

Xarita ma’lumoti © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

### Navbatdagi ishlar

Xaritada hali chizilmagan joylar, muhimligi bo‘yicha. To‘liq reja va koordinatalar: [REJA.md](REJA.md).

**A. Eng kerakli**
1. Furqat ko‘chasidagi uchta katta bino (MB City)
2. MB City’ning park tomondagi korpuslari va Holiday Inn
3. O‘zbekiston davlat konservatoriyasi

**B. Kerakli**

4. Milliy olimpiya qo‘mitasi
5. Yoshlar teatri
6. Milliy teleradiokompaniya
7. Alisher Navoiy haykali
8. Zargar ko‘chasidagi 10 ta bino
9. Ichki ko‘chalardagi daraxt, belgi va to‘xtash joylari

**C. Keyinroq**

10. Navoiy ko‘chasi ortidagi ichki binolar
11. Nest One ofisi, Uzbekfilm, Iqtisodiyot universiteti
12. Abay, Afrosiyob, Uqchi va G‘ofurov ko‘chalaridagi oddiy binolar

**D. Ahamiyatsiz** (oddiy quti shakli ham yetadi)

13. Furqatning g‘arbidagi mahallalar
14. Xarita chetidagi bank, poliklinika va idoralar
15. Hovlilardagi mayda uylar

## Poyga

Bosh menyudan, pauzadan yoki **P** bilan ochiladi; raqiblar soni (0–5) va kuchi (oson, o‘rta, qiyin) tanlanadi. Trassa 5,6 km: Islom Karimov, Abay, Navoiy, Furqat ko‘chalari, Bunyodkor shohko‘chasi ostidagi tunnel, undan keyin qayrilish va yuqoridagi yo‘l bilan qaytish. To‘rtta nazorat nuqtasi bor (N1–N4). Trassadan chiqqan mashina o‘sha joyga qaytmaguncha masofa hisoblanmaydi. Poyga vaqtida ko‘chadagi trafik olib turiladi.

Raqiblar bilan bir aylana yuriladi: siz oxirgi o‘rindan boshlaysiz, ekranda o‘rningiz, xaritada raqiblar, oxirida natijalar jadvali chiqadi. Raqiblar o‘yinchi mashinasi sinfidan olinadi (Gentra–Cobalt, Malibu–G63, Agera). 0 tanlansa, poyga vaqtga qarshi: har bir mashinaning rekordi brauzerda saqlanadi.

Kodi `race.js` da, raqiblarning haydashi `race-rivals.js` da (uch daraja: `raceLevels`). Yo‘llar o‘zgarsa, `node build-race.cjs` trassani (`race-track.data.js`) qayta yasaydi, `node test-race.cjs` uni har bir mashina fizikasi bilan aylanib, `node test-rivals.cjs` esa raqiblarni tekshiradi.

## Mashina fizikasi

Ekranning pastidagi ro‘yxatdan profilni tanlang. O‘yin qaytadan boshlanadi. Profilni havolada ham tanlash mumkin (`?car=agera`, `?car=malibu`, `?car=g63`). Har bir profil o‘z kuzovi va salonini yuklaydi. Agera RS fizikasi bilan Chimera kuzovi va saloni ishlatiladi. Malibu 2LZ uchun Malibu XL, 2020 G63 uchun 2019 G63 fizika sozlamalari saqlangan.

Yangi mashina qo‘shish uchun `profiles.js` ichida mavjud profilni yangi kalitga nusxalang. `frontDrive` old o‘qqa uzatiladigan moment ulushi, `rearShare` esa orqa o‘qdagi statik og‘irlik ulushi. `height` og‘irlik markazi balandligi. O‘lchamlar metrda, massa kg, quvvat kW. `torque` nuqtalarini RPM bo‘yicha o‘sish tartibida Nm bilan yozing. `ratios` birinchi elementi orqaga yurish nisbatidir. `springs`, `damping` va `corner` juftliklarida old o‘q birinchi turadi. `limit` km/soatda, elektron cheklovsiz avtomobil uchun null.

Manbalar:
- [Koenigsegg Agera RS](https://www.koenigsegg.com/technical-specifications-agera-rs) — benzinli dvigatel bo‘limi, massa, aerodinamika, shina va baza.
- [Chevrolet Uzbekistan Malibu XL](https://chevrolet.uz/storage/images/catalog_auto/14/broshura-chevrolet-malibu-xl.pdf) — 174 kW, 350 Nm, 2.83 m baza, 220 km/soat.
- [Mercedes-AMG G63 2019](https://media.mbusa.com/news/2019-mercedes-amg-g63-specifications) — massa, 40/60, dvigatel va 9 uzatma nisbati.

Malibu massasi, ayrim uzatma nisbatlari, moment egri chiziqlari, og‘irlik markazi, shina ilashishi, aerodinamik qarshilik va osma sozlamalari simulyatsiya uchun taxminiy. Yangi profilni `test-physics.cjs` dagi ro‘yxat va tezlanish maqsadlariga qo‘shib, `node test-physics.cjs` bilan tekshiring.

## 3D model credits

- [2021 Chevrolet Malibu 2LZ Premier](https://sketchfab.com/3d-models/2021-chevrolet-malibu-2lz-premier-c1e8e127ce114b14a166e93100642424) by twr422, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [2020 Mercedes-Benz G-Class AMG G 63](https://sketchfab.com/3d-models/2020-mercedes-benz-g-class-amg-g-63-64db1862be754722bbf4f23695bf06a5) and [2024 Koenigsegg Chimera](https://sketchfab.com/3d-models/2024-koenigsegg-chimera-0ddda2cb52254fc29fe3c6b0a1181f24) by Ddiaz Design. Adapted assets under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- The green Mercedes-Benz Conecto city bus in the traffic is our own model, built by `tashkent-bus.js` from photographs.

Adaptations include geometry extraction, texture compression, movable steering and wheel groups, and live mirror surfaces. With Node, three@0.160.0 and sharp installed, rebuild using `node pack-cars.cjs malibu <source.glb>` or `node pack-cars.cjs g63 <source.glb>`.

### Chevrolet Cobalt LTZ 2014 — ?car=cobalt

Model by [Q.SARDOR](https://sketchfab.com/3d-models/chevrolet-cobalt-ltz-2014-f91cbef731444f939e263041400216ca), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Rescaled, deduplicated wheels, adjusted materials, animated steering and derived preview. Rebuild with node pack-cars.cjs cobalt chevrolet_cobalt_ltz_2014.glb.

The 2014 mesh uses the Uzbekistan 1.5 AT [catalogue](https://chevrolet.uz/storage/images/catalog_auto/4/TPvBM5MFod6lptMPo8Tqclyv5ODY0e9C3a5Dso9u.pdf) targets (1243 kg, 12.6 s, 170 km/h) and [manual](https://chevrolet.uz/storage/images/exp_files/17/fShfYh7qsUlBqJ2dTiGA2zeC5jlgmvkHCdTf7MyE.pdf) engine peaks and wheelbase. Effective rolling radius approximates a loaded 195/65 R15. Gear ratios, converter response, mass distribution, grip, steering, damping, brakes and drag are simulation estimates.

### Gentra 1.5 AT — ?car=gentra

[Gentra by uzb_rx7](https://sketchfab.com/3d-models/gentra-99f158337e2741ac9af2848675f9128a), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted scale, materials, steering and wheel pivots, rendered preview. Rebuild with node pack-cars.cjs gentra gentra.glb.

[Uz-Daewoo Gentra](https://uzdaewoo.ru/auto/gentra/characteristics/) dimensions and track, Uzbekistan [Lacetti catalogue](https://chevrolet.uz/storage/images/catalog_auto/5/8U9jTsHin1LOunR0AuUlZrfU2TwrVVJJpI4zJ5lQ.pdf) AT targets (13.1 s, 171 km/h, 78 kW), [manual](https://chevrolet.uz/storage/images/exp_files/18/ZX1CmZihueVVMLQpU6r3X94jspGcJiPk05Nmtxql.pdf) AT ratios, final drive 4.110 and upper curb mass 1245 kg. Torque interpolation, converter, steering, suspension rates, load distribution, grip, braking and aero are estimates for the game.
