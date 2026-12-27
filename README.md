# Slotform

Private source for a static laser-cut drawer divider designer and paid offline Workshop edition. Release candidate 1.0. No user account, telemetry, database, network call or recurring API cost is required for design or export. External payment and file delivery are handled by your chosen store.

## Launch

Open Launch.html from the private release kit. Upload only Slotform-Workshop.zip as the purchased download, after checking the product. Publish only the connected index.html produced by Launch.html to a static host. Never expose the public to this repository, the private kit or dist directory. No license server is used. Keep the GitHub repository private.

Read sales/operator.md for pricing assumptions, testing requirements and distribution. The release includes five example jobs. Their dimensions and cost inputs are illustrative. No physical cutting trial, market validation, listing submission, hosted checkout or store purchase has been completed.

## Git

Create a private empty GitHub repository without a generated README. In this checkout run

    git remote add origin https://github.com/YOUR-ACCOUNT/slotform.git
    git push -u origin main
    git push origin v1.0.0-rc.1

To use the bundled history on another computer, first run

    git clone Slotform.bundle slotform
    cd slotform
    git remote remove origin

## Build and verification

Use Python 3.10+ and Node 18+. The browser ZIP library is vendored with MIT notices. No npm install is required. Build without an environment variable for the launch wizard. Alternatively run with CHECKOUT_URL set to a plain HTTPS product URL to bake that link into dist/index.html.

    python3 build.py
    node tests/geometry.js
    python3 tests/check.py
    python3 tests/cad.py

The second Python script needs Playwright and /usr/bin/chromium. It exercises the built HTML in headless browser documents, generates the listing gallery in dist/Gallery and saves test exports in out. The CAD check needs ezdxf. Run the tests on the default preview build. Tests do not establish compatibility with every laser controller, browser or download policy. Confirm local file opening and 1:1 import in the target application before sale.

## Geometry

All dimensions are millimetres. The open grid uses the actual drawer sides as its perimeter. For N compartments, N−1 dividers consume stock thickness. A user can specify N−1 clear spans and leave the last to absorb the residual. Each joint has a path opening of stock thickness plus desired clearance minus total beam kerf. Each outer path is larger than target size by one kerf. Slot depth is half finished height plus 0.1 mm relief on each mating part. Desired interference depends on the stock and beam. Verify on scrap and never apply an extra kerf compensation offset on import.

A rectangular packing heuristic permits 90° rotation, 5 mm sheet borders and 3 mm spacing between bounding boxes. It does not optimize for grain, clamps or minimum sheet count. Every strip must fit intact. The isometric preview is illustrative. SVG files use mm and DXF uses closed polylines with millimetre unit metadata. Layer assignments and cut settings must be confirmed by the operator.

## Maintenance

src/engine.js handles geometry and pricing. src/render.js draws the preview. src/workshop.js is included in the paid edition only. src/app.js controls the browser UI and ZIP export. sales contains launch and buyer material. Third-party notices are in vendor/LICENSE.txt.
