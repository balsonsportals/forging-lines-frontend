# BALSONS × SCHULER | Forging lines

Frontend for wheel and axle line design reviews. Repository visibility does not grant a licence to reuse third-party content. Embedded drawings, photos and transport sketches remain subject to their owners' rights.

## Open offline
Download and extract the repository, then open the root **index.html** in Chrome or Edge. The file includes the layout, machine register, foundation views, assembly reviews and client sheets. No server or account is needed to run it.

## Rebuild
Use Node.js 22 or later. Run `node build.cjs` from this directory. No package installation is required. The build regenerates the root index.html from src. Commit the rebuilt file with source changes.

- src/index.html and src/machine-grid.js control the 3D layout.
- src/wheel-press.js and src/mhft-lift.js define the press illustrations.
- src/Standalone contains the three source portal snapshots. Keep their line endings intact.
- src/ClientReview contains the embedded review exports.

Check both lines, press sequences, dimension toggles and PDF downloads after rebuilding. The illustrations are for discussion only. Survey positions, crane configurations and lift capacities require separate engineering verification.

## 3D Lift
Select MH-10000 or MHFT-10 and Plan A or B. Switching plans pauses at the same position. Use the wheel selector to review all 26 steps. On the axle line, use the completion selector for the five views after seating. Plans A/B opens the comparison and downloadable sheets.

The 858501_2 V00 schedule identifies WL03 as 80/20 and AL01 and AL02 as 30/10. The requested WL03 and 100 t mobile combination differs from the two-mobile example in the wheel assembly deck. The first horizontal target exceeds the assumed trolley envelope. HOLD marks disconnected hooks. Playback depicts geometry only. The deck does not establish the actual loaded cylinder mass.

The MHFT-10 model follows the fitted slide described in slides 5–7 and the alignment and completion stages in slides 8–13. The 110 t input, proposed fills and steel plates, 350 t and 200 t crane classes and alternate positions have no lift approval. The separate axle sheets describe Plan A.

The dedicated viewer uses src/upend.template and src/lift-view.js. Its models are shared with the main layout. The bundled graphics and comparison PDFs are pre-rendered snapshots.
