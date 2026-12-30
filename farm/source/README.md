# Farm world: source

Everything needed to rebuild the farm world page. No outside models or images: all shapes are made by the Python files.

- `sdf.py`: the sculpting kit (soft shapes melted together, turned into 3D surfaces)
- `soft.py`: the two anime characters
- `beings.py`: the animals, and the clay characters
- `quiet.py`: anime trees, bushes, windmill, well, stone walls, wildflowers
- `world.py`: house, fences, bridge, crops, decorations, and the colours of each style
- `pack.py`: puts all models of a style into one file
- `app.js`, `ui.html`: the page itself (drawing, movement, petting, menus)
- `shot.js`, `play.js`: picture and play tests (need Playwright)

Rebuild (Python with numpy and scikit-image):

    python3 pack.py anime clay
    bash mkpage.sh

The finished page is then in `out/`.
