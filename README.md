# M-524 SEWA Line 7A / 7B - 3D model

3D model of the M-524 SEWA water transmission lines, Line 7A (DN900 GRE) and Line 7B (DN1200 GRE), CH 0+000 to 23+399.45. It opens in a web browser and shows 3D, plan, longitudinal profile, progress and the chamber checklists.

> **Visibility.** This repository and its website are **public**. Anyone with the link can see the alignment, levels, chambers and progress. This was the owner's choice on 10-Dec-26, made after being told about the exposure.

## What is where

| Folder / file | What it holds |
|---|---|
| `progress/` | Published progress files |
| `src/` | The model: page layout, styles, code modules, alignment / profile data, three.js |
| `config/sheet-link.json` | Link to the daily progress sheet (`{"v":1}` = not used) |
| `build.py` | Joins `src/`, `progress/` and `config/` into one HTML file |
| `.github/workflows/publish.yml` | Builds and publishes the website after every change |

## Third-party code

three.js r147 and its OrbitControls (MIT licence, copyright 2010-2022 three.js authors) are in `src/vendor/`.
