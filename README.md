# The World Today — 3 December 2026

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/Andy74453533/makefun-news-image-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/Andy74453533/makefun-news-image-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

Entry for the [make.fun bounty "Sum up 3 December's world news in one image"](https://make.fun/bounty/news-image-20261203) — a $100 prize pool shared by the top 50 entries.

## The image

One editorial front-page poster that sums up Thursday 3 December 2026 in five
real, reported stories, with the date named in the image:

- **Kyiv mall hit** — a Russian strike hits a shopping mall in Kyiv's Obolon
  district, killing 4, on a third straight day of attacks on the capital.
- **Hormuz tanker blast** — an oil tanker explodes and catches fire after
  hitting a sea mine while leaving the Strait of Hormuz.
- **Gaza force** — the commander of the US-led Gaza stabilization force says
  up to 500 troops could deploy from a base in Rafah within 60 days.
- **Nepal** — Nepal declares 3,915 people missing since August's floods
  legally dead, clearing the way for death certificates.
- **Kim ends China visit** — North Korea's Kim Jong Un wraps up his state
  visit to China after talks with President Xi Jinping in Beijing.
- Footer: Germany summons Russia's envoy over damage near its Kyiv embassy;
  Nvidia chief Jensen Huang testifies to the US Senate; the US Senate sends a
  second Epstein files bill to Trump; Spotify Wrapped names Bad Bunny its top
  artist for a record fifth time; NASA's Europa Clipper flies past Earth on
  its way to Jupiter.

## How it runs

`main.ts` (Node 22, standard library only) copies `entry.png` to the output
directory and checks it is a whole PNG or JPEG within the limits (≤ 1 MiB,
≤ 1024×1024):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Output: `out/entry.png` — 1024×1024 JPEG (named entry.png, as the rules
allow), 302,477 bytes (≤ 1,048,576 bytes).

## License

MIT — see [LICENSE](LICENSE).
