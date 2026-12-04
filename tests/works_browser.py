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
    expect(page.locator("#works-grid .featured-card")).to_have_count(0)
    expect(page.locator("#surprise-button, [data-sound-toggle]")).to_have_count(0)
    expect(page.get_by_role("button", name="Recently building", exact=True)).to_have_count(0)
    expect(page.locator("h1#gallery-title")).to_have_text("Works")
    expect(page.locator("#works-grid .work-card").first).to_have_attribute("data-work-id", "will-wang")
    assert page.locator("#works-grid .work-card").evaluate_all(
        "cards => cards.slice(0, 4).map(card => card.dataset.workId)"
    ) == ["will-wang", "room-mind", "a4-life", "word-history"]
    profile_art = page.locator("[data-work-id='will-wang'] img")
    expect(profile_art).to_be_visible()
    profile_art.evaluate("(image) => image.decode()")
    assert all(page.locator("#works-grid .work-question").all_text_contents())
    expect(page.locator("[data-work-id='room-mind'] .work-question")).to_have_text("Can minds meet before people do?")
    expect(page.locator("[data-work-id='good-things'] .work-question")).to_have_text("Should good things be left to chance?")
    expect(page.locator("[data-work-id='not-today'] .work-question")).to_have_text("Same battle, two players, different games?")
    expect(page.locator("[data-work-id='sense-commons'] .work-question")).to_have_text("How can finite minds make sense of an infinite world?")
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
    expect(page.locator("#card-title")).to_have_text("Room Mind")
    assert urlparse(page.url).fragment == "work=room-mind"
    expect(page.locator("#card-close")).to_have_text("←")
    expect(page.locator("#card-close")).to_have_attribute("aria-label", "Back to deck")
    assert page.locator("#card-close").evaluate("el=>el.offsetWidth >= 44 && el.offsetHeight >= 44")
    expect(page.locator("#card-close")).to_be_focused()
    live = page.get_by_role("link", name="Live ↗", exact=True)
    inspiration = page.get_by_role("link", name="Inspiration ↗", exact=True)
    expect(live).to_have_attribute("href", "https://roommind.net/")
    expect(inspiration).to_have_attribute("href", "https://xhslink.cn/o/7syWSGvq6fT")
    expect(page.locator(".detail-tags .detail-tag")).to_have_text(["AI Agents", "Social Experiment", "Virtual World"])
    page.keyboard.press("Tab")
    expect(live).to_be_focused()
    page.keyboard.press("Tab")
    expect(inspiration).to_be_focused()
    page.keyboard.press("Tab")
    expect(page.locator("#card-close")).to_be_focused()
    page.keyboard.press("Shift+Tab")
    expect(inspiration).to_be_focused()
    expect(page.locator("#card-stage")).to_have_attribute("data-state","open")
    expect(page.locator("#detail-card svg")).to_have_count(1)
    assert page.locator("#detail-card svg").evaluate("svg=>svg.outerHTML") == page.locator("#works-grid [data-work-id='room-mind'] svg").evaluate("svg=>svg.outerHTML")
    assert page.locator(".works-shell").evaluate("el=>el.inert && getComputedStyle(el).opacity==='0'")
    assert page.locator("#card-stage").evaluate("el=>getComputedStyle(el).backgroundColor") == "rgb(238, 235, 227)"
    assert page.locator("#detail-card").evaluate("el=>Math.abs(el.getBoundingClientRect().left + el.getBoundingClientRect().width/2 - innerWidth/2)<12")
    expect(page.locator(".card-flight")).to_have_count(0)
    page.screenshot(path=str(OUT / "desktop-room-mind.png"), animations="disabled")
    page.keyboard.press("Escape")
    expect(page.locator("#card-stage")).to_have_attribute("data-state","closed")
    page.wait_for_function("!location.hash")
    expect(page.locator("#card-stage")).to_have_attribute("aria-hidden", "true")
    expect(page.locator("#works-grid [data-work-id='room-mind']")).to_be_focused()
    profile = page.locator("#works-grid [data-work-id='will-wang']")
    profile.click()
    expect(page.locator("#card-title")).to_have_text("Will Wang")
    expect(page.locator("#detail-card .detail-eyebrow")).to_have_text("1994–2063 · Personal")
    expect(page.locator("#detail-card img")).to_have_count(1)
    expect(page.locator(".detail-one-liner")).to_have_text("Will Wang likes turning questions into things.")
    expect(page.locator(".detail-description")).to_contain_text("Soak up the winter sun")
    expect(page.locator(".profile-motto")).to_have_text("Open up, be present, do what matters.")
    expect(page.locator(".detail-tags .detail-tag")).to_have_text(["USC", "Amazon", "Gusto", "Badminton", "Stand-up"])
    expect(page.locator(".trajectory-place")).to_have_text(["USA", "Dali", "New Zealand", "Hangzhou"])
    expect(page.locator(".trajectory-year")).to_have_text(["2016–2023", "2024", "2025", "2026"])
    expect(page.get_by_role("link", name="YouTube ↗")).to_be_visible()
    assert urlparse(page.url).fragment == "about"
    page.keyboard.press("Escape")
    expect(page.locator("#card-stage")).to_have_attribute("data-state","closed")
    page.wait_for_function("!location.hash")
    expect(profile).to_be_focused()
    page.get_by_role("button", name="Personal", exact=True).click()
    expect(page.locator("#works-grid .work-card")).to_have_count(1)
    expect(profile).to_be_visible()
    page.get_by_role("button", name="App", exact=True).click()
    expect(page.locator("#works-grid .work-card")).to_have_count(2)
    expect(page.locator("#works-grid [data-work-id='room-mind']")).to_have_class("work-card")
    page.get_by_role("button", name="All (10)", exact=True).click()
    expect(page.locator("#works-grid .work-card")).to_have_count(10)
    # Language control is separate from categories; switching updates the existing cards.
    toggle = page.locator("#works-language")
    expect(toggle).to_have_text("中")
    assert toggle.evaluate("el => el.getBoundingClientRect().right < document.querySelector('#works-filters button').getBoundingClientRect().left")
    page.get_by_role("button", name="App", exact=True).click()
    page.locator("[data-work-id='room-mind']").evaluate("el => el.dataset.localeProbe = 'same-node'")
    toggle.click()
    expect(toggle).to_have_text("EN")
    expect(toggle).to_be_focused()
    expect(page.locator("html")).to_have_attribute("lang", "zh-CN")
    expect(page.locator('#works-filters [aria-pressed="true"]')).to_have_text("应用")
    expect(page.locator("#works-grid .work-card")).to_have_count(2)
    expect(page.locator("[data-work-id='room-mind']")).to_have_attribute("data-locale-probe", "same-node")
    expect(page.locator("[data-work-id='room-mind'] .work-question")).to_have_text("能不能让思想先于人相遇？")
    assert page.evaluate("localStorage.getItem('works-locale')") == "zh"
    assert urlparse(page.url).query == "lang=zh"
    page.locator("[data-work-id='room-mind']").click()
    expect(page.locator(".detail-one-liner")).to_have_text("能不能让思想先于人相遇？")
    expect(page.locator(".detail-tags .detail-tag")).to_have_text(["AI Agent", "社交实验", "虚拟世界"])
    expect(page.get_by_role("link", name="在线 ↗", exact=True)).to_have_attribute("href", "https://roommind.net/")
    expect(page.get_by_role("link", name="灵感 ↗", exact=True)).to_have_attribute("href", "https://xhslink.cn/o/7syWSGvq6fT")
    page.keyboard.press("Escape")
    expect(page.locator("#card-stage")).to_have_attribute("data-state", "closed")
    page.wait_for_function("!location.hash")
    toggle.click()
    expect(toggle).to_have_text("中")
    expect(page.locator('#works-filters [aria-pressed="true"]')).to_have_text("App")
    expect(page.locator("[data-work-id='room-mind'] .work-question")).to_have_text("Can minds meet before people do?")
    assert page.evaluate("localStorage.getItem('works-locale')") == "en"
    page.reload()
    expect(page.locator("html")).to_have_attribute("lang", "en")
    page.goto(BASE + "/works/")
    expect(page.locator("html")).to_have_attribute("lang", "en")
    # Good Things exposes the public starter repo, not the previous prototype repo.
    for lang, labels in [("en", ["Live ↗", "Open source ↗"]), ("zh", ["在线 ↗", "开源 ↗"])]:
        page.goto(BASE + f"/works/?lang={lang}#work=good-things")
        expect(page.locator("#card-title")).to_have_text("Good Things")
        links = page.locator("#detail-card .detail-links a")
        expect(links).to_have_text(labels)
        expect(links.nth(0)).to_have_attribute("href", "https://goodthings-prototype.vercel.app/")
        expect(links.nth(1)).to_have_attribute("href", "https://github.com/willwangcc/goodthings-starter")
    # The explanation is a sibling, never part of the flipping article.
    page.goto(BASE + "/works/?lang=zh#work=good-things")
    expect(page.locator(".stage-layout > .opportunity-radar")).to_have_count(1)
    expect(page.locator("#detail-card .opportunity-radar")).to_have_count(0)
    expect(page.locator(".opportunity-radar figcaption")).to_have_text("从人找机会，到机会找人。")
    expect(page.locator(".opportunity-radar")).not_to_have_class("opportunity-radar is-playing")
    assert page.locator(".opportunity-radar").evaluate("el=>el.getBoundingClientRect().top >= document.querySelector('#detail-card').getBoundingClientRect().bottom")
    page.locator(".opportunity-radar").scroll_into_view_if_needed()
    page.screenshot(path=str(OUT / "good-things-radar-zh.png"), animations="disabled")
    page.goto(BASE + "/works/?lang=en#work=good-things")
    expect(page.locator(".opportunity-radar figcaption")).to_have_text("Instead of chasing opportunities, let them find you.")
    page.keyboard.press("Escape")
    expect(page.locator(".opportunity-radar")).to_have_count(0)
    # Portable Base: bilingual copy and explicit film action, with stable deep link.
    for lang, title, phrase, tags, label in [
        ("zh", "宇宙基地", "让生活的基础保持稳定，让人生的可能性不断展开。", ["流动生活", "生活设计", "系统思维"], "理念短片 ↗"),
        ("en", "Portable Base", "Keep the foundations of life stable, while opening up more possibilities for living.", ["Mobile living", "Living design", "Systems thinking"], "Concept film ↗"),
    ]:
        page.goto(BASE + f"/works/?lang={lang}#work=physical-base")
        expect(page.locator("#card-title")).to_have_text(title)
        expect(page.locator(".detail-description")).to_contain_text(phrase)
        expect(page.locator(".detail-tags .detail-tag")).to_have_text(tags)
        expect(page.locator(".detail-links a")).to_have_count(1)
        expect(page.get_by_role("link", name=label, exact=True)).to_have_attribute("href", "https://www.youtube.com/watch?v=aj0cN6cMaZM")
    page.goto(BASE + "/works/?lang=zh#work=a4-life")
    expect(page.locator(".opportunity-radar")).to_have_count(0)
    expect(page.locator("#card-title")).to_have_text("A4 Life")
    expect(page.locator(".detail-one-liner")).to_have_text("如何心想事成？")
    expect(page.locator("html")).to_have_attribute("lang", "zh-CN")
    page.keyboard.press("Escape")
    expect(page.locator("#card-stage")).to_have_attribute("data-state","closed")
    page.wait_for_function("!location.hash")
    page.goto(BASE + "/works/?lang=en")
    expect(page.locator("#gallery-title")).to_have_text("Works")
    page.goto(BASE + "/works/?lang=zh#about")
    expect(page.locator("#card-title")).to_have_text("王之象")
    expect(page.locator("#detail-card .detail-eyebrow")).to_have_text("1994–2063 · 智人")
    expect(page.locator(".detail-one-liner")).to_have_text("如何把时间的沙粒变成岁月的琉璃？")
    expect(page.locator(".detail-description")).to_have_text("在冬日晒暖阳，在夏日吹晚风。 多一些时间散步，在自然中，在脑海里。")
    expect(page.locator(".profile-motto")).to_have_text("Open up, be present, do what matters.")
    expect(page.locator(".detail-tags .detail-tag")).to_have_text(["USC", "Amazon", "Gusto", "Badminton", "Stand-up"])
    expect(page.locator(".trajectory-place")).to_have_text(["美国", "大理", "新西兰", "杭州"])
    expect(page.locator(".trajectory-year")).to_have_text(["2016–2023", "2024", "2025", "2026"])
    page.screenshot(path=str(OUT / "desktop-profile-zh.png"), full_page=True, animations="disabled")
    # Tree of Life: localized origin story and paper are inline, not footer actions.
    for lang, labels, year, ending in [
        ("zh", ["探索成为一棵树", "万物演化的大一统理论"], "2018 — 至今 · 生命哲学 · 书", "尚未正式出版。"),
        ("en", ["to explore how to become a tree", "general theory of evolution"], "2018–present · Philosophy of life · Book", "Not yet formally published."),
    ]:
        page.goto(BASE + f"/works/?lang={lang}#work=tree-of-life")
        expect(page.locator("#detail-card .detail-eyebrow")).to_have_text(year)
        description = page.locator("#detail-card .detail-description")
        expect(description.locator("a")).to_have_text(labels)
        for index, href in enumerate(["https://willwang.one/2020/12/3-fall-and-rise", "https://arxiv.org/abs/2402.10393"]):
            link = description.locator("a").nth(index)
            expect(link).to_have_attribute("href", href)
            expect(link).to_have_attribute("rel", "noopener noreferrer")
            assert link.evaluate("el => getComputedStyle(el).color === getComputedStyle(el.parentElement).color && getComputedStyle(el).textDecorationLine === 'underline'")
        assert description.inner_text().endswith(ending)
        expect(page.locator("#detail-card .detail-links a")).to_have_count(1)
        expect(page.locator("#detail-card .detail-links a")).to_have_attribute("href", "mailto:willwangcc@gmail.com?subject=Tree%20of%20Life")
    page.goto(BASE + "/works/?lang=en#work=%")
    expect(page.locator("#card-stage")).to_have_attribute("aria-hidden", "true")
    page.goto(BASE + "/works/?lang=en#work=not-a-real-work")
    expect(page.locator("#card-stage")).to_have_attribute("aria-hidden", "true")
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
    expect(animated.locator("#card-title")).to_have_text("Room Mind")
    animated.keyboard.press("Escape")
    expect(animated.locator("#card-stage")).to_have_attribute("data-state","closed")
    # Real flight, flip and reversible geometry on a desktop viewport.
    room = animated.locator("#works-grid [data-work-id='room-mind']")
    room.hover()
    animated.wait_for_timeout(250)
    origin = room.bounding_box()
    room.click()
    expect(animated.locator(".card-flight")).to_have_count(1)
    assert animated.locator(".card-flight-rotor").evaluate("el=>el.getAnimations().length") == 1
    animated.screenshot(path=str(OUT / "desktop-flight.png"), animations="allow")
    expect(animated.locator("#card-stage")).to_have_attribute("data-state","open")
    expect(animated.locator(".card-flight")).to_have_count(0)
    animated.screenshot(path=str(OUT / "desktop-immersion.png"), animations="disabled")
    animated.locator("#card-close").click()
    expect(animated.locator("#card-stage")).to_have_attribute("data-state","closing")
    expect(animated.locator(".card-flight")).to_have_count(1)
    expect(animated.locator("#card-stage")).to_have_attribute("data-state","closed")
    animated.wait_for_function("!location.hash")
    expect(room).to_be_focused()
    assert abs(room.bounding_box()["x"] - origin["x"]) < 12
    assert abs(room.bounding_box()["y"] - origin["y"]) < 12
    # Browser back and forward restore the route without manufacturing sound.
    room.click()
    expect(animated.locator("#card-stage")).to_have_attribute("data-state","open")
    animated.go_back()
    expect(animated.locator("#card-stage")).to_have_attribute("data-state","closed")
    animated.go_forward()
    expect(animated.locator("#card-title")).to_have_text("Room Mind")
    expect(animated.locator("#card-stage")).to_have_attribute("data-state","open")
    animated.locator("#card-close").click()
    expect(animated.locator("#card-stage")).to_have_attribute("data-state","closed")
    animated.wait_for_function("!location.hash")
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
    expect(phone.locator("[data-work-id='room-mind'] .work-question")).to_have_text("能不能让思想先于人相遇？")
    expect(phone.locator("[data-work-id='good-things'] .work-question")).to_have_text("好东西不该靠运气？")
    expect(phone.locator("[data-work-id='not-today'] .work-question")).to_have_text("同一场战斗，两个人玩的是不同游戏？")
    expect(phone.locator("[data-work-id='sense-commons'] .work-question")).to_have_text("有限的头脑，如何理解无限的世界？")
    expect(phone.get_by_role("button", name="最近在造", exact=True)).to_have_count(0)
    expect(phone.locator("#surprise-button, [data-sound-toggle]")).to_have_count(0)
    assert phone.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert phone.locator("#works-grid").evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length") == 2
    expect(phone.locator("#works-grid [data-living-art] svg")).to_have_count(9)
    assert phone.locator("#works-grid .work-card").evaluate_all("cards => cards.every(c => c.getBoundingClientRect().width >= 44 && c.getBoundingClientRect().height >= 44)")
    phone.locator("#works-grid [data-work-id='a4-life']").scroll_into_view_if_needed()
    expect(phone.locator("#works-grid [data-work-id='a4-life']")).to_have_class("work-card play-motion")
    phone.evaluate("window.scrollTo(0,0)")
    phone.screenshot(path=str(OUT / "mobile-zh.png"), full_page=True, animations="disabled")
    # On a narrow touch viewport the category strip scrolls, but the language button does not.
    mobile_toggle = phone.locator("#works-language")
    expect(mobile_toggle).to_have_text("EN")
    assert mobile_toggle.evaluate("el => el.offsetWidth >= 44 && el.offsetHeight >= 44")
    phone.locator("#works-filters").evaluate("el => el.scrollLeft = el.scrollWidth")
    expect(mobile_toggle).to_be_in_viewport()
    mobile_toggle.tap()
    expect(mobile_toggle).to_have_text("中")
    expect(phone.locator("[data-work-id='room-mind'] .work-question")).to_have_text("Can minds meet before people do?")
    assert phone.evaluate("document.documentElement.scrollWidth <= innerWidth")
    mobile_toggle.tap()
    expect(mobile_toggle).to_have_text("EN")
    phone.locator("#works-filters").evaluate("el => el.scrollLeft = 0")
    phone.locator("#works-grid [data-work-id='word-history']").tap()
    expect(phone.locator("#card-title")).to_have_text("Word History")
    expect(phone.locator("#card-close")).to_have_text("←")
    expect(phone.locator("#card-close")).to_have_attribute("aria-label", "返回牌桌")
    expect(phone.locator("#card-stage")).to_have_attribute("data-state","open")
    assert phone.locator("#detail-card").evaluate("el=>el.getBoundingClientRect().width <= innerWidth")
    phone.screenshot(path=str(OUT / "mobile-immersion.png"), animations="disabled")
    phone.locator("#card-close").tap()
    expect(phone.locator("#card-stage")).to_have_attribute("aria-hidden", "true")
    phone.goto(BASE + "/works/?lang=zh#about")
    expect(phone.locator("#card-title")).to_have_text("王之象")
    expect(phone.locator(".profile-trajectory li")).to_have_count(4)
    assert phone.locator(".profile-trajectory li").evaluate_all("nodes => nodes.every(n => Math.abs(n.getBoundingClientRect().top - nodes[0].getBoundingClientRect().top) < 1)")
    assert phone.locator(".profile-trajectory").evaluate("el => el.scrollWidth <= el.clientWidth")
    assert phone.locator("#detail-card").evaluate("el=>el.getBoundingClientRect().width <= innerWidth")
    phone.locator(".profile-trajectory").scroll_into_view_if_needed()
    phone.screenshot(path=str(OUT / "mobile-profile-zh.png"), full_page=True, animations="disabled")
    assert not phone_errors, phone_errors
    mobile.close()
    # Real browser Web Audio instrumentation: original buffer samples, timing,
    # muted default, no hover/autoplay, and persistent opt-in across reload.
    audio = browser.new_context(viewport={"width":1280,"height":800}, reduced_motion="no-preference")
    audio.add_init_script("""window.foleyEvents=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(time,...args){
      const d=this.buffer.getChannelData(0);
      window.foleyEvents.push({delay:time-this.context.currentTime,peak:d.reduce((m,v)=>Math.max(m,Math.abs(v)),0),duration:this.buffer.duration});
      return start.call(this,time,...args);
    };""")
    ap = audio.new_page()
    ap.goto(BASE + "/works/?lang=en#work=room-mind")
    expect(ap.locator("#card-stage")).to_have_attribute("data-state","open")
    assert ap.evaluate("foleyEvents.length") == 0
    ap.locator("#card-close").click()
    expect(ap.locator("#card-stage")).to_have_attribute("data-state","closed")
    ap.locator("#works-grid [data-work-id='room-mind']").hover()
    assert ap.evaluate("foleyEvents.length") == 0
    ap.locator("#works-grid [data-work-id='room-mind']").click()
    expect(ap.locator("#card-stage")).to_have_attribute("data-state","open")
    assert ap.evaluate("foleyEvents.length") == 0
    ap.goto(BASE + "/works/?lang=en&sound=on")
    expect(ap.locator("#works-grid .work-card")).to_have_count(10)
    assert ap.evaluate("localStorage.getItem('works-sound-v1')") == "on"
    assert ap.evaluate("foleyEvents.length") == 0
    ap.locator("#works-grid [data-work-id='room-mind']").click()
    expect(ap.locator("#card-stage")).to_have_attribute("data-state","open")
    events = ap.evaluate("foleyEvents")
    assert len(events)==1 and 0<events[0]["peak"]<1, events
    assert abs(events[0]["duration"]-.285)<.01 and abs(events[0]["delay"]-.15)<.05, events
    ap.evaluate("foleyEvents.length=0")
    ap.locator("#card-close").click()
    expect(ap.locator("#card-stage")).to_have_attribute("data-state","closed")
    ap.wait_for_function("!location.hash")
    events = ap.evaluate("foleyEvents")
    assert len(events)==1 and abs(events[0]["duration"]-.205)<.01, events
    ap.goto(BASE + "/works/?lang=en")
    assert ap.evaluate("localStorage.getItem('works-sound-v1')") == "on"
    assert ap.evaluate("foleyEvents.length")==0
    ap.emulate_media(reduced_motion="reduce")
    ap.locator("#works-grid [data-work-id='room-mind']").click()
    expect(ap.locator("#card-stage")).to_have_attribute("data-state","open")
    assert ap.evaluate("foleyEvents.length")==0
    ap.emulate_media(reduced_motion="no-preference")
    ap.goto(BASE + "/works/?lang=en&sound=off")
    assert ap.evaluate("localStorage.getItem('works-sound-v1')") == "off"
    ap.locator("#works-grid [data-work-id='room-mind']").click()
    expect(ap.locator("#card-stage")).to_have_attribute("data-state","open")
    assert ap.evaluate("foleyEvents.length")==0
    audio.close()
    # Capture actual interaction video separately; Playwright webm has no audio track.
    for name, options in [
        ("desktop", {"viewport":{"width":1280,"height":800}}),
        ("mobile", p.devices["iPhone 13"])
    ]:
        rec = browser.new_context(**options, record_video_dir=str(OUT), record_video_size={"width":1280,"height":800} if name=="desktop" else {"width":390,"height":844})
        rp = rec.new_page()
        rp.goto(BASE + "/works/?lang=zh")
        expect(rp.locator("#works-grid .work-card")).to_have_count(10)
        rp.wait_for_timeout(350)
        rp.locator("#works-grid [data-work-id='room-mind']").click()
        expect(rp.locator("#card-stage")).to_have_attribute("data-state","open")
        rp.wait_for_timeout(700)
        rp.locator("#card-close").click()
        expect(rp.locator("#card-stage")).to_have_attribute("data-state","closed")
        rp.wait_for_timeout(400)
        vid = rp.video
        rec.close()
        vid.save_as(str(OUT / f"{name}-immersion.webm"))
        raw = Path(vid.path())
        if raw.name != f"{name}-immersion.webm": raw.unlink(missing_ok=True)
    browser.close()
print("V3.1 Quiet Deck regression passed: V2 deck, reversible flight, deep links, keyboard, touch, reduced motion, fallback, single-swish Web Audio foley, removed controls and persistent mute; screenshots and videos captured.")
