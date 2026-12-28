# BALSONS × SCHULER | Forging lines

Private frontend for wheel and axle line design reviews. Keep access restricted to authorised project users. Embedded drawings, photos and transport sketches remain subject to their owners' rights.

## Open offline
Download and extract the repository, then open the root **index.html** in Chrome or Edge. The file includes the layout, machine register, foundation views, assembly reviews and client sheets. No server or account is needed to run it.

## Rebuild
Use Node.js 22 or later. Run `node build.cjs` from this directory. No package installation is required. The build regenerates the root index.html from src. Commit the rebuilt file with source changes.

- src/index.html and src/machine-grid.js control the 3D layout.
- src/wheel-press.js and src/mhft-lift.js define the press illustrations.
- src/Standalone contains the three source portal snapshots. Keep their line endings intact.
- src/ClientReview contains the embedded review exports.

Check both lines, press sequences, dimension toggles and PDF downloads after rebuilding. The illustrations are for discussion only. Survey positions, crane configurations and lift capacities require separate engineering verification.
