"""Render the No Frills Skills PNG files from their SVG masters with ImageMagick 7."""

from pathlib import Path
from subprocess import run


BRAND = Path(__file__).resolve().parents[1] / "docs" / "brand"
TAGLINE = "Less to manage, more work done."
# The tagline is the only text that needs a font. It is the one in the SimplySay preview.
FONT = Path("C:/Windows/Fonts/segoeui.ttf")


def render(source, output, size, *, opaque=False):
    # Render each target directly from its source so the favicon keeps its small-size cut.
    format_name = "PNG24" if opaque else "PNG32"
    run(
        [
            "magick", "-background", "none", "-size", size, f"RSVG:{source}",
            "-strip", f"{format_name}:{output}",
        ],
        cwd=BRAND,
        check=True,
    )


def shapes(source):
    svg = (BRAND / source).read_text(encoding="utf-8")
    return svg.split("</title>", 1)[1].rsplit("</svg>", 1)[0]


def preview():
    # ImageMagick would use another font without an error.
    if not FONT.is_file():
        raise SystemExit(f"Cannot make preview.png: {FONT} is missing.")
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 640" width="1280" height="640">
      <clipPath id="corners"><rect width="256" height="256" rx="56"/></clipPath>
      <rect width="1280" height="640" fill="#F8F6EF"/>
      <circle cx="1280" cy="320" r="378" fill="#1F8BFF"/>
      <g transform="translate(66.5 224.5) scale(.505)">{shapes("artwork/logo.svg")}</g>
      <g transform="translate(829 161) scale(1.24)" clip-path="url(#corners)">{shapes("icons/icon.svg")}</g>
    </svg>"""
    run(
        [
            "magick", "RSVG:-", "-font", FONT.as_posix(), "-pointsize", "37", "-fill", "#1B2550",
            "-annotate", "+74+401", TAGLINE, "-strip", "PNG24:preview.png",
        ],
        cwd=BRAND,
        input=svg.encode(),
        check=True,
    )


def main():
    for name, size in [
        ("logo", "2772x512"),
        ("stacked", "1548x840"),
        ("symbol", "1024x1024"),
    ]:
        for suffix in ("", "-dark"):
            render(f"artwork/{name}{suffix}.svg", f"artwork/{name}{suffix}.png", size)

    render("favicon.svg", "icons/favicon-32.png", "32x32")
    for size in (512, 1024):
        render("icons/icon.svg", f"icons/icon-{size}.png", f"{size}x{size}", opaque=True)
    preview()


if __name__ == "__main__":
    main()
