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
    expect(page.locator("#works-grid .work-card")).to_have_count(10)
    expect(page.locator("#works-grid .featured-card")).to_have_count(3)
    expect(page.locator("h1#gallery-title")).to_have_text("Works")
    expect(page.locator("#works-grid .work-card").first).to_have_attribute("data-work-id", "will-wang")
    assert page.locator("#works-grid .work-card").evaluate_all(
        "cards => cards.slice(0, 4).map(card => card.dataset.workId)"
    ) == ["will-wang", "room-mind", "a4-life", "word-history"]
    profile_art = page.locator("[data-work-id='will-wang'] img")
    expect(profile_art).to_be_visible()
    profile_art.evaluate("(image) => image.decode()")
    assert all(page.locator("#works-grid .work-question").all_text_contents())
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for card in page.locator("#works-grid .work-card").all():
        card.scroll_into_view_if_needed()
    page.evaluate("window.scrollTo(0,0)")
    page.screenshot(path=str(OUT / "desktop-en.png"), full_page=True)
    page.locator("#works-grid [data-work-id='room-mind']").click()
    expect(page.locator("#drawer-title")).to_have_text("Room Mind")
    assert urlparse(page.url).fragment == "work=room-mind"
    expect(page.locator("#drawer-close")).to_be_focused()
    page.keyboard.press("Tab")
    expect(page.locator("#drawer-close")).to_be_focused()
    page.screenshot(path=str(OUT / "desktop-room-mind.png"))
    page.keyboard.press("Escape")
    expect(page.locator("#work-drawer")).to_have_attribute("aria-hidden", "true")
    expect(page.locator("#works-grid [data-work-id='room-mind']")).to_be_focused()
    profile = page.locator("#works-grid [data-work-id='will-wang']")
    profile.click()
    expect(page.locator("#drawer-title")).to_have_text("Will Wang")
    expect(page.locator("#drawer-content > .drawer-eyebrow")).to_have_text("1994–2063 · Personal")
    expect(page.locator("#drawer-content img")).to_have_count(0)
    expect(page.locator(".drawer-one-liner")).to_have_text("Will Wang likes turning questions into things.")
    expect(page.get_by_role("link", name="YouTube ↗")).to_be_visible()
    assert urlparse(page.url).fragment == "about"
    page.keyboard.press("Escape")
    expect(profile).to_be_focused()
    page.get_by_role("button", name="Personal", exact=True).click()
    expect(page.locator("#works-grid .work-card")).to_have_count(1)
    expect(profile).to_be_visible()
    featured = page.get_by_role("button", name="Recently building", exact=True)
    featured.click()
    expect(featured).to_have_attribute("aria-pressed", "true")
    expect(featured).to_be_focused()
    expect(page.locator("#works-grid .work-card")).to_have_count(3)
    expect(page.locator("#works-grid .featured-card")).to_have_count(3)
    page.get_by_role("button", name="App", exact=True).click()
    expect(page.locator("#works-grid .work-card")).to_have_count(2)
    expect(page.locator("#works-grid [data-work-id='room-mind']")).to_have_class("work-card featured-card")
    page.get_by_role("button", name="All (10)", exact=True).click()
    expect(page.locator("#works-grid .work-card")).to_have_count(10)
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
    expect(page.locator(".drawer-one-liner")).to_have_text("如何心想事成？")
    expect(page.locator("html")).to_have_attribute("lang", "zh-CN")
    page.keyboard.press("Escape")
    page.goto(BASE + "/works/?lang=en")
    expect(page.locator("#gallery-title")).to_have_text("Works")
    page.goto(BASE + "/works/?lang=zh#about")
    expect(page.locator("#drawer-title")).to_have_text("王之象")
    expect(page.locator("#drawer-content > .drawer-eyebrow")).to_have_text("1994–2063 · 智人")
    expect(page.locator(".drawer-one-liner")).to_have_text("如何把时间的沙粒变成岁月的琉璃？")
    expect(page.locator(".drawer-description")).to_contain_text("他曾在南加州大学就读")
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
    expect(phone.locator("h1#gallery-title")).to_have_text("作品")
    expect(phone.locator("#works-grid .work-card")).to_have_count(10)
    expect(phone.locator("#works-grid .work-card").first).to_have_attribute("data-work-id", "will-wang")
    expect(phone.locator("[data-work-id='will-wang'] .work-question")).to_have_text("如何把时间的沙粒变成岁月的琉璃？")
    expect(phone.get_by_role("button", name="最近在造", exact=True)).to_be_visible()
    assert phone.evaluate("document.documentElement.scrollWidth <= innerWidth")
    phone.locator("#works-grid [data-work-id='a4-life']").scroll_into_view_if_needed()
    expect(phone.locator("#works-grid [data-work-id='a4-life']")).to_have_class("work-card featured-card play-motion")
    phone.evaluate("window.scrollTo(0,0)")
    phone.screenshot(path=str(OUT / "mobile-zh.png"), full_page=True, animations="disabled")
    phone.locator("#works-grid [data-work-id='word-history']").tap()
    expect(phone.locator("#drawer-title")).to_have_text("Word History")
    phone.screenshot(path=str(OUT / "mobile-drawer.png"), animations="disabled")
    phone.locator("#drawer-close").tap()
    expect(phone.locator("#work-drawer")).to_have_attribute("aria-hidden", "true")
    assert not phone_errors, phone_errors
    mobile.close()
    browser.close()
print("Works regression passed: desktop, mobile, unified gallery, nine-work surprise cycle, filters, bilingual deep links, focus and screenshots.")
