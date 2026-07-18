# Fonts

The app uses **Amiri** (an authentic mushaf typeface) for Qur'anic Arabic.

Font files aren't committed. To add them:

```bash
npm run fonts
```

Then re-enable the `useFonts` block in `app/_layout.tsx`. Until you do, the app
falls back to the system serif — Arabic still renders correctly, just less
beautifully.
