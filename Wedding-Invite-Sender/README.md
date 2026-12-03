# Kajal & Anmol's Wedding - WhatsApp Invite Sender

A simple 3-step WhatsApp Invite Sender so anyone in the family can send personalized wedding invitations in bulk using `https://amit-kalal.github.io/kajal-wedding-invitation/?f=FirstName+LastName`.

## How to Use (3 Simple Steps)
1. **Pick Your Name & Language:** Tap your name (`Kajal Kalal`, `Nikita Kalal`, `Amit Kalal`, `Rohan Kalal`, or `Vandana & Nagaraj Kalal`) and choose **English** or **ಕನ್ನಡ (Kannada)**.
2. **Paste Guest Names:** Enter one name per line (optionally add `, phone number`). Tap **Prepare Invite List** (or **+ Add to Current List** when adding more names later, or **Clear Names** to clear the box).
3. **Send One by One:** Tap the big green **Send to [Name] on WhatsApp** button. Each person automatically moves to **Sent ✓** and the next guest slides into **Up Next**.

## Files
- `index.html` — Clean 3-step page
- `styles.css` — Large, easy-to-read styling with WhatsApp banner preview
- `app.js` — Guest list parser, `?f=FirstName+LastName` link builder, emoji message templates, and WhatsApp launcher
- `config.js` — Pre-configured live invitation URL and family name buttons
