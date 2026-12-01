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
    expect(page.locator("#works-grid [data-living-art] svg")).to_have_count(9)
    expect(page.locator("#works-grid [data-work-id='will-wang'] img")).to_have_count(1)
    assert page.locator("#works-grid").evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length") == 5
    assert page.locator("#works-grid .work-card").evaluate_all("cards => cards.every(c => c.getBoundingClientRect().bottom <= innerHeight)")
    assert page.locator("#works-grid [data-living-art] svg").evaluate_all("svgs => svgs.every(s => s.getAttribute('aria-hidden') === 'true')")
    assert page.locator("#works-grid .work-card").evaluate_all("cards => cards.every(c => c.getAttribute('aria-label') && c.getAttribute('aria-haspopup') === 'dialog')")
    page.locator("[data-work-id='room-mind']").hover()
    assert page.locator("[data-work-id='room-mind']").evaluate("el => el.getAnimations({subtree:true}).length") == 0
    page.mouse.move(0, 0)
    for card in page.locator("#works-grid .work-card").all():
        card.scroll_into_view_if_needed()
    page.evaluate("window.scrollTo(0,0)")
    page.screenshot(path=str(OUT / "desktop-en.png"), full_page=True, animations="disabled")
    # Stable visual repeatability plus geometry assertions (no approved golden image yet).
    assert page.screenshot(animations="disabled") == page.screenshot(animations="disabled")
    page.set_viewport_size({"width":1280,"height":720})
    assert page.locator("#works-grid").evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length") == 5
    assert page.locator("#works-grid .work-card").evaluate_all("cards => cards.every(c => c.getBoundingClientRect().bottom <= innerHeight)")
    page.screenshot(path=str(OUT / "desktop-1280.png"), animations="disabled")
    page.set_viewport_size({"width":1440,"height":1000})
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
    motion = browser.new_context(viewport={"width":1440,"height":900}, reduced_motion="no-preference")
    animated = motion.new_page()
    animated.goto(BASE + "/works/?lang=en")
    expect(animated.locator("#works-grid [data-living-art]")).to_have_count(9)
    targets = {
        "room-mind": ".island-left", "a4-life": ".map-ink", "word-history": ".word-plant path",
        "good-things": ".opportunity-card", "sense-commons": ".concept-nw",
        "funeral-2063": ".ticket-stub", "tree-of-life": ".tree-branches path",
        "physical-base": ".base-home", "not-today": ".battle-fps"
    }
    for work, selector in targets.items():
        card = animated.locator(f"[data-work-id='{work}']")
        card.hover()
        animated.wait_for_function("([work,sel]) => document.querySelector('[data-work-id='+work+']').querySelector(sel).getAnimations().some(a => a.playState === 'running')", arg=[work,selector])
        if work == "physical-base":
            card.locator(selector).evaluate("el => el.getAnimations().forEach(a => {a.pause(); a.currentTime = a.effect.getTiming().duration})")
            animated.screenshot(path=str(OUT / "hover-cosmic-base.png"), animations="allow")
        animated.mouse.move(0,0)
    # Explicit keyboard activation and semantic motion (without mouse).
    animated.reload()
    expect(animated.locator("#works-grid [data-living-art]")).to_have_count(9)
    animated.keyboard.press("Tab")
    animated.locator("[data-work-id='room-mind']").focus()
    assert animated.locator("[data-work-id='room-mind']").evaluate("el => el.matches(':focus-visible')")
    animated.keyboard.press("Enter")
    expect(animated.locator("#drawer-title")).to_have_text("Room Mind")
    animated.keyboard.press("Escape")
    motion.close()
    # Force the artwork registry to be unavailable: original covers must still render.
    fallback = browser.new_context(viewport={"width":1280,"height":720})
    fallback.route("**/works/living-art.js*", lambda route: route.abort())
    fb = fallback.new_page()
    fb.goto(BASE + "/works/?lang=en")
    expect(fb.locator("#works-grid .work-card")).to_have_count(10)
    expect(fb.locator("#works-grid [data-living-art]")).to_have_count(0)
    expect(fb.locator("[data-work-id='room-mind'] img")).to_have_attribute("src","/assets/works/room-mind.svg")
    expect(fb.locator("[data-work-id='funeral-2063'] img")).to_have_attribute("src","/assets/works/funeral-2063.webp")
    fallback.close()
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
    assert phone.locator("#works-grid").evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length") == 2
    expect(phone.locator("#works-grid [data-living-art] svg")).to_have_count(9)
    assert phone.locator("#works-grid .work-card").evaluate_all("cards => cards.every(c => c.getBoundingClientRect().width >= 44 && c.getBoundingClientRect().height >= 44)")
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
print("Living Deck regression passed: 5/2 columns, nine SVGs and animations, reduced motion, image fallback, keyboard, visual stability, bilingual deep links and surprise cycle.")
