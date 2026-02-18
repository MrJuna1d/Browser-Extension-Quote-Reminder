# Browser Extension Reminder

This is a free opensorce version of Readwise, where people can add quotes and they can remind those quotes to themeselves, I read a lot of books and I like re-visiting those quotes again and again. This is a very simple version and I'll keep working on it once in a while

---

## Reminder

Make sure to turn on the notifications in the settings from the browser you have installed the extension on.

---

## Installaion

1. clone this repo
2. `bun run build`
3. There will be a build folder in `.output` folder
4. Go to your desired browser and upload the build folder on to it.

And that's it!!

---

## Concern

This extension won't slow your browser down in any way, why:

Because of how the Alarm api works, once the alarm is set the extension goes to sleep and only comes back online when the onAlarm api is fired.