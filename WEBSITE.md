# LK Designers & Developers

A bilingual, static website for LK's residential design and construction services in Kerala. The site includes an original architectural concept, an interactive WebGL house and a browser-based enquiry composer. It runs without an account, database, API key or subscription.

## Open the site

Open the separately delivered **LK-Home-Preview.html** in a browser on a phone or computer. It contains the fonts, imagery and renderer in a single file. If a phone's document viewer shows the source or ignores buttons, download the file and use **Open with → Chrome**.

To work on the editable project, extract this folder and open **index.html**. For local development using Python 3, run the following command inside the folder and open the address it prints on port 8000.

```sh
python3 -m http.server 8000
```

## Make changes

| Change | Where to edit |
|---|---|
| Logo | The exact supplied original is in `assets/images/lk-logo-original.png`. The header uses `assets/images/lk-mark.webp`, a crop of the same mark. Replace the WebP using the same filename, or update the logo setting in `content.js` and the header and favicon paths in `index.html`. |
| Hero and gallery | Replace `assets/images/hero-wide.webp`, `hero-tall.webp`, `veranda.webp` and `interior.webp`. Keep a portrait hero crop that shows the entrance. Edit the English and Malayalam titles, descriptions and alternative text in `content.js`. The first media item is the hero, and the next two are the gallery features. |
| Verified project work | The existing images are original illustrative concepts for this site. When adding client-approved project photos, update the concept captions in `app.js` and `index.html` as appropriate and use only verified location, completion status and project details. |
| Contact and services | Update `phones`, `email`, `instagram`, `services`, `drawingItems` and `steps` in `content.js`. Phone entries pair the displayed number with its international dial string. Service translations sit beside English text. |
| Other page copy | Most navigation and section text uses English and Malayalam separated by a vertical bar in `index.html`. The hero headline, draft status messages and other interaction labels are in `app.js`. |
| WhatsApp | Set `whatsapp` in `content.js` to the confirmed business number including its country code. An empty value hides the action. |
| Starting price | In `content.js`, confirm the price and fill in both `offer.scope.en` and `offer.scope.ml` with the applicable size, finish and inclusions. Set `offer.enabled` to true when ready. The offer appears beside enquiries. |
| Colours and typography | Edit `style.css`. Fonts and their licence notices are in `assets/fonts/`. |
| Interactive model | Edit dimensions, finishes, walls and the camera in `house.js`. The veranda steps are common to every stage. The renderer loads as the visitor approaches the model. |

## Regenerate the phone preview

From the project folder, run:

```sh
python3 scripts/preview.py ../LK-Home-Preview.html
```

To regenerate the three matching house stills after changing the geometry, install Pillow and NumPy for Python, have Node.js available, and run `python3 scripts/render-stages.py` before rebuilding the preview. Normal website use has no such dependencies.

## Enquiry delivery and launch

**Open email draft** prepares a message in the visitor's mail app. The visitor reviews and sends it there. **Copy enquiry** copies the same text or selects it for manual copying if clipboard permission is restricted. The website does not store or send form submissions to a server.

The office address, map pin and ownership of the Kolo profile are unconfirmed. Confirm these before adding them. The ₹15 lakh offer and WhatsApp action start disabled. The website can be uploaded to a static host when the owner chooses to publish it.
