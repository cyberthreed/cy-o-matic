<div align="center">

# ✦ CY-O-MATIC ✦

### Insert coin. Get goodie.

**A very dramatic pixel vending machine that drops free blinkies, wallpapers and stickers by me.**

![HTML](https://img.shields.io/badge/HTML-no_build_step-F4C8EA?style=for-the-badge&labelColor=202842)
![JS](https://img.shields.io/badge/vanilla_JS-zero_dependencies-C6B6F3?style=for-the-badge&labelColor=202842)
![Pages](https://img.shields.io/badge/GitHub_Pages-ready-A8E8DC?style=for-the-badge&labelColor=202842)
![Price](https://img.shields.io/badge/price-one_fake_coin-AED8F5?style=for-the-badge&labelColor=202842)

*A little web toy from [CyberStudios™](https://github.com/CyberStudiosTM).*

[Play it](https://cyberthreed.github.io/cy-o-matic/) · [What's inside](#-whats-inside) · [How it works](#-how-it-works) · [Restock it](#01--restock-the-machine) · [My portfolio](https://cyberthreed.github.io/portfolio/)

![CY-O-MATIC](share.png)

---

**One coin. One goodie. Zero refunds.**

</div>

---

## ◇ Meet CY-O-MATIC

Haiii ♡ Somewhere at the back of the internet there's a vending machine that only sells *my* stuff.

You get three coins a day. Drag one into the slot, punch in a code like **B2** (or hit **✦ SURPRISE ME**), and watch the coil spin. Rare goodies like to cling on, so sometimes you have to shake the machine. Then you grab your prize from the tray and download it.

No accounts. No checkout. No tracking.
**Just you, a coin, and a machine with a little attitude.**

---

## ✧ What's inside

| | Prize | Description |
|---|---|---|
| 💖 | **Blinkies** | 13 of my 150×20 blinkies: Cyber Wuz Hereee, Bubblegum Bloodbath, Video Game Vixen, Prettiest Girl in the Morgue and more |
| 🖼️ | **Wallpapers** | 3 desktop wallpapers (Elsewhere Sky, Orchid After Hours, Chrome Horizon). These are ✦ rare |
| ⭐ | **Stickers** | coming soon, straight from my sketchbook |

---

## ✧ How it works

| | Feature | Description |
|---|---|---|
| 🪙 | **Coin purse** | 3 fresh coins every day. Drag a coin into the slot, or tap it |
| 👀 | **Check under the machine** | sometimes there's a coin. sometimes there's a ticket stub from 2003 |
| 🔢 | **Keypad** | letter + number picks a slot (A1 to D3). ✦ SURPRISE ME picks for you, and rares drop less often |
| 😐 | **It's stuck** | rare goodies like to get stuck on the coil. click the machine to shake it free |
| 🎁 | **Prize card** | a big preview of your goodie with a download button |
| 🧺 | **Your stash** | everything you've collected, saved on your device. Get all of them for a 👑 |
| 🔇 | **Sound starts off** | little 8-bit blips only play if you turn sound on |
| ♿ | **Kind to everyone** | every coin, key and tray works from the keyboard, and reduced motion turns the animations down |

---

## 01 / Restock the machine

Everything in the machine comes from one file: [`prizes.txt`](prizes.txt).

```
kind | name | file | rare
```

### Add a goodie

1. Drop the file in `prizes/blinkies`, `prizes/wallpapers` or `prizes/stickers`.
2. Add a line to `prizes.txt`:

```
sticker | Byte Says Hi | prizes/stickers/byte-says-hi.png
wallpaper | Midnight Mall | prizes/wallpapers/midnight-mall.jpg | rare
```

3. Push. The machine restocks itself.

> **୨୧ A LITTLE NOTE**
> The machine shows up to 12 goodies at a time and picks a fresh mix on every visit. When everything sells out, it restocks.

---

## 02 / Run it on your computer

It's plain HTML, CSS and JS, so there's nothing to install. The prize list loads with `fetch`, so open it through a tiny local server instead of double-clicking the file:

```
python -m http.server 5196
```

Then visit `http://localhost:5196`.

---

## ☁️ Good to know

> **IMPORTANT**
> Coins, your stash and the sound setting live in your browser's local storage. Clearing your browser data resets them.

- The blinkies were made with the Blinkie Studio on glitter-graphics.com.
- The goodies are free for personal use: your profiles, your desktop, your page. **Please don't sell them or claim them as your own.**

---

<div align="center">

### ✦ Built within CyberStudios™

*dream in pixels. create without limits.*

**Insert coin. Get goodie.**

[My portfolio](https://cyberthreed.github.io/portfolio/) · [CyberStudios wiki](https://cyberthreed.github.io/CyberStudios/) · [GitHub](https://github.com/cyberthreed)

Code: MIT Licensed · Art: © cyber, free for personal use · © CyberStudios™

*The machine is restocked. Your coin is waiting.* 🪙

</div>
