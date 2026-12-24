# Poodyfy

## [Try the live demo](https://poodynady215.github.io/Poodyfy/)

Poodyfy is a responsive music player built with HTML, CSS, and vanilla JavaScript. Search for songs and artists in English, Arabic, or Franco-Arabic (Arabic written with Latin letters and numbers). Build playlists, follow artists, and pick up where you left off, all in your browser.

## Preview

Select either screenshot to view it at full size.

<table>
  <tr>
    <th align="center">Desktop</th>
    <th align="center">Mobile</th>
  </tr>
  <tr>
    <td width="74%" align="center" valign="middle">
      <a href="docs/screenshots/desktop.jpg"><img src="docs/screenshots/desktop.jpg" width="680" alt="Poodyfy on desktop with the playlist sidebar, featured track, popular songs and artists, and playback controls"></a>
    </td>
    <td width="26%" align="center" valign="middle">
      <a href="docs/screenshots/mobile.jpg"><img src="docs/screenshots/mobile.jpg" width="240" alt="Poodyfy on mobile with the search bar, scrollable rows of songs and artists, and a mini player at the bottom"></a>
    </td>
  </tr>
</table>

## Getting started

Open `index.html` in a modern browser. No installation, server, or build step is required.

- **Update an existing copy.** If you have the code-and-images update ZIP, back up any local changes before extracting it into the project root, alongside the existing `index.html`. The update package leaves your audio files in place.
- **Use the built-in catalog.** The player looks for `Khalik_Maaya.mp3` next to `index.html` and for `audio/1.mp3` through `audio/15.mp3`. On your first visit, **Khalik Maaya** by Amr Diab is ready to play. Playback starts when you press **Play**.
- **Try your own files.** Open **Local files** and select **Choose files**. Pick audio files from your device, then select a track. If a filename matches a catalog entry, Poodyfy uses that file for the current session. Other files appear as separate local tracks.
- **Troubleshoot playback.** If a track will not play, check its filename and location or try a format your browser supports. Some mobile browsers require you to use the volume buttons on your device.

## One-minute tour

1. **Search the catalog.** Try `Amr Diab` or `3amr Diab`, then `Tamally Maak` or `Tamally Ma3ak`. Search recognizes aliases in the catalog, including Arabic spellings, and ignores capitalization, punctuation, and diacritics.
2. **Explore the queue.** Play a search result, pause it from the bottom bar, and resume it from the same result. Change your search and open **Play queue**. The queue keeps the order of the results you started playing.
3. **Personalize your library.** Select the heart beside a track, then open **For you**. Other songs by artists you like appear first, followed by picks from the rest of the catalog. Select **Follow** on the featured banner or an artist page to add that artist to **Your library**.
4. **Make a playlist.** Open the three-dot menu beside a song, select **Add to playlist**, then **New playlist**. Open the playlist to rename or delete it. Use **Add songs** to add or remove tracks. You can also edit all three starter playlists.
5. **Try the mobile controls.** Open the menu at the top and swipe across the rows to browse. Tap the artwork in the bottom bar to open the full player. **Repeat** cycles through off, repeat all, and repeat one. With repeat off, playback stops at the end of the queue. The **Next** and **Previous** buttons wrap around.
6. **Resume a session.** Open your profile, change your display name and avatar color, and save. Reload the page and press **Play** to resume from your last saved position. If you were playing a file from your device, select it again first.

## Storage and privacy

Your profile stays in your browser. You do not need an account or password. The old login and registration links now open your local profile settings.

Poodyfy uses the `poodyfy.v2` key in `localStorage` to save your display name, avatar color, liked songs, followed artists, playlists, up to 50 recently played tracks, player settings, queue order, and playback position. To restore the defaults, remove that key and reload the page.

Audio files you select stay on your device. For tracks outside the catalog, Poodyfy stores the filename, size, and last modified date to recognize the file when you select it again. You need to reselect local files after reloading or reopening the page.

Poodyfy does not upload your files or sync your library across devices. Anyone using the same browser profile may see your saved data. Storage limits vary by browser. Private browsing and local file settings can prevent changes from persisting. Moving the app to another address or folder may give you a separate library.

## Keyboard shortcuts

Use these shortcuts when focus is outside an input field and no dialog is open. When a button has focus, **Space** activates that button.

| Key | Action |
| --- | --- |
| Space | Play or pause |
| Left / Right arrow | Seek backward or forward 5 seconds |
| Shift + Left / Right arrow | Play the previous or next track |
| Up / Down arrow | Raise or lower the volume |
| M | Mute or unmute |
| L | Like or unlike the current track |
| S | Turn shuffle on or off |
| R | Cycle through repeat modes |
| `/` | Focus the search field |
| `?` | Show keyboard shortcuts |
| Esc | Close a dialog or menu, or clear the search |

## Code map

| File | Purpose |
| --- | --- |
| `index.html` and `style.css` | Page structure and responsive layout |
| `catalog.js` | Artist and track data, file paths, search aliases, and matching |
| `player.js` | A shared audio element, playback state, queue management, and local storage |
| `app.js` | Views, controls, dialogs, and local file selection |
| `icons.js` | SVG icons bundled with the app |
| `login.html`, `register.html`, and `auth.css` | Support for old profile links |

To add a numbered track, choose an unused ID from 16 through 99. Add the track to `catalog` and its ID to `popular` in `catalog.js`. Use the same number for the audio file and artwork, for example `audio/16.mp3` and `img/16.jpg`. Keep existing IDs stable so saved playlists continue to work. IDs starting at 100 are reserved for files selected on the device.

## Testing

The interface was tested in Chrome with Playwright and a mock audio element. The checks covered play and pause, track navigation, automatic advancement, repeat, shuffle, seeking, volume, and restoring the last playback position. They also covered search, filtered queues, likes, follows, recommendations, playlists, local profiles, file selection, and error handling.

Layout checks covered 11 views at eight viewport widths from 320 to 1440 pixels, including 360 pixels. The tests ran outside the project and did not assess audio quality or codec compatibility. You do not need any testing tools to run Poodyfy.
