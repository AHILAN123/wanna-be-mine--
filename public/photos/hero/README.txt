HERO PHOTOS
===========
Expected filenames:

  her.jpg   <- the BIG photo of her on the Home page (birthday hero)
               path: src/content.json -> hero.heroPhoto
               crop: src/content.json -> hero.heroPhotoPosition ("50% 30%" = keep the
               upper-middle in frame; change it if her face gets cut off)
               A portrait (taller than wide) photo looks best.

  us.jpg    <- the first tile on the Gallery page ("us, obviously ♡")

Until a file exists, a hand-drawn "photo coming soon ♡" frame is shown at the same size.
Keep each photo under ~500 KB (about 1200px on the long side).
