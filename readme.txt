========================================================================
             ABHRADEEP PAL PORTFOLIO — BRAND LOGO CUSTOMIZATION
========================================================================

The brand logo for the portfolio is a high-fidelity, responsive vector
SVG element embedded directly into the source code of the navigation bar.
This guarantees razor-sharp rendering, high-efficiency volumetric glow
filters, and animated twinkling sparkles.

To modify, update, or completely replace this logo, follow the steps below.

------------------------------------------------------------------------
METHOD 1: EDITING THE EMBEDDED SHARP VECTOR SVG (RECOMMENDED)
------------------------------------------------------------------------
If you want to keep the sharp vector quality but change the shape/letters
from "AP" to something else, you can edit the inline SVG code inside:
👉 File: `src/App.tsx` (around line 926, inside the `Navbar` component)

1. Open `src/App.tsx` and locate the `<svg id="ap-logo" ...>` block.
2. To change the structure/paths:
   - Under the `{/* Crisp Foreground White 'AP' Layer */}` comment,
     modify the `d="..."` values of the `<path>` tags.
   - For example:
     <g stroke="#ffffff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
       <path d="YOUR_SVG_PATH_1" />
       <path d="YOUR_SVG_PATH_2" />
     </g>
3. To customize gradient colors:
   - Locate the `<linearGradient id="apLogoGrad" ...>` element under `<defs>`.
   - Update the `stopColor` hex values (e.g., Change `#38bdf8` or `#f472b6` to
     your brand's primary color palette).
4. To remove or relocate the twinkling sparkles:
   - Remove or modify any `<g className="animate-[pulse_...]" ...>` blocks
     located near the bottom of the `<svg>` markup.

------------------------------------------------------------------------
METHOD 2: REPLACING THE SVG LOGO WITH A CUSTOM IMAGE FILE (PNG/SVG/JPG)
------------------------------------------------------------------------
If you have a pre-existing custom image file (such as a custom PNG or SVG)
and want to display it instead of the vector "AP" logo, follow these steps:

1. Place your brand new logo image inside the public directory
   (or upload it in your workspace). E.g. save it as `/logo.png`.
2. Open `src/App.tsx` and find the `<div className="relative w-8 h-8 ...">`
   container wrapper inside the `Navbar` component.
3. Replace the entire `<svg id="ap-logo" ...> ... </svg>` block with an `<img>`
   tag matching the styles exactly to maintain perfect alignment:

   ```tsx
   <div className="relative w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center overflow-visible group-hover:scale-110 transition-transform duration-500 shrink-0">
     <img 
       src="/logo.png" 
       alt="Custom Brand Logo" 
       referrerPolicy="no-referrer"
       className="w-full h-full object-contain filter drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]"
     />
   </div>
   ```

4. Save the file. The development live-preview will update automatically.

------------------------------------------------------------------------
METHOD 3: UPDATING THE BRAND TEXT GREETING
------------------------------------------------------------------------
To change the capitalized brand greeting text (e.g., "ABHRADEEP PAL") that sits
beside the logo icon:

1. In `src/App.tsx` (around line 1015), locate the text label span:
   ```tsx
   <span className="hidden sm:inline tracking-[0.25em] font-mono text-[11px] text-white/90">
     ABHRADEEP PAL
   </span>
   ```
2. Replace `ABHRADEEP PAL` with your own company name or custom brand title.

========================================================================
