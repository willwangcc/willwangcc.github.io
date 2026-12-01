"""Browser regression suite for Works. Run against the built Jekyll site."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("WORKS_BASE_URL", "http://127.0.0.1:4000").rstrip("/")
OUT = Path(os.environ.get("WORKS_SCREENSHOTS", "/tmp/works-preview"))
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch()
    desktop = browser.new_context(viewport={"width": 1440, "height": 1000}, reduced_motion="reduce")
    page = desktop.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(BASE + "/works/?lang=en")
    expect(page.locator("#works-grid .work-card")).to_have_count(9)
    expect(page.locator("#featured-grid .work-card")).to_have_count(3)
    expect(page.locator("#hero-title")).to_have_text("I like turning questions into things.")
    assert page.locator("#works-grid .work-name").count() == 9
    assert all(page.locator("#works-grid .work-question").all_text_contents())
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for card in page.locator("#works-grid .work-card").all():
        card.scroll_into_view_if_needed()
    page.evaluate("window.scrollTo(0,0)")
    page.screenshot(path=str(OUT / "desktop-en.png"), full_page=True)
    page.locator("#featured-grid [data-work-id='room-mind']").click()
    expect(page.locator("#drawer-title")).to_have_text("Room Mind")
    assert urlparse(page.url).fragment == "work=room-mind"
    expect(page.locator("#drawer-close")).to_be_focused()
    page.keyboard.press("Tab")
    expect(page.locator("#drawer-close")).to_be_focused()
    page.screenshot(path=str(OUT / "desktop-room-mind.png"))
    page.keyboard.press("Escape")
    expect(page.locator("#work-drawer")).to_have_attribute("aria-hidden", "true")
    expect(page.locator("#featured-grid [data-work-id='room-mind']")).to_be_focused()
    page.locator("#profile-trigger").click()
    expect(page.locator("#drawer-title")).to_have_text("Will Wang")
    assert urlparse(page.url).fragment == "about"
    page.keyboard.press("Escape")
    page.get_by_role("button", name="App", exact=True).click()
    expect(page.locator("#works-grid .work-card")).to_have_count(2)
    page.get_by_role("button", name="All (9)", exact=True).click()
    # Surprise explores all works, regardless of category, without repeats in a cycle.
    page.reload()
    expect(page.locator("#surprise-button")).to_be_enabled()
    seen = set()
    for _ in range(9):
        page.locator("#surprise-button").click()
        current = urlparse(page.url).fragment
        assert current.startswith("work=") and current not in seen, current
        seen.add(current)
        page.keyboard.press("Escape")
    last = current
    page.locator("#surprise-button").click()
    assert urlparse(page.url).fragment != last
    page.keyboard.press("Escape")
    page.goto(BASE + "/works/?lang=zh#work=a4-life")
    expect(page.locator("#drawer-title")).to_have_text("A4 Life")
    expect(page.locator(".drawer-one-liner")).to_have_text("如果人生可以像地图一样导航？")
    expect(page.locator("html")).to_have_attribute("lang", "zh-CN")
    page.keyboard.press("Escape")
    page.locator("[data-locale=en]").click()
    expect(page.locator("#hero-title")).to_have_text("I like turning questions into things.")
    page.goto(BASE + "/works/?lang=en#about")
    expect(page.locator("#drawer-title")).to_have_text("Will Wang")
    page.goto(BASE + "/works/?lang=en#work=%")
    expect(page.locator("#work-drawer")).to_have_attribute("aria-hidden", "true")
    page.goto(BASE + "/works/?lang=en#work=not-a-real-work")
    expect(page.locator("#work-drawer")).to_have_attribute("aria-hidden", "true")
    assert not errors, errors
    desktop.close()
    mobile = browser.new_context(**p.devices["iPhone 13"], reduced_motion="no-preference")
    phone = mobile.new_page()
    phone_errors = []
    phone.on("pageerror", lambda error: phone_errors.append(str(error)))
    phone.goto(BASE + "/works/?lang=zh")
    expect(phone.locator("#works-grid .work-card")).to_have_count(9)
    assert phone.evaluate("document.documentElement.scrollWidth <= innerWidth")
    phone.locator("#featured-grid [data-work-id='a4-life']").scroll_into_view_if_needed()
    expect(phone.locator("#featured-grid [data-work-id='a4-life']")).to_have_class("work-card featured-card play-motion")
    phone.evaluate("window.scrollTo(0,0)")
    phone.screenshot(path=str(OUT / "mobile-zh.png"), full_page=True, animations="disabled")
    phone.locator("#featured-grid [data-work-id='word-history']").tap()
    expect(phone.locator("#drawer-title")).to_have_text("Word History")
    phone.screenshot(path=str(OUT / "mobile-drawer.png"), animations="disabled")
    phone.locator("#drawer-close").tap()
    expect(phone.locator("#work-drawer")).to_have_attribute("aria-hidden", "true")
    assert not phone_errors, phone_errors
    mobile.close()
    browser.close()
print("Works regression passed: desktop, mobile, nine-card surprise cycle, filters, bilingual deep links, focus and screenshots.")
