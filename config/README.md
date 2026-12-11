# Daily progress sheet link

`sheet-link.json` holds the Google Sheets link for "M-524 Daily Pipe laying". `{"v":1}` means no link: the sheet is not read.

The easy way: on a controller PC, use **Publish link for everyone** in the model (see the main README). It writes this file. By hand, it looks like this:

```json
{"v":1,"url":"PASTE THE GOOGLE SHEETS LINK HERE","auto":true,"keep":true}
```

The sheet must be shared as "Anyone with the link - Viewer". The website is public, so the link can be seen in the page source.

From Rev 27, a link set here governs every visitor: the link, the tab names and "read each time the model opens" cannot be changed or switched off in a browser (those boxes are greyed out on the site). To stop reading the sheet, set the file back to `{"v":1}`.
