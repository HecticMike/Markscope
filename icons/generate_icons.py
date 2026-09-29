"""Generate Markscope's compact utility icon at Chromium sizes."""

from pathlib import Path

from PIL import Image, ImageDraw


BASE_SIZE = 512
TARGET_SIZES = (16, 32, 48, 128)

TOOL = (32, 42, 54, 255)
TOOL_EDGE = (17, 24, 32, 255)
WHITE = (255, 255, 255, 255)
BLUE = (69, 163, 255, 255)


def rounded_line(draw: ImageDraw.ImageDraw, points, fill, width):
    """Draw a polyline with reliable round endpoints."""
    draw.line(points, fill=fill, width=width, joint="curve")
    radius = width // 2
    for x, y in (points[0], points[-1]):
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=fill)


def make_icon() -> Image.Image:
    image = Image.new("RGBA", (BASE_SIZE, BASE_SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    # Flat, square tool tile. A narrow edge keeps it crisp on light toolbars.
    draw.rounded_rectangle((24, 24, 488, 488), radius=94, fill=TOOL_EDGE)
    draw.rounded_rectangle((31, 31, 481, 481), radius=88, fill=TOOL)

    # Bookmark ribbon, matching the in-app SVG.
    stroke = 32
    rounded_line(draw, [(126, 103), (126, 410)], WHITE, stroke)
    rounded_line(draw, [(126, 103), (318, 103)], WHITE, stroke)
    rounded_line(draw, [(126, 410), (222, 350), (318, 410)], WHITE, stroke)
    rounded_line(draw, [(318, 103), (318, 178)], WHITE, stroke)
    rounded_line(draw, [(318, 279), (318, 410)], WHITE, stroke)

    # Search lens overlaps the ribbon just as it does in the popup mark.
    lens_box = (270, 126, 398, 254)
    draw.ellipse(lens_box, fill=TOOL, outline=BLUE, width=32)
    rounded_line(draw, [(374, 230), (445, 301)], BLUE, 34)

    return image


def main() -> None:
    output_dir = Path(__file__).resolve().parent
    icon = make_icon()
    for target_size in TARGET_SIZES:
        resized = icon.resize((target_size, target_size), Image.Resampling.LANCZOS)
        resized.save(output_dir / f"icon-{target_size}.png", optimize=True)
    print(f"Generated Markscope utility icons: {', '.join(map(str, TARGET_SIZES))} px")


if __name__ == "__main__":
    main()
