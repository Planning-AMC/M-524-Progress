# Daily progress sheet link

`sheet-link.json` holds the Google Sheets link for "M-524 Daily Pipe laying". `{"v":1}` means no link: the sheet is not read.

To have the website read the sheet each time it opens:

```json
{"v":1,"url":"PASTE THE GOOGLE SHEETS LINK HERE","auto":true,"keep":true}
```

The sheet must be shared as "Anyone with the link - Viewer". The website is public, so the link can be seen in the page source.
