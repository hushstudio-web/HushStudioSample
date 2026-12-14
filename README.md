# Hush Studio | Three landing page samples

## Publish with GitHub Pages

1. Extract the ZIP on your computer. Open the folder that contains `index.html`.
2. Create an empty GitHub repository. For a free personal account, choose Public if you want to publish this demo.
3. Use **uploading an existing file** or **Add file → Upload files**. Drag all the contents of the extracted folder into the upload area. Keep each subfolder intact. The file `index.html` belongs at the top level of the repository.
4. Choose **Commit changes**. Under **Settings → Pages**, choose **Deploy from a branch**. Select the branch containing your files (usually `main`) and **/ (root)**. Choose **Save**.
5. Once published, use **Visit site** under Pages. The address usually looks like `https://YOUR-USERNAME.github.io/hush-studio/` when the repository is named `hush-studio`.

No build step, package installation, private keys or sign-in to the original preview is required. A public repository makes the code and assets public. Keep the licence and attribution files in the project.

## Local preview

For a local test, open the extracted folder in VS Code with Live Server. Alternatively, if Python is installed, run `python -m http.server 8000` in that folder and open [the local site](http://localhost:8000/). Use a web server for JavaScript modules and 3D assets. Opening a file directly can block them.

## Editing

The root `index.html` is the portfolio menu with sample prices. Keep `basic/`, `standard/` and `premium/` next to it. Each has its own `index.html` and uses only its own folder for local assets. Use the browser Back button to return to the portfolio.

The first car angle stays in `premium/spin/f0.webp`. The other 47 original WebP files are stored byte-for-byte as data URLs in `premium/spin/frames.js` to fit a single GitHub browser upload. The separately supplied Premium ZIP keeps all 48 WebP files individually.

### Basic Melt Coffee Club

Edit the café name, hours and address in `index.html`. Edit menu names, prices and descriptions in `cafe.js`. The photos are `latte.webp` and `menu-0.webp` through `menu-8.webp`. The WhatsApp button opens a draft and asks the visitor to choose a recipient. The map points to the neighbourhood.

### Standard Casa Sol

Edit the listing in `index.html`. The photo captions and slideshow behaviour are in `site.js`. This version includes the animations. The enquiry form validates and previews the request locally. It does not send leads to a server. WhatsApp opens a draft and asks the visitor to choose a recipient.

### Premium VELOR

The VELOR showroom includes the car model, 48 turntable images, shadow, 12 component previews, interactive part models, viewer code, paint options, fonts, Three.js and the Draco decoder. Change descriptions in `data.js`, part geometry in `models.js` and controls in `main.js`. The test-drive planner saves a preference on the device. It does not book a dealer appointment.

Keep the model credits, source links and licence files with this example. The vehicle adapts “Ferrari 458 Italia” by vicent091036 via [Three.js](https://threejs.org/examples/webgl_materials_car.html), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The open car is presented as an illustrative Spider with updated lighting, paint and brake details. The parts are illustrative models. VELOR is a concept showroom unaffiliated with Ferrari.

