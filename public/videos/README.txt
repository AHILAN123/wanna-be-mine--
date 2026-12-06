VIDEOS (Gallery page → "Moving Moments")
========================================
Expected filenames (must match src/content.json -> gallery.videos):

  1.mp4, 2.mp4, 3.mp4, 4.mp4

- Use .mp4 (H.264) so they play on iPhone and Android.
  WhatsApp / phone videos are fine as they are.
- Keep each under ~25 MB (GitHub refuses files over 100 MB, and big
  videos are slow on her phone). Trim long clips first.
- Optional: a poster image (still frame shown before play), e.g. 1.jpg,
  then set "poster": "videos/1.jpg" in content.json.
Until a video exists, a "video coming soon ♡" frame is shown.
Videos only start downloading when the Gallery page is opened.
