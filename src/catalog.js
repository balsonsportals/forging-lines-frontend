const MACHINES_17 = [
  { no: "01", line: "Wheel Line", oem: "Sub-vendor / Schuler", img: "saw_wheel", name: "Circular Sawing Machine (2 Nos)", key: "Heavy carbide billet saw for wheel cut blocks (~22,000 kg)" },
  { no: "02", line: "Wheel Line", oem: "GLAMA", img: "portal_buffer", name: "Portal Robot Buffer Area / Cut Block", key: "3-axis gantry buffer storing up to 24 wheel cut blanks (~8,500 kg)" },
  { no: "03", line: "Wheel Line", oem: "GLAMA", img: "portal_twins", name: "Handling Robots 1, 2, 3 (Portal Twins) & 4", key: "Twin synchronized gantry robots moving hot wheels (~18,000 kg)" },
  { no: "04", line: "Wheel Line", oem: "SGGT", img: "descaler", name: "Descaling Unit (Wheel Forging Line)", key: "High-pressure 140–180 bar water-jet scale removal (~10,000 kg)" },
  { no: "05", line: "Wheel Line", oem: "SCHULER", img: "mh10000", name: "Hydraulic Forging Press MH-10000 (2.0×3.8m)", key: "Flagship 10,000-ton 4-column primary wheel forging press & tooling", heavy: true },
  { no: "06", line: "Wheel Line", oem: "JERKO", img: "jerko_lube", name: "Cooling & Lubrication Devices (MH-10000 & MH-5000)", key: "Centralized cooling water, lube tanks, plate heat exchangers & filtration" },
  { no: "07", line: "Wheel Line", oem: "SCHULER", img: "mhrv180", name: "Schuler Wheel Roller MHRV 180/80", key: "Radial (1800 kN) / Axial (800 kN) wheel profiling mill (~45,000 kg)", heavy: true },
  { no: "08", line: "Wheel Line", oem: "SCHULER", img: "mh5000", name: "Hydraulic Forging Press MH-5000 Dishing Press", key: "5,000-ton 4-column hydraulic dishing & hub punching press & tooling", heavy: true },
  { no: "09", line: "Wheel Line", oem: "Schuler", img: "tool_cart", name: "Tandem Tool Change Cart (for MH-5000)", key: "Rail-mounted hydraulic quick-change upper/lower die cart (~12,000 kg)" },
  { no: "10", line: "Wheel Line", oem: "G&K", img: "marking_wheel", name: "Marking Press (MP-500 — Wheel Line)", key: "Automated hot-stamping press for wheel part/heat identification" },
  { no: "11", line: "Wheel Line", oem: "Schuler", img: "laser_measure", name: "Order / Laser Measuring Device ('Wheel')", key: "Non-contact 3D laser + probe dimensional inspection for forged wheels" },
  { no: "12", line: "Axle Line", oem: "Sub-vendor / Schuler", img: "saw_axle", name: "Circular Sawing Machine (Axle Line, 2 Nos)", key: "Carbide circular saw cutting Ø90–Ø180 mm axle bars (~8,500 kg)" },
  { no: "13", line: "Axle Line", oem: "GLAMA", img: "axle_manips", name: "Charging Manipulators 1, 2 & 3 (Robots I & II)", key: "Pick-up, Pre-positioner & Press Charger manipulators (R10m/R6m reach)" },
  { no: "14", line: "Axle Line", oem: "SGGT", img: "descaler", name: "Descaling Device (Axle Forging Line)", key: "High-pressure hydraulic water descaling chamber + turnover table" },
  { no: "15", line: "Axle Line", oem: "SCHULER", img: "mhft10", name: "Hydraulic Forging Press MHFT-10 & Tooling", key: "1,000-ton (10,000 kN) Open-Die Hydraulic Forging Press (Hall A center)", heavy: true },
  { no: "16", line: "Axle Line", oem: "G&K", img: "marking_axle", name: "Marking Device G&K (Axle Line)", key: "Automated hot-stamping axle marking unit + cutting station" },
  { no: "17", line: "Axle Line", oem: "Schuler / Sub-vendor", img: "roller_tables", name: "Roller Tables & Walking Beam Conveyors", key: "Heavy high-temp roller tables & walking beam conveyors (10–15T cap.)" }
];

