# The Crunch

A vertical pixel-art educational platformer prototype built with HTML, CSS, JavaScript and Phaser 3.

## Run locally

Because this project uses JavaScript modules, open it through a local web server rather than double-clicking `index.html`.

### Option 1: VS Code
1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

### Option 2: Python
If Python is installed, open a terminal in this folder and run:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

The Phaser library is loaded from a CDN, so an internet connection is needed.

## Controls
- Left / Right arrows or A / D: move
- Space, Up arrow or W: jump
- R: restart, or temporarily refill energy after it runs out

## Current prototype
- Vertical climbing level with a following camera
- Original placeholder teal mascot drawn in pixel style
- Platforms at different heights
- Basic energy meter
- Temporary R-key energy refill

The question system, proper sprite animations, checkpoints and additional worlds are planned next.

## GitHub Pages
This is a static site and can be hosted with GitHub Pages:
1. Create a GitHub repository named `the-crunch`.
2. Upload the contents of this folder to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under Build and deployment, select **Deploy from a branch**.
5. Select `main` and `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site.

The public URL will usually be `https://YOUR-USERNAME.github.io/the-crunch/`.

Do not put passwords, private student information or secret API keys in this repository.
