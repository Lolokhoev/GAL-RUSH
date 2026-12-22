from pathlib import Path
from io import BytesIO
import cairosvg
from PIL import Image

source = Path("public/icons/icon.svg")
res = Path("android/app/src/main/res")
manifest = Path("android/app/src/main/AndroidManifest.xml")
if not source.exists() or not manifest.exists():
    raise SystemExit("GAL RUSH SVG launcher icon source or Android manifest is missing.")
png = cairosvg.svg2png(url=str(source), output_width=512, output_height=512)
image = Image.open(BytesIO(png)).convert("RGBA")
densities = {"mipmap-mdpi":48,"mipmap-hdpi":72,"mipmap-xhdpi":96,"mipmap-xxhdpi":144,"mipmap-xxxhdpi":192}
for folder,size in densities.items():
    target=res/folder
    target.mkdir(parents=True,exist_ok=True)
    icon=image.resize((size,size),Image.Resampling.LANCZOS)
    icon.save(target/"gal_rush_launcher.png",optimize=True)
    icon.save(target/"gal_rush_launcher_round.png",optimize=True)
xml=manifest.read_text(encoding="utf-8")
xml=xml.replace('android:icon="@mipmap/ic_launcher"','android:icon="@mipmap/gal_rush_launcher"')
xml=xml.replace('android:roundIcon="@mipmap/ic_launcher_round"','android:roundIcon="@mipmap/gal_rush_launcher_round"')
if '@mipmap/gal_rush_launcher' not in xml: raise SystemExit("Could not set the custom GAL RUSH launcher icon in AndroidManifest.xml.")
manifest.write_text(xml,encoding="utf-8")
print("Rendered the GAL RUSH SVG icon and applied it to all Android launcher densities.")
