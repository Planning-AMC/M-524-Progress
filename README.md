# M-524 SEWA Line 7A / 7B - 3D model

3D model of the M-524 SEWA water transmission lines, Line 7A (DN900 GRE) and Line 7B (DN1200 GRE), CH 0+000 to 23+399.45. It opens in a web browser and shows 3D, plan, longitudinal profile, progress and the chamber checklists.

Website: `https://<your GitHub name>.github.io/<repository name>/` (it works once the setup below is done).

> **Visibility.** This repository and its website are **public**. Anyone with the link can see the alignment, levels, chambers and progress. This was the owner's choice on 10-Dec-26, made after being told about the exposure. Pages from a private repository can only be kept private on GitHub Enterprise Cloud.

## What is where

| Folder / file | What it holds | When it changes |
|---|---|---|
| `progress/` | Progress files, written by **Publish to site** (or uploaded by hand) | Each time progress is published |
| `src/` | The model: page layout, styles, code modules, alignment / profile data, three.js | Model revisions |
| `config/sheet-link.json` | Link to the daily progress sheet (empty = not used), written by **Publish link for everyone** | When the sheet changes |
| `build.py` | Joins `src/`, `progress/` and `config/` into one HTML file | Not needed |
| `.github/workflows/publish.yml` | Runs `build.py` and publishes the website after every upload | Not needed |

Progress is kept only in `progress/`. A model revision changes files in `src/` and never touches the progress.

## First-time setup

1. On github.com, create a **New repository** (for example `m524-sewa-line7-3d-model`). Set it to **Public** and add no files.
2. Click **uploading an existing file**. Drag in everything inside this folder, including the `.github` folder, then click **Commit changes**.
3. Go to **Settings > Pages > Build and deployment > Source** and choose **GitHub Actions**.
4. Go to **Actions > Build and publish > Run workflow**. When the run shows a green tick (about a minute), the site link appears under **Settings > Pages**.

## Publishing progress (from the model)

Progress is entered on the website and published with one button. Everyone who opens the site sees it about 2 minutes later, once the site has rebuilt. A page that is already open shows **New progress has been published - Reload**.

- **Pipe laying, excavation and backfilling** come from the daily Google Sheet (see below). Typed entries under **Progress entry** are published the same way as chambers.
- **Chambers:** enter the checklist under **Chamber checklist**, then click **Publish to site** (under Save and share).
- **Viewers** need nothing: they open the link. Only controller PCs show the Publish button.

### Controller set-up (once per PC)

The site is public, so publishing needs a GitHub token. One controller token is used on up to 3-4 PCs.

1. **Make the token (once, by the repository owner).** On github.com: your photo > **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
   - Resource owner: **Planning-AMC**. Repository access: **Only select repositories > M-524-Progress**.
   - Permissions > Repository permissions > **Contents: Read and write**. Nothing else.
   - Set an expiry date (for example the contract completion date) and note it. Copy the token: GitHub shows it only once.
   - If the organisation requires approval of fine-grained tokens, an owner approves it under the organisation's **Settings > Personal access tokens > Pending requests**.
2. **On each controller PC:** open the site, go to **Chamber checklist** (or Progress entry) > Save and share > **Controller set-up**. Paste the token and type the person's name. The name appears on GitHub against each publish.
3. To remove publishing from a PC: Save and share > **change** > OK.

- Set the token up only on the controllers' own PCs, never on a shared or public PC. Anyone using that browser can publish.
- If a token is lost or a PC leaves the team: delete the token on GitHub (same page as step 1) and set up a new one on the remaining PCs.
- When the token expires, Publish shows "The token is not accepted". Make a new one and repeat step 2.
- Every publish is a commit in the repository (who, when, what), so the history is a dated record of progress.

### Changing the Google Sheet link

On a controller PC: **Progress entry > Daily progress sheet**, paste the new link in **Sheet link**, click **Publish link for everyone**. Everyone's model reads the new sheet about 2 minutes later. Empty the box and publish to stop reading a sheet. On other PCs the link and its options are greyed out.

The sheet must be a Google Sheet (not an .xlsx) shared as **Anyone with the link - Viewer**. The site is public, so the link can be seen by anyone who opens it.

### Without a token (fallback)

Anyone can still click **Download progress file** and send it to the controller, or upload it to the `progress` folder on GitHub (**Add file > Upload files**).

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

## Daily progress sheet

See `config/README.md`. With a link set, the site reads the Google Sheet each time it opens. A controller changes the link from the model (above).

## Third-party code

three.js r147 and its OrbitControls (MIT licence, copyright 2010-2022 three.js authors) are in `src/vendor/`.
