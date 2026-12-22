from pathlib import Path
from PIL import Image

source = Path("public/icons/gal-rush-icon.webp")
res = Path("android/app/src/main/res")
manifest = Path("android/app/src/main/AndroidManifest.xml")
if not source.exists() or not manifest.exists():
    raise SystemExit("GAL RUSH launcher icon source or Android manifest is missing.")

image = Image.open(source).convert("RGBA")
densities = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
for folder, size in densities.items():
    target = res / folder
    target.mkdir(parents=True, exist_ok=True)
    icon = image.resize((size, size), Image.Resampling.LANCZOS)
    icon.save(target / "gal_rush_launcher.png", optimize=True)
    icon.save(target / "gal_rush_launcher_round.png", optimize=True)

xml = manifest.read_text(encoding="utf-8")
xml = xml.replace('android:icon="@mipmap/ic_launcher"', 'android:icon="@mipmap/gal_rush_launcher"')
xml = xml.replace('android:roundIcon="@mipmap/ic_launcher_round"', 'android:roundIcon="@mipmap/gal_rush_launcher_round"')
if '@mipmap/gal_rush_launcher' not in xml:
    raise SystemExit("Could not set the custom GAL RUSH launcher icon in AndroidManifest.xml.")
manifest.write_text(xml, encoding="utf-8")
print("Applied the supplied GAL RUSH icon to all Android launcher densities.")