const GALLERY_ITEMS = [
  { key: "wheel_overview_1", title: "SCHULER Wheel Forging Line — 3D Full Layout", line: "Overview", oem: "11 Machines" },
  { key: "wheel_overview_2", title: "SCHULER Wheel Forging Line — 11-Machine Process Map", line: "Overview", oem: "Wheel Line" },
  { key: "wheel_grid", title: "Wheel Forging Line — 11 Machines Specification Board", line: "Overview", oem: "Wheel Line" },
  { key: "axle_overview_1", title: "SCHULER Axle Forging Line — 3D Full Layout", line: "Overview", oem: "6 Machines" },
  { key: "axle_overview_2", title: "SCHULER Axle Forging Line — 6-Machine Process Map", line: "Overview", oem: "Axle Line" },
  ...MACHINES_17.map(m => ({ key: m.img, title: `#${m.no} ${m.name}`, line: m.line, oem: m.oem }))
];

const SCENES = {
  MASTER: {
    id: "MASTER", label: "Dual Forging Lines", badge: "17 Machines",
    title: "BALSONS × SCHULER — Dual Forging Press Digital Twin (Furnaces Removed)",
    meta: "Hall B Wheel Line (~41.5m, 11 Machines) + Hall A Axle Line (6 Machines) • Dynamic Sparks, EOT Cranes & Hydraulic Piping",
    cam: { pos: [62, 42, 60], target: [0, 3, 0] },
    zones: [
      {
        id: "ms-mh10000", code: "#05 MH-10000", name: "Schuler 10,000T Forging Press (Hall B)", oem: "SCHULER", heavy: true, img: "mh10000",
        pos: [-12, 6.2, -15], camOffset: [19, 13, 19],
        summary: "Centerpiece of the 41.5 m Wheel Forging Line in Hall B (Ref. Point Wheel Line, 18,550 + 20,300 mm press bay). 4-column hydraulic press with 2.0m × 3.8m die table, overhead accumulators & live forging impact sparks.",
        specs: [
          { l: "Press Capacity", v: "10,000 Tons" },
          { l: "Die Table Size", v: "2,000 × 3,800 mm" },
          { l: "Hall B Bay Span", v: "45,000 mm (M–G)" },
          { l: "Line Length", v: "APPROX. 41.5 m" }
        ],
        notes: [
          "Requires heavy-lift rigging plan for press bed, 4 tie-rod columns, main cylinder crown, and overhead accumulators.",
          "Connected via color-coded high-pressure hydraulic headers to the 34.1 m Hydraulic Room & JERKO skid."
        ]
      },
      {
        id: "ms-mhrv", code: "#07 MHRV 180/80", name: "Schuler Wheel Roller & MH-5000 Dishing Press", oem: "SCHULER", heavy: true, img: "mhrv180",
        pos: [12, 5.2, -15], camOffset: [19, 12, 18],
        summary: "Downstream wheel forming duo: MHRV 180/80 radial-axial rolling mill (~45 MT) with twin conical rolls followed by MH-5000 5,000T Dishing Press, Tandem Tool Cart, MP-500 Marker & Laser Metrology.",
        specs: [
          { l: "Roller Force", v: "1800 kN Rad / 800 Ax" },
          { l: "Dishing Press", v: "MH-5000 (5,000T)" },
          { l: "Roller Weight", v: "Approx. 45,000 kg" },
          { l: "Tool Change", v: "Tandem Rail Cart" }
        ],
        notes: [
          "GLAMA Portal Twin Handling Robots (#03) transfer red-hot wheels across MH-10000 → MHRV 180/80 → MH-5000.",
          "JERKO Cooling & Lubrication system (#06) supplies temperature-controlled oil/water to both presses."
        ]
      },
      {
        id: "ms-mhft10", code: "#15 MHFT-10", name: "Schuler 1,000T Open-Die Axle Press (Hall A)", oem: "SCHULER", heavy: true, img: "mhft10",
        pos: [0, 5.5, 16], camOffset: [18, 12, 18],
        summary: "Heart of Hall A Axle Forging Line: 1,000-ton (10,000 kN) Open-Die Hydraulic Forging Press angled at the center of the 5,000 + 5,000 mm dual-robot forging cell with rapid forging strokes & spark bursts.",
        specs: [
          { l: "Press Force", v: "10,000 kN (1,000T)" },
          { l: "Cell Pitch", v: "5,000 + 5,000 mm" },
          { l: "Hall A Bay Span", v: "40,000 mm (G–B)" },
          { l: "Hydraulic Room", v: "Hall A South Annex" }
        ],
        notes: [
          "Fed by GLAMA Charging Manipulators 1, 2 & 3 (#13, R10,000 / R6,000 mm reach arcs) and SGGT Descaler (#14).",
          "ANDRITZ RHF100 & HTF100 furnaces are strictly excluded from Balsons scope and omitted from this portal."
        ]
      },
      {
        id: "ms-ax-aux", code: "#12–#17 AXLE AUX", name: "Axle Saws, GLAMA Robots, G&K Marker & Conveyors", oem: "GLAMA / G&K", heavy: false, img: "axle_overview_1",
        pos: [22, 3.6, 16], camOffset: [19, 12, 18],
        summary: "Complete mechanical material-handling chain for Axle Line: Circular Saws (#12), SGGT Descaler (#14) with 160-bar water mist, GLAMA Manipulators (#13), G&K Marker (#16) & Walking Beam Conveyors (#17).",
        specs: [
          { l: "Axle Saw Range", v: "Ø90 – Ø180 mm" },
          { l: "Conveyor Cap.", v: "10,000 – 15,000 kg" },
          { l: "Marking OEM", v: "G&K Hot-Stamp" },
          { l: "Scope Status", v: "100% Balsons Mech" }
        ],
        notes: [
          "All mechanical alignments tied directly to Drawing 710037124 Rev D 'Ref. Point Axles Line'."
        ]
      }
    ]
  },

  "WHEEL-LINE": {
    id: "WHEEL-LINE", label: "Wheel Line (11)", badge: "Hall B • 41.5m",
    title: "SCHULER Wheel Forging Line — All 11 Machines (Hall B, Axes 15–21)",
    meta: "Saws → GLAMA Buffer → SGGT Descaler (160 bar) → MH-10000 → MHRV 180/80 → MH-5000 → MP-500 → Laser Check",
    cam: { pos: [42, 24, 38], target: [0, 3, 0] },
    zones: [
      {
        id: "wl-saw", code: "#01–#02 SAW & BUFFER", name: "Circular Saws (×2) & GLAMA Portal Buffer", oem: "GLAMA", heavy: false, img: "portal_buffer",
        pos: [-28, 3.6, 2], camOffset: [15, 9, 15],
        summary: "Entry cutting & staging cell: 2× Circular Sawing Machines (#01) cutting wheel billets feeding the GLAMA 3-axis Portal Robot Buffer Area (#02, up to 24 cut blocks, ~8,500 kg).",
        specs: [{ l: "Sawing Units", v: "2 Nos (~22 MT)" }, { l: "Buffer Capacity", v: "Up to 24 Blanks" }, { l: "Buffer Weight", v: "Approx. 8,500 kg" }, { l: "Robot Make", v: "GLAMA 3-Axis" }],
        notes: ["Requires precision floor-rail leveling for GLAMA gantry columns before robot calibration."]
      },
      {
        id: "wl-desc", code: "#04 SGGT DESCALER", name: "SGGT High-Pressure Water Descaling Unit", oem: "SGGT", heavy: false, img: "descaler",
        pos: [-16, 3.8, 2], camOffset: [14, 9, 14],
        summary: "High-pressure water-jet descaling chamber (140–180 bar, ~10,000 kg) with live animated water-mist plume stripping furnace scale off hot wheel billets prior to MH-10000.",
        specs: [{ l: "Jet Pressure", v: "140 – 180 bar" }, { l: "Machine Weight", v: "Approx. 10,000 kg" }, { l: "OEM Make", v: "SGGT" }, { l: "Scale Pit", v: "Customer Civil Scope" }],
        notes: ["Connects to high-pressure pump skid and customer-supplied scale pit drainage."]
      },
      {
        id: "wl-mh10000", code: "#05 MH-10000", name: "SCHULER MH-10000 Hydraulic Forging Press", oem: "SCHULER", heavy: true, img: "mh10000",
        pos: [-5, 6.2, 2], camOffset: [17, 11, 17],
        summary: "Flagship 10,000-ton 4-column hydraulic forging press (2,000 × 3,800 mm die table) with dynamic ram compression, pulsing thermal die light, and radial forging spark bursts.",
        specs: [{ l: "Nominal Force", v: "10,000 Tons" }, { l: "Die Table (L×W)", v: "2,000 × 3,800 mm" }, { l: "Aux System", v: "JERKO Cooling/Lube" }, { l: "Hydraulic Room", v: "34,100 mm N Annex" }],
        notes: ["Heaviest single mechanical erection assembly on site — sequence bedplate, 4 columns, moving crosshead, and upper crown.", "High-pressure hydraulic piping routes directly North to the 34.1 m Hydraulic Room."]
      },
      {
        id: "wl-twins", code: "#03 PORTAL TWINS", name: "GLAMA Handling Robot Portal Twins (1–4)", oem: "GLAMA", heavy: false, img: "portal_twins",
        pos: [4.5, 5.2, 2], camOffset: [15, 10, 15],
        summary: "Synchronized twin overhead gantry handling robots (~18,000 kg) with articulated jaws transferring glowing forged wheels across MH-10000 → MHRV 180/80 → MH-5000.",
        specs: [{ l: "Robot Config", v: "Twin Overhead Portal" }, { l: "System Weight", v: "Approx. 18,000 kg" }, { l: "OEM Make", v: "GLAMA" }, { l: "Control", v: "Siemens PLC Sync" }],
        notes: ["Portal span bridges directly over press transfer line; coordinate erection with press crown completion."]
      },
      {
        id: "wl-mhrv", code: "#07 MHRV 180/80", name: "SCHULER Wheel Roller MHRV 180/80", oem: "SCHULER", heavy: true, img: "mhrv180",
        pos: [12, 4.6, 2], camOffset: [15, 10, 15],
        summary: "Heavy-duty radial-axial wheel rolling mill (1,800 kN radial / 800 kN axial, ~45,000 kg) with live rotating conical axial rolls shaping glowing wheel web, rim & flange.",
        specs: [{ l: "Radial / Axial", v: "1,800 kN / 800 kN" }, { l: "Machine Weight", v: "Approx. 45,000 kg" }, { l: "OEM Make", v: "SCHULER" }, { l: "Base Frame", v: "Heavy Welded Steel" }],
        notes: ["Critical optical alignment between radial guide rollers, axial conical rolls, and main drive gearbox."]
      },
      {
        id: "wl-mh5000", code: "#08–#09 MH-5000", name: "MH-5000 Dishing Press & Tandem Tool Cart", oem: "SCHULER", heavy: true, img: "mh5000",
        pos: [22, 5.6, 2], camOffset: [16, 11, 16],
        summary: "5,000-ton 4-column hydraulic dishing & hub-punching press paired with rail-mounted Tandem Tool Change Cart (#09, ~12,000 kg) cycling smoothly on precision floor rails.",
        specs: [{ l: "Nominal Force", v: "5,000 Tons" }, { l: "Tool Cart Wt.", v: "Approx. 12,000 kg" }, { l: "Lube / Cooling", v: "JERKO Shared Skid" }, { l: "OEM Make", v: "SCHULER" }],
        notes: ["Tandem Tool Change Cart rails must be laser-leveled flush with MH-5000 bolster datum."]
      },
      {
        id: "wl-finish", code: "#10–#11 MARK & LASER", name: "G&K Marking Press MP-500 & Laser Metrology", oem: "G&K / SCHULER", heavy: false, img: "laser_measure",
        pos: [32, 3.6, 2], camOffset: [15, 10, 15],
        summary: "Final wheel quality & traceability stations: MP-500 Hot-Stamping Marking Press (#10) and automatic 3D Laser + Probe Order Measuring Device (#11) with live laser scan plane.",
        specs: [{ l: "Marking Unit", v: "MP-500 Hot Stamp" }, { l: "Metrology", v: "3D Laser + Contact" }, { l: "Accuracy", v: "±0.15 mm Profile" }, { l: "Controls", v: "42.05m Electric Room" }],
        notes: ["Laser Measuring Device requires vibration-isolated base anchor bolts and dust-shielded commissioning."]
      },
      {
        id: "wl-hyd", code: "#06 JERKO & HYD RM", name: "JERKO Cooling/Lube, Hydraulic & Electric Rooms", oem: "JERKO / SCHULER", heavy: false, img: "jerko_lube",
        pos: [2, 3.4, -14], camOffset: [21, 12, 18],
        summary: "North press utility spine (Drawing 710037124 Sheet 1): 34,100 mm Hydraulic Room, 42,050 mm Electric Room, JERKO Cooling/Lube skid (#06), and high-pressure interconnecting piping.",
        specs: [{ l: "Hydraulic Room", v: "34,100 mm Length" }, { l: "Electric Room", v: "42,050 mm Length" }, { l: "Lube Skid OEM", v: "JERKO Filtration" }, { l: "Civil Building", v: "Customer Supply" }],
        notes: ["Balsons installs hydraulic power packs, JERKO tanks/heat exchangers, and high-pressure interconnecting piping."]
      }
    ]
  },

  "AXLE-LINE": {
    id: "AXLE-LINE", label: "Axle Line (6)", badge: "Hall A • MHFT-10",
    title: "SCHULER Axle Forging Line — All 6 Machines (Nos. 12–17, Hall A)",
    meta: "Saws → SGGT Descaler → GLAMA Manipulators 1–3 → MHFT-10 (1,000T Open Die) → G&K Marker → Walking Beams",
    cam: { pos: [36, 22, 34], target: [0, 3, 0] },
    zones: [
      {
        id: "al-saw", code: "#12 AXLE SAWS", name: "Circular Sawing Machine (Axle Line, 2 Nos)", oem: "Sub-vendor", heavy: false, img: "saw_axle",
        pos: [-24, 3.2, 0], camOffset: [14, 9, 14],
        summary: "Twin carbide-tipped circular sawing stations cutting Ø90–Ø180 mm forged axle bar feedstock to exact billet length (~8,500 kg).",
        specs: [{ l: "Axle Bar Dia.", v: "Ø90 – Ø180 mm" }, { l: "Machine Weight", v: "Approx. 8,500 kg" }, { l: "Units", v: "2 Nos" }, { l: "Drive Power", v: "15 kW Main Motor" }],
        notes: ["Includes hydraulic clamping vise, mist coolant unit, and discharge roller conveyor."]
      },
      {
        id: "al-desc", code: "#14 DESCALER", name: "SGGT Axle Descaling Device & Turnover Table", oem: "SGGT", heavy: false, img: "descaler",
        pos: [-13, 3.5, -5], camOffset: [14, 9, 14],
        summary: "High-pressure water descaling unit with live 160-bar water-mist spray paired with mechanical Turnover Table conditioning hot axle blanks ahead of GLAMA Manipulator 1.",
        specs: [{ l: "OEM Make", v: "SGGT" }, { l: "Jet Pressure", v: "140 – 180 bar" }, { l: "Companion Unit", v: "Turnover Table" }, { l: "Scale Drainage", v: "Customer Civil" }],
        notes: ["Positioned at 45° transition between billet staging and Forging Robot I reach envelope."]
      },
      {
        id: "al-manips", code: "#13 GLAMA ROBOTS", name: "GLAMA Charging Manipulators 1, 2 & 3 (Robots I & II)", oem: "GLAMA", heavy: false, img: "axle_manips",
        pos: [-6, 3.6, 2], camOffset: [15, 10, 15],
        summary: "Three synchronized heavy-duty axle manipulators (Pick-Up, Pre-Positioner, Press Charger) with articulated arms operating across R10,000 / R6,000 mm arcs on either side of MHFT-10.",
        specs: [{ l: "Robot Reach Arcs", v: "R10,000 / R6,000 mm" }, { l: "Manipulator Pitch", v: "5,000 + 5,000 mm" }, { l: "OEM Make", v: "GLAMA" }, { l: "Drive System", v: "Hydraulic Servo" }],
        notes: ["Synchronized with MHFT-10 press strokes via Siemens PLC for high-speed open-die axle forging."]
      },
      {
        id: "al-mhft10", code: "#15 MHFT-10", name: "SCHULER Hydraulic Forging Press MHFT-10 (1,000T)", oem: "SCHULER", heavy: true, img: "mhft10",
        pos: [2, 5.5, 2], camOffset: [15, 10, 15],
        summary: "Flagship 1,000-ton (10,000 kN) Open-Die Hydraulic Forging Press angled at the center of Hall A forging cell, firing high-speed open-die strokes with forging spark bursts.",
        specs: [{ l: "Nominal Force", v: "10,000 kN (1,000T)" }, { l: "Press Type", v: "Open-Die Hydraulic" }, { l: "Bolster Plate", v: "1,400 × 1,200 mm" }, { l: "OEM Make", v: "SCHULER" }],
        notes: ["Angled orientation (exact Sheet 1 layout) optimizes dual-robot entry/exit clearance.", "Connected to Hall A Hydraulic Room via high-pressure pipe run."]
      },
      {
        id: "al-mark", code: "#16 G&K MARKING", name: "G&K Axle Marking Device & Cutting Station", oem: "G&K", heavy: false, img: "marking_axle",
        pos: [12, 3.2, 6], camOffset: [14, 9, 14],
        summary: "Automated G&K hot-stamping marking machine (alphanumeric, 2D DataMatrix, heat no.) positioned alongside the axle cutting device at press cell exit.",
        specs: [{ l: "OEM Make", v: "G&K Marking" }, { l: "Workpiece Dia.", v: "Ø80 – Ø240 mm" }, { l: "Repeatability", v: "±0.1 mm" }, { l: "Station Pair", v: "Cutting Device" }],
        notes: ["Protected by interlocked safety guarding and servo-driven X-axis positioning."]
      },
      {
        id: "al-conv", code: "#17 CONVEYORS", name: "Roller Tables, Walking Beams & Hall A Hyd. Room", oem: "SCHULER", heavy: false, img: "roller_tables",
        pos: [23, 2.5, 2], camOffset: [15, 10, 15],
        summary: "Heavy high-temperature Roller Tables & Walking Beam Conveyors (10–15T capacity) transferring forged axles out of the cell, plus South Annex Hydraulic Room.",
        specs: [{ l: "Load Capacity", v: "10,000 – 15,000 kg" }, { l: "Temp Rating", v: "Up to 850°C (Hot)" }, { l: "Hydraulic Room", v: "Hall A South Annex" }, { l: "Drive", v: "Gear Motor + Chain" }],
        notes: ["Balsons mechanical scope ends cleanly at forged axle transfer take-over — zero ANDRITZ furnace interface."]
      }
    ]
  },

  "HEAVY-LIFTS": {
    id: "HEAVY-LIFTS", label: "Heavy-Lift Presses", badge: "4 Flagships",
    title: "Balsons Heavy-Lift Rigging Bay — 4 Flagship Schuler Machines",
    meta: "Close-up cinema inspection of MH-10000 (10,000T), MHRV 180/80 (45T), MH-5000 (5,000T) & MHFT-10 (1,000T) under EOT Crane",
    cam: { pos: [32, 18, 32], target: [0, 4.2, 0] },
    zones: [
      {
        id: "hl-mh10000", code: "MH-10000", name: "10,000T Hydraulic Forging Press (Wheel Line)", oem: "SCHULER", heavy: true, img: "mh10000",
        pos: [-15, 6.2, 0], camOffset: [13, 9, 13],
        summary: "Primary heavy-lift centerpiece: 4-column tie-rod press with 2.0m × 3.8m bolster, overhead hydraulic accumulators, chrome tie-rods, and pulsing forging die glow.",
        specs: [{ l: "Force", v: "10,000 Tons" }, { l: "Die Table", v: "2,000 × 3,800 mm" }, { l: "Line", v: "Wheel Line (Hall B)" }, { l: "Lube", v: "JERKO Skid" }],
        notes: ["Verify overhead hall EOT crane hook height + mobile/gantry jacking plan before bedplate lowering."]
      },
      {
        id: "hl-mhrv", code: "MHRV 180/80", name: "Schuler Wheel Roller Mill (~45,000 kg)", oem: "SCHULER", heavy: true, img: "mhrv180",
        pos: [-5, 4.6, 0], camOffset: [13, 8.5, 13],
        summary: "Compact, high-density radial-axial wheel rolling machine (~45 MT) with twin 45 kW AC drive motors, spinning conical axial rolls, and glowing wheel profile.",
        specs: [{ l: "Radial / Axial", v: "1,800 / 800 kN" }, { l: "Weight", v: "Approx. 45,000 kg" }, { l: "Main Drive", v: "2 × 45 kW AC" }, { l: "Line", v: "Wheel Line (Hall B)" }],
        notes: ["Laser-level base frame on precision steel shims; grouting executed by Customer civil team."]
      },
      {
        id: "hl-mh5000", code: "MH-5000", name: "5,000T Hydraulic Dishing Press + Tandem Cart", oem: "SCHULER", heavy: true, img: "mh5000",
        pos: [6, 5.6, 0], camOffset: [13, 9, 13],
        summary: "5,000-ton 4-column dishing/punching press paired with 12-ton rail-mounted Tandem Tool Change Cart cycling live on floor rails.",
        specs: [{ l: "Force", v: "5,000 Tons" }, { l: "Tool Cart", v: "12,000 kg Tandem" }, { l: "Line", v: "Wheel Line (Hall B)" }, { l: "PLC", v: "Siemens S7-1500" }],
        notes: ["Align tool-change rails within ±0.5 mm to bolster T-slot centerline."]
      },
      {
        id: "hl-mhft10", code: "MHFT-10", name: "1,000T Open-Die Axle Forging Press (Hall A)", oem: "SCHULER", heavy: true, img: "mhft10",
        pos: [16, 5.4, 0], camOffset: [13, 9, 13],
        summary: "High-speed 10,000 kN (1,000T) Open-Die Hydraulic Press for railway & locomotive axles with rapid forging impacts and spark bursts.",
        specs: [{ l: "Force", v: "10,000 kN (1,000T)" }, { l: "Bolster", v: "1,400 × 1,200 mm" }, { l: "Line", v: "Axle Line (Hall A)" }, { l: "Robots", v: "GLAMA Sync" }],
        notes: ["Check 45° angular datum on Hall A Ref. Point before tightening anchor nuts."]
      }
    ]
  }
};

/* ============================================================================
   3. APP STATE
   ============================================================================ */

