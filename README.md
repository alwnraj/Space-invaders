# Space Invaders

<img width="404" alt="spaceinvaders" src="https://github.com/user-attachments/assets/d0e0c57e-d1a5-46b2-a1dd-94e1b8e2484f">

## Play in a Browser

Open `index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server 5173
```

Then visit `http://localhost:5173`.

Controls:

- `Enter`: start or restart
- `Left` / `Right` or `A` / `D`: move
- `Space` or `Down`: fire
- `P`: pause
- `F`: fullscreen

## Deploy to GitHub Pages

This repository is ready to serve from GitHub Pages because the browser game uses static files at the repository root:

- `index.html`
- `styles.css`
- `game.js`
- PNG sprite assets
- `monogram.ttf`

Recommended setup:

1. Push the repo to GitHub.
2. In GitHub, open `Settings` > `Pages`.
3. Set `Source` to `GitHub Actions`.
4. Push to `main`, `master`, or `website`, or run the `Deploy static site to GitHub Pages` workflow manually.

Alternative setup:

1. In `Settings` > `Pages`, set `Source` to `Deploy from a branch`.
2. Choose the publishing branch and `/ (root)` folder.

## Run the Original C++ Version

Follow these steps to play the game:

### Step 1: Download Visual Studio
Make sure you have Visual Studio installed on your computer. You can download it from the [official Visual Studio website](https://visualstudio.microsoft.com/).

### Step 2: Download and Open the Project
1. Download the project zip file from the repository.
2. Extract the contents of the zip file.
3. Open the extracted folder in Visual Studio.

### Step 3: Run the Game
Press `F5` in Visual Studio to build and run the game. Enjoy!
