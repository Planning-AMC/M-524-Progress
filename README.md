# M-524 SEWA Line 7A / 7B - 3D model

3D model of the M-524 SEWA water transmission lines, Line 7A (DN900 GRE) and Line 7B (DN1200 GRE), CH 0+000 to 23+399.45. It opens in a web browser and shows 3D, plan, longitudinal profile, progress and the chamber checklists.

Website: `https://<your GitHub name>.github.io/<repository name>/` (it works once the setup below is done).

> **Visibility.** This repository and its website are **public**. Anyone with the link can see the alignment, levels, chambers and progress. This was the owner's choice on 10-Dec-26, made after being told about the exposure. Pages from a private repository can only be kept private on GitHub Enterprise Cloud.

## What is where

| Folder / file | What it holds | When it changes |
|---|---|---|
| `progress/` | Progress files downloaded from the model | Each time you publish progress |
| `src/` | The model: page layout, styles, code modules, alignment / profile data, three.js | Model revisions |
| `config/sheet-link.json` | Link to the daily progress sheet (empty = not used) | Once, if wanted |
| `build.py` | Joins `src/`, `progress/` and `config/` into one HTML file | Not needed |
| `.github/workflows/publish.yml` | Runs `build.py` and publishes the website after every upload | Not needed |

Progress is kept only in `progress/`. A model revision changes files in `src/` and never touches the progress.

## First-time setup

1. On github.com, create a **New repository** (for example `m524-sewa-line7-3d-model`). Set it to **Public** and add no files.
2. Click **uploading an existing file**. Drag in everything inside this folder, including the `.github` folder, then click **Commit changes**.
3. Go to **Settings > Pages > Build and deployment > Source** and choose **GitHub Actions**.
4. Go to **Actions > Build and publish > Run workflow**. When the run shows a green tick (about a minute), the site link appears under **Settings > Pages**.

## Publishing progress

1. Enter progress on the website under **Progress entry** or **Chamber checklist**. It autosaves in that browser.
2. Under **Save and share**, click **Download progress file**.
3. On GitHub, open the `progress` folder, then **Add file > Upload files**. Drop in the file and click **Commit changes**.
4. About a minute later, everyone who opens the site sees the progress.

- Do not rename, edit or delete files in `progress/`. The site is built from all of them together, and an entry only goes when it was deleted in the model.
- A red line under Save and share means this browser has changes that are not on the site yet.
- If a file cannot be read, the build stops and the site stays as it was. The Actions tab shows a red cross and names the file.

## Moving the progress you already have (once)

Progress typed into the earlier model files is kept in the browser of the PC where it was typed.

1. On that PC, open the model file you have been using (Rev 25 or earlier) in the same browser.
2. Click **Progress entry > Save and share > Save model with progress**.
3. Upload the downloaded `.html` file into `progress/`. The build reads the progress inside it.

## Model revisions

- Upload changed files from `src/` over the old ones (same folder, same name). The site rebuilds with the progress unchanged.
- The revision stamp is the `DRAFT Rev NN &middot; DD-Mmm-YY` line in `src/index.html`. The print headers are in `src/js/20-info-print.js`, and the saved-copy name is in `src/js/05-progress.js`.
- Each build also publishes the single-file model at `<site link>/M524-SEWA-Line7-3D-Model-RevNN-DD-MM-YY.html`, for offline use.
- To build on a PC (Python 3, no extra packages), run `python build.py`. The output goes to `dist/`.

## Daily progress sheet (optional)

See `config/README.md`. With a link set, the site reads the Google Sheet each time it opens.

## Third-party code

three.js r147 and its OrbitControls (MIT licence, copyright 2010-2022 three.js authors) are in `src/vendor/`.
