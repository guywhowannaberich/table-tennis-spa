# Ping Pong MN — ширээний теннисний тэмцээний бүртгэлийн SPA

"Хүнсний найрлагын мэдээллийн сангаар Single Page Application бүтээх" номын II бүлгийн (2.1–2.13) жишээг
**өөр сэдвээр** (Монголын ширээний теннисний тэмцээний онлайн бүртгэл) бүрэн өөрчилж бүтээсэн SPA.
Vanilla JavaScript (ES modules), Bulma 1.x, Sass.

Сайт: https://guywhowannaberich.github.io/table-tennis-spa/

| Номын хэсэг | Энэ төсөлд |
|---|---|
| 2.1–2.5 | Төслийн бүтэц, Bulma + Sass, hash router, 2 мөртэй navbar, page/sidebar/split/grid layout, Нүүр, Тэмцээнүүд, Бүртгүүлэх, Нэвтрэх, Профайл, 404 |
| 2.6–2.9 | JSON өгөгдөл + service давхарга, хайлт ба эрэмбэлдэг хүснэгт, тэмцээний зурагт хуудас (modal), MN/EN хэл солих |
| 2.10–2.13 | Монголын аймгийн газрын зураг (клуб, тэмцээн), чансаа ба зардлын тооцоолуур, дүрмийн гарын авлага (хэвлэх), footer компонент |

## Ажиллуулах

```bash
npm install
npm run sass:build        # src/css/main.css
npm start                 # http://127.0.0.1:5501/
```

VS Code-ийн **Live Server**-ээр `src/index.html`-ийг нээж болно. Өгөгдлийг `fetch`-ээр уншдаг тул
`file://`-ээр биш, http сервер (npm start, Live Server)-ээр нээнэ.

```bash
npm run build:posters     # tournaments.json → src/img/posters/*.svg + src/data/images.json
npm run docs              # src → docs (GitHub Pages: master /docs)
npm run build             # posters + sass + docs
```

## Боломжууд

- **Тэмцээн** — төлөв (удахгүй / бүртгэл нээлттэй / хаагдсан / явагдаж байна / дууссан), түвшин, аймаг, төрлөөр
  шүүх, хайх ("Дарханд" гэх мэт монгол нөхцөлийг таньдаг), огноо/хураамж/шагналаар эрэмбэлэх, карт ба хүснэгт
  харагдац. Шүүлтүүр URL-д хадгалагдана (`#/tournaments?status=open&aimag=MN037`).
- **Бүртгэл** — төрөл бүрийн суудлын тоо, хүлээлгийн жагсаалт, хүйс / чансаа / насны шаардлага шалгах,
  хосын төрөлд хамтрагч, QR маягийн кодтой тасалбар (хэвлэх), цуцлах.
- **Шигшээ хүснэгт** — баталгаажсан оролцогчдыг чансаагаар сугалж (1, 2-р байр финалд л таарна), дууссан
  тэмцээний үр дүн, нээлттэй тэмцээнд Elo магадлалаар таамаглал загварчлах.
- **Тамирчид** — Elo чансаа, подиум, профайл (12 сарын график, тэмцээнүүд, "хэн хожих вэ?" харьцуулалт).
- **Газрын зураг** — аймаг бүрийн клуб, тэмцээн, анивчдаг цэг, гараар (Tab + Enter) сонгох.
- **Тооцоолуур** — олон тоглолтын дараах Elo чансаа; тэмцээний зардал (хураамж, зам, буудал, хоол).
- Цайвар / харанхуй горим, MN / EN, утсанд тохирсон, `prefers-reduced-motion`-ийг хүндэтгэдэг.
- Хэрэглэгч, бүртгэл localStorage-д; нууц үг SHA-256 hash.

## Бүтэц

```
src/
  index.html                    # цорын ганц HTML
  data/                         # tournaments, players, clubs, guides, txt, images (.json)
  img/map.svg                   # Монголын аймгуудын газрын зураг (2.10)
  img/posters/                  # тэмцээний зурагт хуудас, хуваарь, шагнал (tools/buildPosters.mjs)
  js/app.js                     # эхлэл: өгөгдөл ачаалах → navbar, footer, router; хэл солиход дахин зурна
  js/config.js                  # өгөгдлийн замууд, fetchData(), today()
  js/router.js, routes.js       # hash → хуудас, гарчиг
  js/services/                  # tournamentService, playerService, imageService, dataService
  js/i18n/                      # i18n.js (t, loc, setLang), translations.js (mn, en)
  js/components/                # navbar, footer, tournamentCard, ui, modal, imageModal, map, infoModal,
                                # bracketView, ticketModal, guideModal
  js/layouts/                   # page, sidebarPage, splitPage, gridPage, table, notification
  js/pages/                     # home, tournaments, tournament, players, player, overview, calculator,
                                # guides, contact, register, login, profile, notFound
  js/fn/                        # auth, registration, bracket, rating, search, format, params, storage, theme, sidebarEvents
  js/data/categories.js         # төрөл, түвшин, цол, барилт, аймаг, зай
  scss/                         # main + theme + components + layouts
tools/buildPosters.mjs          # SVG зурагт хуудас үүсгэгч
docs/                           # GitHub Pages-д зориулсан src-ийн хуулбар
```

Тэмцээн, тамирчин, клубийн мэдээлэл бүгд зохиомол (жишээ өгөгдөл).
