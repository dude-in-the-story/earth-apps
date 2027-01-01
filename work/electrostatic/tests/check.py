from pathlib import Path
import math, shutil, os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
PAGE = ROOT / "electrostatic.html"
if not PAGE.exists():
    PAGE = Path.cwd() / "electrostatic.html"

with sync_playwright() as p:
    executable = os.environ.get("CHROMIUM_PATH") or shutil.which("chromium") or shutil.which("google-chrome")
    browser = p.chromium.launch(executable_path=executable, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(PAGE.as_uri())
    def near(expr, expected, tol=1e-9):
        assert math.isclose(page.evaluate(expr), expected, rel_tol=tol), expr
    expected_g = 6.67430e-11*5.9722e24/(6371e3)**2
    near("calculate({m:70,M:5.9722e24,R:6371,h:0,gCustom:9.81,EInput:100,QInput:-451600,a:.5,d:1,target:'newton',source:'field'}).q", 70*expected_g/100)
    assert page.locator("#result").inner_text().startswith("+6.8")
    assert page.locator("#energyJ").inner_text() != "—"
    page.locator("[data-target=custom]").click()
    page.locator("#mass").fill("1")
    assert page.locator("#result").inner_text() == "+0.0981 C"
    page.locator("#field").fill("-100")
    assert page.locator("#result").inner_text() == "-0.0981 C"
    assert page.locator("#electronsLabel").inner_text() == "Electrons added"
    page.locator("#field").fill("0")
    assert page.locator("#outputs").is_hidden()
    page.locator("#field").fill("100")
    assert page.locator("#outputs").is_visible()
    page.locator("[data-source=charge]").click()
    page.locator("#planetCharge").fill("-451600")
    exp = 9.81/(8.9875517923e9*451600/(6371e3)**2)
    near("calculate({m:1,M:5.9722e24,R:6371,h:0,gCustom:9.81,EInput:100,QInput:-451600,a:.5,d:1,target:'custom',source:'charge'}).q", exp)
    page.locator("#objectRadius").fill("")
    assert page.locator("#energyOutputs").is_hidden()
    assert page.locator("#objectRadius").is_visible()
    page.locator("#objectRadius").fill("0.5")
    assert page.locator("#energyOutputs").is_visible()
    page.locator("#reset").click()
    assert page.locator("#mass").input_value()=="70"
    assert page.locator("#result").inner_text().startswith("+6.8")
    for width in (320, 390, 768, 1280):
        page.set_viewport_size({"width":width,"height":900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"overflow at {width}px"
    assert not errors, errors
    if os.environ.get("SCREENSHOT_DIR"):
        for width in (390,1280):
            page.set_viewport_size({"width":width,"height":900})
            page.screenshot(path=str(Path(os.environ["SCREENSHOT_DIR"])/f"electrostatic-{width}.png"), full_page=True)
    browser.close()
print("Electrostatic: formula, polarity, input recovery, mode switching, reset and responsive checks passed.")
