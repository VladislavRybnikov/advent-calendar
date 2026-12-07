MindAR 1.2.5 browser distribution, from the official npm tarball:
https://registry.npmjs.org/mind-ar/-/mind-ar-1.2.5.tgz

Upstream: https://github.com/hiukim/mind-ar-js
License: MIT, reproduced in MINDAR-LICENSE.

Only the image-target engine and its UI dependency are included. The browser
bundle includes its TensorFlow runtime and inline compiler/tracker workers.
Using this distribution avoids installing the package's unused native Node
canvas/TensorFlow dependencies. Files are served locally, with no runtime CDN.
load.js is our small application loader, not an upstream file.

Local patch: terminate the compiler worker after compileDone to avoid leaving
a worker alive after each dynamically captured target.
