# Hello World Explorer

"Hello, World!" in 24 languages, as a small interactive static web page.

## Features

- **Typewriter hero**: cycles through greetings in every language, with right-to-left support for Arabic and Hebrew.
- **Say it**: reads any greeting aloud in its own language using the browser's Speech Synthesis API.
- **Explore**: a searchable grid of greetings. Click each one to hear it and mark it explored; finding all of them triggers confetti.
- **Quiz**: guess the language from the greeting. Tracks score and streak, and stores your best score in `localStorage`.
- **Light/dark theme toggle**, remembered between visits; respects `prefers-reduced-motion`.

## Run

Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
# or
python -m http.server 8000
```

## Structure

```
index.html        page markup
css/style.css     styles and themes
js/greetings.js   greeting data (language, BCP 47 tag, text)
js/main.js        hero, explore grid, quiz, confetti
```

## Adding a language

Append an entry to `js/greetings.js`:

```js
{ language: "Finnish", lang: "fi-FI", text: "Hei maailma!" }
```

Add `rtl: true` for right-to-left scripts.
