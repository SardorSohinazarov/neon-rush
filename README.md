# Neon Rush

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
| T / Y | Tramplinga to‘g‘ri yoki yonlama chiqish |
| G | Tasvir sifati: Avto, 360p, 480p, 720p, 1080p |
| R | Tiklash |

O‘yin salon ichidan boshlanadi. Atrofga qarash yoki tashqi kamerada mashinani aylantirib ko‘rish uchun sichqoncha bilan sudrang.

Three.js r160 va cannon-es 0.20.0 kutubxonalari loyiha bilan birga tarqatiladi. Litsenziyalar three-LICENSE.txt va cannon-LICENSE.txt fayllarida.

## Koenigsegg Agera RS
[Koenigsegg Agera RS](https://sketchfab.com/3d-models/koenigsegg-agera-rs-a30e098257254fcfa1323f2841e26d13) by [RongstadJ](https://sketchfab.com/RongstadJ), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Adapted for Neon Rush with compressed textures, rescaled geometry, articulated wheels and spoiler, and brake lighting.
Rebuild the offline asset with Node and sharp installed using `node pack-agera.cjs koenigsegg_agera_rs.glb`.
