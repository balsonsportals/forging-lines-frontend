# BALSONS Engineering 360

- [Original portal](https://balsonsportals.github.io/forging-lines-frontend/)
- [Engineering 360](https://balsonsportals.github.io/forging-lines-frontend/360/)

Use either address independently. In mobile Chrome open the desired address and select Install app or the browser's installation menu. Wait for **Ready offline** before leaving the network. Each version uses its own application scope and cache. Use the site's regular profile for persistent field records. Do not clear site storage before backing up.

## Start locally

Open `360/index.html` in Chrome for the self-contained viewer. From the repository root, `node engineering/build.cjs` regenerates the new version from the existing classic bundle, shared sources, branding and these templates. No additional packages are needed for the build. Installation, service workers and some device features need a secure context. If Python is available, run `python -m http.server 8000 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8000/360/ on the same machine. The 17 static QR matrices in qr.json encode the published 360 passport URLs, including when using a local copy.

## Review workflow

1. In **3D studio** select equipment and focus or isolate. Drag to orbit, Shift-drag to pan, use the wheel or ± for zoom. Use arrows for navigation, Walk for a perspective view and Fit to return. Measure uses two model or floor picks. Section clips the visible surface. Geometry, apparent dimensions and exploded positions are illustrative.
2. Open **Crane centre** for the two press concepts. A and B are presets. C is a separate trial. Offsets are in local metres relative to the press. Boom and support changes are schematic. The radius readout follows the pose. A trial that cannot reach the drawn point falls back to default display geometry. Plot a route in plan and save a study to keep its values in Documents. Saved studies are written snapshots. For the detailed original A/B phases open **3D lift**.
3. Confirm drawing references before entering survey readings in mm. A deviation is observed minus reference. The threshold is user-entered. Find machine-specific records via **Passports**. Open **4D planning** to try a clearly marked sample or create activities and dated cumulative progress updates. Phases use percentage bands. Aggregates weight each activity equally. Critical markers are manual.
4. Record local issues, daily logs, inspections, permits, expiry dates, checklists and evidence. Use **Documents** to compare revision fields and search indexed notes or text. Scanned pages need transcripts. Optional on-device summarisation requires an already available browser model. Verify any generated text. **Reports & data** provides print to PDF, register CSV and full local JSON backups.
5. To move records, export a backup and merge on the other device. Newer modified timestamps win for matching IDs. Deletions are local. Use only trusted backups. The app has no central database, authentication or automated device sync. Records and exports are unencrypted and may contain attachments. Use non-sensitive records only. Never commit field backups to this public repository.

## Limits

Use for discussion only. No OEM endorsement, survey certification, live telemetry, lift approval, capacity analysis or permission to execute. Crane classes, hand-entered chart rows and approximate pad overlap highlights cannot validate loads, actual equipment, ground bearing, rigging, collision clearance or tandem sharing. The original evidence notes and rights remain applicable. No new client material or photos are required to build. Signatures are local acknowledgements only.

## Verification

With Playwright and Chrome already available, run node engineering/verify.cjs or append live for the published site. The tests use a fresh temporary browser context, synthetic records and screenshots in the temporary directory. No site records are uploaded.
