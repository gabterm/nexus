"""Recortes de detalhe para o tour visual do README, a partir das capturas em docs/screenshots/.

Rodado no fim do scripts/screenshots.sh. As coordenadas são do layout de 1600x900 (capturas em 2x).
"""
from pathlib import Path

from PIL import Image

SHOTS = Path(__file__).resolve().parent.parent / "docs" / "screenshots"
SCALE = 2  # capturas em 3200x1800

# nome do arquivo: (captura de origem, caixa em pixels do layout 1600x900)
CROPS = {
    "detail-system.png": ("nexus-tron.png", (0, 0, 340, 575)),
    "detail-network.png": ("nexus-cyberpunk.png", (1258, 0, 1600, 575)),
    "detail-keyboard.png": ("nexus-ambar.png", (735, 630, 1600, 895)),
    "detail-hub.png": ("nexus-hub.png", (345, 0, 1255, 575)),
    "detail-viewer.png": ("nexus-viewer.png", (413, 67, 1179, 592)),
    "detail-files.png": ("nexus-player.png", (0, 585, 718, 895)),
}
THEMES = ("tron", "cyberpunk", "ambar", "artico", "toxico", "synthwave", "carmesim", "imperial", "console")
PAPER_THEMES = ("teletipo", "teletipo-kraft", "teletipo-carbono")
TEXT_THEMES = ("retro", "dos", "planta", "planta-noturna")


def crop(src: str, box: tuple[int, int, int, int]) -> Image.Image:
    im = Image.open(SHOTS / src).convert("RGB")
    return im.crop(tuple(v * SCALE for v in box))


def themes_strip(names: tuple[str | None, ...], cols: int) -> Image.Image:
    """Temas em grade, com um fio entre eles; a última célula pode ficar vazia."""
    w, h, gap = 800, 450, 10
    rows = -(-len(names) // cols)
    strip = Image.new("RGB", (cols * w + (cols - 1) * gap, rows * h + (rows - 1) * gap), (5, 8, 13))
    for i, name in enumerate(names):
        if name is None:
            continue
        im = Image.open(SHOTS / f"nexus-{name}.png").convert("RGB").resize((w, h), Image.LANCZOS)
        strip.paste(im, ((i % cols) * (w + gap), (i // cols) * (h + gap)))
    return strip


if __name__ == "__main__":
    for out, (src, box) in CROPS.items():
        crop(src, box).save(SHOTS / out, optimize=True)
    themes_strip(THEMES, 3).save(SHOTS / "themes.png", optimize=True)
    themes_strip(PAPER_THEMES, 3).save(SHOTS / "themes-paper.png", optimize=True)
    themes_strip(TEXT_THEMES, 4).save(SHOTS / "themes-text.png", optimize=True)
    print("detalhes:", ", ".join([*CROPS, "themes.png", "themes-text.png", "themes-paper.png"]))
