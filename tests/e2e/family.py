"""Exercise the bundled family login, portrait picker and child switching on an empty installation."""
import json
import os
import re
import socket
import sqlite3
import subprocess
import tempfile
import time
import urllib.request
from contextlib import closing
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
import _platform as plat

ROOT = Path(__file__).resolve().parents[2]


def exercise(base, database):
    with sync_playwright() as pw:
        browser = plat.launch_browser(pw)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        context.add_init_script("""try {
            window.__melinaTestVoices = [{name:'French test voice', lang:'fr-CA', localService:true}, {name:'English test voice', lang:'en-CA', localService:true}, {name:'French Natural online voice', lang:'fr-CA', localService:false}];
            speechSynthesis.getVoices = () => window.__melinaTestVoices;
            window.SpeechSynthesisUtterance = class extends EventTarget { constructor(text){ super(); this.text = text; } };
            window.__melinaTestUtterances = [];
            window.__melinaTestVoiceCalls = [];
            window.__melinaTestClips = [];
            let soundPromptFinished = false;
            const playMedia = HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play = function () {
                if (this.src.includes('/audio/preschool/')) {
                    window.__melinaTestClips.push({src: this.src, afterPrompt: soundPromptFinished});
                }
                return playMedia.call(this);
            };
            speechSynthesis.speak = message => {
                window.__melinaTestUtterances.push(message.text);
                window.__melinaTestVoiceCalls.push({text: message.text, local: message.voice.localService, rate: message.rate, pitch: message.pitch});
                message.onstart?.();
                const finish = () => {
                    message.onend?.();
                    message.dispatchEvent(new Event('end'));
                };
                if (message.text.includes('Écoute le bruit.')) {
                    soundPromptFinished = false;
                    setTimeout(() => { soundPromptFinished = true; finish(); }, 200);
                } else finish();
            };
            window.__melinaAudioLog = [];
        } catch (_) {}""")
        page = context.new_page()
        page.set_default_timeout(8000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        button = lambda name: page.get_by_role("button", name=name, exact=True)
        label = page.get_by_label

        def sign_in_family():
            label("Nom d’utilisateur").fill("famille")
            label("NIP à 6 chiffres").fill("681402")
            button("Entrer").click()

        page.goto(base)
        expect(page).to_have_title("Le Jardin du Savoir")
        expect(page.get_by_role("heading", name="Le Jardin du Savoir")).to_be_visible()
        expect(page.get_by_text("Le jardin sera disponible après sa configuration.")).to_be_visible()
        expect(page.get_by_test_id("admin-setup")).to_have_count(0)
        page.goto(base + "/admin")
        label("Nom d’utilisateur").fill("owner")
        label("Mot de passe", exact=True).fill("temporary-owner-password")
        label("Confirmer le mot de passe").fill("temporary-owner-password")
        button("Créer le compte admin").click()
        expect(page.get_by_test_id("admin-dashboard")).to_be_visible()
        page.goto(base)
        expect(button("Entrer")).to_be_visible()
        expect(page.locator(".title-logo")).to_contain_text("Le Jardin du Savoir")
        expect(page.get_by_text("Créer un compte familial", exact=True)).to_have_count(0)
        expect(page.get_by_test_id("admin-dashboard")).to_have_count(0)
        page.goto(base + "/admin")
        button("Déconnexion admin").click()
        label("Mot de passe", exact=True).fill("temporary-owner-password")
        label("Nom d’utilisateur").fill("owner")
        button("Entrer").click()
        page.get_by_text("Créer un accès familial", exact=True).click()
        label("Nom d’utilisateur de la famille").fill("famille")
        label("Nouveau NIP du parent").fill("681402")
        label("Confirmer le NIP du parent").fill("681402")
        button("Créer l’accès familial").click()
        expect(page.get_by_text("Accès créé pour « famille ».", exact=False)).to_be_visible()
        button("Déconnexion admin").click()
        page.goto(base)
        sign_in_family()
        expect(button("Ajouter un enfant")).to_be_visible()
        feedback = "J’aimerais des activités sur les animaux du Québec."
        page.set_viewport_size({"width": 390, "height": 740})
        button("Commentaires et suggestions").click()
        label("Votre message").fill(feedback)
        label("NIP du parent").fill("000000")
        button("Envoyer le message").click()
        expect(page.get_by_role("alert")).to_be_visible()
        expect(label("Votre message")).to_have_value(feedback)
        label("NIP du parent").fill("681402")
        button("Envoyer le message").click()
        expect(page.get_by_role("status")).to_have_text("Merci pour votre message. Nous allons examiner vos commentaires et vos suggestions.")
        button("Retour aux profils").click()
        expect(page.get_by_text(feedback, exact=True)).to_have_count(0)
        page.set_viewport_size({"width": 1280, "height": 800})
        other_tab = context.new_page()
        other_tab.goto(base)
        expect(other_tab.get_by_test_id("login-form")).to_be_visible()
        expect(other_tab.get_by_role("button", name="Ajouter un enfant")).to_have_count(0)
        other_tab.close()
        page.goto(base + "/admin")
        expect(page.get_by_test_id("login-form")).to_be_visible()
        expect(page.get_by_test_id("admin-dashboard")).to_have_count(0)
        page.goto(base)
        sign_in_family()
        for name, age in [("Léo", "3"), ("Lila", "7"), ("Ethan", "9")]:
            button("Ajouter un enfant").click()
            label("Prénom").fill(name)
            label("Âge", exact=True).select_option(age)
            label("Année scolaire", exact=True).select_option({"Léo": "0", "Lila": "2", "Ethan": "6"}[name])
            label("Je confirme cet âge").check()
            if name == "Léo":
                image = page.locator("h1").screenshot()
                label("Photo facultative").set_input_files({"name": "portrait.png", "mimeType": "image/png", "buffer": image})
                expect(page.get_by_alt_text("Photo choisie")).to_be_visible()
            label("NIP du parent").fill("681402")
            button("Enregistrer").click()
            expect(button(name)).to_be_visible()
        expect(button("Ajouter un enfant")).to_have_count(0)
        expect(button("Léo").locator("img")).to_have_count(1)
        for name in ["Léo", "Lila"]:
            button(name).click()
            expect(page.get_by_role("heading", name="Le jardin de " + name)).to_be_visible()
            if name == "Léo":
                page.set_viewport_size({"width": 390, "height": 740})
                # 14 preschool games + 10 reasoning, puzzle, seek-and-find, change and motor games whose first level suits a 3-year-old
                expect(page.locator(".card-game")).to_have_count(24)
                expect(page.locator('[data-game="game.preschool-feelings"] .card-art-lila')).to_have_attribute("data-feeling", "joie")
                for game in ("shapes", "baskets", "animals"):
                    page.locator(f'[data-game="game.preschool-{game}"]').click()
                    choices = page.locator(".little-choices button")
                    expect(choices).to_have_count(2)
                    assert choices.first.evaluate("button => button.getBoundingClientRect().width >= 80 && button.getBoundingClientRect().height >= 80")
                    page.evaluate("window.__melinaTestUtterances = []")
                    instruction = page.locator(".little-task h2").inner_text()
                    if button("Activer le son").is_visible():
                        button("Activer le son").click()
                    button("Écouter la consigne").click()
                    page.wait_for_function("prompt => window.__melinaTestUtterances.includes(prompt)", arg=instruction)
                    if game == "animals":
                        sample = re.fullmatch(r"Touche (?:le |la |l’)(.+)\.", instruction).group(1)
                        expect(page.locator(".little-sample")).to_have_count(0)
                        expect(page.locator(".little-task .little-animal")).to_have_count(2)
                        expect(button(sample)).to_have_count(1)
                        assert choices.evaluate_all("""async buttons => {
                            const art = buttons.map(button => getComputedStyle(button.querySelector('.little-animal-tile')));
                            const sizes = await Promise.all(art.map(async tile => {
                                const atlas = new Image();
                                atlas.src = tile.backgroundImage.slice(5, -2);
                                await atlas.decode();
                                return atlas.naturalWidth;
                            }));
                            return sizes.every(width => width >= 1024)
                                && new Set(art.map(tile => tile.backgroundImage + tile.backgroundPosition)).size === buttons.length;
                        }""")
                    elif game == "shapes":
                        named = None if "même forme" in instruction else re.fullmatch(r"Touche (?:le |la |l’)(.+)\.", instruction)
                        if named:  # asked by its name: no model on the screen
                            sample = named.group(1)
                            expect(page.locator(".little-sample")).to_have_count(0)
                        else:
                            sample = page.locator(".little-sample").get_attribute("aria-label").split(" · ")[1]
                    else:
                        sample = re.fullmatch(r"Touche le panier avec (.+)\.", instruction).group(1)
                        expect(page.locator(".little-sample")).to_have_count(0)
                    wrong = next(choice for choice in choices.all() if choice.get_attribute("aria-label") != sample)
                    page.evaluate("window.__melinaAudioLog = []")
                    wrong.click()
                    expect(wrong).to_be_disabled()
                    expect(page.locator(".little-fireworks")).to_have_count(0)
                    if game == "baskets":
                        expect(page.locator(".little-sample i")).to_have_count({"une pomme": 1, "deux pommes": 2}[sample])
                    if game == "animals":
                        expect(page.locator(".little-sample")).to_have_count(0)
                        expect(page.get_by_role("status").filter(has_text="Écoute le nom de l’animal")).to_be_visible()
                        assert page.evaluate("window.__melinaTestUtterances.every(text => !text.includes('Léo'))")
                    if game == "shapes":
                        shape_feedback = f"C’est un {sample} !"
                        assert not page.evaluate("text => window.__melinaTestUtterances.some(utterance => utterance.startsWith(text))", shape_feedback)
                    button(sample).click()
                    praise = "Bravo, Léo !"
                    expect(page.get_by_role("status").filter(has_text=praise)).to_be_visible()
                    expect(page.locator(".little-cheering-lila")).to_be_in_viewport()
                    expect(page.locator(".little-fireworks .little-burst")).to_have_count(7)
                    assert page.locator(".little-celebration").evaluate("""sky => {
                        const bounds = sky.getBoundingClientRect();
                        return bounds.x === 0 && bounds.y === 0 && bounds.width === innerWidth
                            && bounds.height === innerHeight && getComputedStyle(sky).pointerEvents === 'none';
                    }""")
                    assert page.locator(".little-spark").first.evaluate(
                        "spark => getComputedStyle(spark).animationName === 'little-firework'"
                    )
                    assert page.evaluate("window.__melinaAudioLog.filter(x => x.what === 'preschool-fireworks').length") == 1
                    if game == "shapes":
                        page.wait_for_function("text => window.__melinaTestUtterances.some(utterance => utterance.includes(text + ' Comme '))", arg=shape_feedback)
                        expect(page.locator(".little-result .little-hint")).to_contain_text(shape_feedback + " Comme ")
                        expect(page.locator(".little-game")).to_have_attribute("data-phase", "result")
                    if game == "animals":
                        page.wait_for_function("() => window.__melinaTestVoiceCalls.some(call => call.text === 'Bravo Léo !' && call.local)")
                    expect(button("Continuer")).to_have_count(0)
                    expect(choices).to_have_count(2)
                    expect(page.locator(".little-fireworks")).to_have_count(0)
                    if game == "animals":
                        for index in range(2):
                            instruction = page.locator(".little-task h2").inner_text()
                            animal = re.fullmatch(r"Touche (?:le |la |l’)(.+)\.", instruction).group(1)
                            page.evaluate("window.__melinaTestVoiceCalls = []")
                            button(animal).click()
                            expect(page.get_by_role("status").filter(has_text=praise)).to_be_visible()
                            if index == 0:
                                expect(page.locator(".little-celebration")).to_have_attribute("data-effect", "stars")
                                expect(page.locator(".little-shooting-star")).to_have_count(12)
                                assert page.evaluate("window.__melinaAudioLog.filter(x => x.what === 'preschool-stars').length") == 1
                            spoken = "Bien joué Léo !" if index == 0 else "Bravo Léo !"
                            page.wait_for_function("text => window.__melinaTestVoiceCalls.some(call => call.text === text && call.local)", arg=spoken)
                            expect(page.locator(".little-game")).to_have_attribute("data-phase", "result")
                        expect(button("Rejouer")).to_be_visible()
                        # the end: Léo's own photo (chosen by the parents above) with a clay trophy held up
                        trophy = page.get_by_test_id("trophy-photo")
                        expect(trophy).to_be_visible()
                        assert trophy.locator(".trophy-photo-face").evaluate("async image => { await image.decode(); return image.src.startsWith('data:image/jpeg') && image.naturalWidth > 0; }")
                        assert trophy.locator(".trophy-photo-cup").evaluate("async image => { await image.decode(); return image.naturalWidth >= 256; }")
                        if os.environ.get("MELINA_E2E_SHOTS"):  # optional screenshot for review
                            page.wait_for_timeout(1500)
                            page.screenshot(path=os.path.join(os.environ["MELINA_E2E_SHOTS"], "trophy-photo.png"))
                    button("Retour à l’accueil").click()
                for game in ("colors", "hide", "stories", "feelings"):
                    started = lambda response: response.url == base + "/api/game-rounds" and response.request.method == "POST"
                    with page.expect_response(started) as opened:
                        page.locator(f'[data-game="game.preschool-{game}"]').click()
                    round_data = opened.value.json()
                    target = round_data["exercise"]["game"]["sample"]
                    stage = page.locator(".garden-play-stage")
                    expect(stage).to_be_visible()
                    assert stage.evaluate("el => el.parentElement.clientWidth >= el.offsetWidth")
                    if game == "stories":
                        opening = stage.locator('.garden-story-frame[data-atlas="opening"]')
                        expect(opening).to_have_count(1)
                        assert opening.evaluate("""async el => {
                            const atlas = new Image();
                            atlas.src = getComputedStyle(el).backgroundImage.slice(5, -2);
                            await atlas.decode();
                            return atlas.src.endsWith("/lila-story-opening-atlas.webp") && atlas.naturalWidth >= 1000;
                        }""")
                    choice = page.locator(f'button[data-choice="{target}"]')
                    if game == "colors":
                        color_instruction = f"Choisis le {target}. Touche la fleur."
                        expect(page.locator(".little-task h2")).to_have_text(color_instruction)
                        button("Écouter la consigne").click()
                        page.wait_for_function("text => window.__melinaTestUtterances.includes(text)", arg=color_instruction)
                        paint = button("Toucher la fleur")
                        expect(paint).to_be_disabled()
                        button("Peinture libre").click()
                        page.locator('button[data-choice="violet"]').click()
                        paint.click()
                        expect(paint.locator(".garden-paint-object")).to_have_css("--paint", "#9352b8")
                        expect(stage).to_have_attribute("data-reveal", "false")
                        button("Reprendre le défi").click()
                        choice.click()
                        expect(choice).to_have_attribute("aria-pressed", "true")
                        paint.click()
                    else:
                        if game == "hide":
                            expect(page.locator(".garden-hide-lila")).to_have_count(0)
                        choice.click()
                    expect(page.locator(".garden-play-stage")).to_have_attribute("data-reveal", "true")
                    expect(page.locator(".little-fireworks")).to_be_visible()
                    if game == "colors":
                        expect(page.get_by_role("status").filter(has_text="Bravo, Léo !")).to_be_visible()
                        page.wait_for_function("""() => window.__melinaTestVoiceCalls.some(
                            call => call.text === 'Bravo Léo !' && call.local && call.rate > 1 && call.pitch > 1.05
                        )""")
                    if game == "hide":
                        expect(page.locator(".garden-hide-lila")).to_have_attribute("data-place", target)
                    expect(page.locator(".little-status-bar")).to_contain_text("Manche 2 sur 3")
                    expect(page.locator(".garden-play-stage")).to_have_attribute("data-reveal", "false")

                    # Drive the normal play/replay flow through both promotions, including the final level display.
                    def solve_visible_round():
                        with closing(sqlite3.connect(database)) as db:
                            snapshot = db.execute("""
                                SELECT snapshot_json FROM assignments WHERE exercise_id = ? AND status = 'presented'
                                ORDER BY rowid DESC LIMIT 1
                            """, (f"game.preschool-{game}",)).fetchone()
                        answer = json.loads(snapshot[0])["expected"]["value"]
                        target_choice = page.locator(f'button[data-choice="{answer}"]')
                        expect(target_choice).to_be_in_viewport()
                        target_choice.click()
                        if game == "colors":
                            page.get_by_role("button", name=re.compile("^Toucher ")).click()

                    # Play on until each promotion: 5 first-try rounds in a row with 2 pictures, 4 with 3 (against
                    # guessing), so a climb can come in the middle of a session or at its end.
                    answered = lambda response: response.url.endswith("/answer") and response.request.method == "POST"
                    level, round_number, first_pass = 1, 2, True
                    for _ in range(16):
                        if level == 3 and round_number == 1:
                            break
                        expect(page.locator(".little-task")).to_have_attribute("data-level", str(level))
                        expect(page.locator(".little-status-bar")).to_contain_text(f"Manche {round_number} sur 3")
                        test_online = game == "colors" and first_pass
                        first_pass = False
                        if test_online:
                            page.evaluate("""() => {
                                window.__melinaSavedVoices = window.__melinaTestVoices;
                                window.__melinaTestVoices = window.__melinaTestVoices.filter(v => !v.localService);
                                window.__melinaTestVoiceCalls = [];
                                speechSynthesis.dispatchEvent(new Event('voiceschanged'));
                            }""")
                        if game == "colors" and round_number == 3:
                            page.evaluate("window.__melinaAudioLog = []")
                        with page.expect_response(answered) as replied:
                            solve_visible_round()
                        reached = replied.value.json()["round"]["practiceLevel"]
                        if test_online:
                            page.wait_for_function("() => window.__melinaTestVoiceCalls.some(call => call.text === 'Bravo !' && !call.local)")
                            assert page.evaluate("window.__melinaTestVoiceCalls.every(call => !call.text.includes('Léo'))")
                            page.evaluate("""() => {
                                window.__melinaTestVoices = window.__melinaSavedVoices;
                                speechSynthesis.dispatchEvent(new Event('voiceschanged'));
                            }""")
                        if reached > level:
                            expect(page.get_by_role("status").filter(has_text=f"Niveau {reached} !")).to_be_visible()
                            expect(page.locator(".little-fireworks .little-burst")).to_have_count(10)
                            if game == "colors" and round_number == 3:
                                page.wait_for_function("() => window.__melinaTestVoiceCalls.some(call => call.text === 'Super Léo !' && call.local)")
                                page.wait_for_function("() => window.__melinaAudioLog.filter(entry => entry.ev === 'sfx' && entry.what === 'win').length === 1")
                            level = reached
                        if round_number == 3:
                            with page.expect_response(started):
                                if game == "feelings":
                                    # Léo has a photo: his own end with the trophy, in place of Lila's joyful face
                                    expect(page.get_by_test_id("trophy-photo")).to_be_visible()
                                    expect(page.locator(".garden-feelings-finale")).to_have_count(0)
                                button("Rejouer").click()
                            round_number = 1
                        else:
                            round_number += 1
                    assert level == 3, f"{game}: still at level {level} after 16 first-try rounds"
                    expect(page.locator(".little-task")).to_have_attribute("data-level", "3")
                    expect(page.locator(".little-status-bar")).to_contain_text("Niveau 3")
                    expect(page.locator(".little-task button[data-choice]")).to_have_count(3)
                    if game == "feelings":
                        portraits = page.locator(".garden-feelings-choices .garden-lila-portrait")
                        expect(portraits).to_have_count(3)
                        assert portraits.evaluate_all("""async portraits => {
                            const art = portraits.map(portrait => getComputedStyle(portrait));
                            const atlas = new Image();
                            atlas.src = art[0].backgroundImage.slice(5, -2);
                            await atlas.decode();
                            return atlas.naturalWidth >= 1200
                                && new Set(art.map(style => style.backgroundPosition)).size === 3
                                && portraits.every(portrait => portrait.getBoundingClientRect().width >= 76);
                        }""")
                    if game in ("hide", "stories"):
                        artwork = page.locator(".garden-hide-prop" if game == "hide" else ".garden-story-stage .garden-story-frame").first
                        assert artwork.evaluate("""async el => {
                            const art = new Image();
                            art.src = getComputedStyle(el).backgroundImage.slice(5, -2);
                            await art.decode();
                            return art.naturalWidth >= 1200;
                        }""")
                        if game == "hide":
                            assert stage.evaluate("""async el => {
                                const art = new Image();
                                art.src = getComputedStyle(el).backgroundImage.slice(5, -2);
                                await art.decode();
                                return art.src.endsWith("/art/lila-hide-garden.webp") && art.naturalWidth > 1200;
                            }""")
                        if game == "stories":
                            expect(stage.locator('[data-atlas="action"]')).to_have_count(1)
                            expect(page.locator('.garden-action-card [data-atlas="choice"]')).to_have_count(3)
                            assert page.locator(".garden-action-card").evaluate_all(
                                "cards => cards.every(card => card.getBoundingClientRect().width >= 75)"
                            )
                            page.set_viewport_size({"width": 1280, "height": 900})
                            assert stage.evaluate("""stage => {
                                const scene = stage.getBoundingClientRect();
                                const actions = stage.nextElementSibling.getBoundingClientRect();
                                return scene.width > 500 && scene.right < actions.left && actions.bottom <= innerHeight;
                            }""")
                            page.set_viewport_size({"width": 390, "height": 740})
                        with closing(sqlite3.connect(database)) as db:
                            snapshot = db.execute("""
                                SELECT snapshot_json FROM assignments WHERE exercise_id = ? AND status = 'presented'
                                ORDER BY rowid DESC LIMIT 1
                            """, (f"game.preschool-{game}",)).fetchone()
                        answer = json.loads(snapshot[0])["expected"]["value"]
                        wrong = page.locator(f'.little-task button[data-choice]:not([data-choice="{answer}"])').first
                        wrong.click()
                        expect(wrong).to_be_disabled()
                        cue = page.locator(".garden-position-example" if game == "hide" else ".garden-story-example")
                        expect(cue).to_be_visible()
                        button("Réécouter l’aide").click()
                        expect(page.locator(".little-status-bar")).to_contain_text("Manche 1 sur 3")
                    solve_visible_round()
                    expect(page.locator(".garden-play-stage")).to_have_attribute("data-reveal", "true")
                    if game == "hide":
                        expect(page.get_by_role("img", name="Lila " + page.locator(".garden-reveal-caption").inner_text().removeprefix("Lila est ").removesuffix(" !"))).to_be_visible()
                    if game == "stories":
                        expect(page.locator(".garden-story-frame[data-effect=true]")).to_be_visible()
                        expect(page.locator(".little-status-bar")).to_contain_text("Manche 2 sur 3")
                        expect(page.locator(".little-task")).to_be_visible()
                        solve_visible_round()
                        expect(page.locator(".little-status-bar")).to_contain_text("Manche 3 sur 3")
                        expect(page.locator(".little-task")).to_be_visible()
                        page.evaluate("window.__melinaAudioLog = []")
                        with closing(sqlite3.connect(database)) as db:
                            stored = db.execute("""
                                SELECT snapshot_json FROM assignments WHERE exercise_id = ? AND status = 'presented'
                                ORDER BY rowid DESC LIMIT 1
                            """, ("game.preschool-stories",)).fetchone()
                        final_answer = json.loads(stored[0])["expected"]["value"]
                        misses = page.locator(f'.little-task button[data-choice]:not([data-choice="{final_answer}"])')
                        expect(misses).to_have_count(2)
                        misses.nth(0).click()
                        expect(misses.nth(0)).to_be_disabled()
                        misses.nth(1).click()
                        expect(page.get_by_role("status").filter(has_text="On regarde ensemble.")).to_be_visible()
                        expect(page.locator(".little-celebration")).to_have_count(0)
                        button("Continuer").click()
                        expect(button("Rejouer")).to_be_visible()
                        assert page.evaluate("window.__melinaAudioLog.every(entry => entry.ev !== 'sfx')")
                    button("Retour à l’accueil").click()
                for game in ("sounds", "dance", "teamwork", "market", "sizes"):
                    if game == "sounds":
                        page.evaluate("window.__melinaTestClips = []; window.__melinaTestVoiceCalls = []")
                    starts_round = lambda response: response.url == base + "/api/game-rounds" and response.request.method == "POST"
                    with page.expect_response(starts_round) as opened:
                        page.locator(f'[data-game="game.preschool-{game}"]').click()
                    round_data = opened.value.json()
                    data = round_data["exercise"]["game"]
                    sample = data["sample"]
                    board = page.locator(f'.preschool-play[data-play="{game}"]')
                    expect(board).to_be_visible()
                    assert board.evaluate("el => el.scrollWidth <= el.clientWidth + 1")
                    answer = board.locator(f'[data-choice="{sample}"]')
                    if game == "sounds":
                        if button("Activer le son").is_visible():
                            button("Activer le son").click()
                        expect(answer).to_be_disabled()
                        expected_file = f"{sample}-{data['variation']}.wav"
                        page.wait_for_function("""file => window.__melinaTestClips.some(
                            clip => decodeURIComponent(clip.src).endsWith(file) && clip.afterPrompt
                        )""", arg=expected_file)
                        expect(answer).to_be_enabled(timeout=7500)
                        sound_label = answer.inner_text().capitalize()
                        assert page.evaluate("""async () => {
                            const decoder = new OfflineAudioContext(1, 1, 22050);
                            const clips = ["pluie", "cloche", "bois", "papier", "clés", "robinet", "chien", "pas", "grenouille"]
                                .flatMap(sound => [0, 1].map(variant => sound + "-" + variant));
                            const recordings = await Promise.all(clips.map(async clip => {
                                const file = await fetch("/audio/preschool/" + encodeURIComponent(clip) + ".wav");
                                return decoder.decodeAudioData(await file.arrayBuffer());
                            }));
                            return recordings.length === 18 && recordings.every(clip => clip.duration > 1.5
                                && clip.getChannelData(0).some(sample => Math.abs(sample) > .1));
                        }""")
                    elif game == "dance":
                        if button("Activer le son").is_visible():
                            button("Activer le son").click()
                        expect(answer).to_be_disabled()
                        with page.expect_response(lambda response: "/audio/preschool/" in response.url) as recording:
                            button("Écouter le signal").click()
                        assert recording.value.ok
                        expect(answer).to_be_enabled(timeout=7500)
                        button("Danser librement").click()
                        button("Lancer la danse").click()
                        expect(board.locator(".play-move")).to_have_attribute("data-move", "bouger")
                        expect(board.locator(".play-dance-scene [role=status]")).to_have_text("Faire la statue", timeout=8000)
                        button("Reprendre le défi").click()
                    elif game == "teamwork":
                        button("Jouer avec un parent").click()
                        expect(answer).to_be_disabled()
                        expect(board).to_contain_text("Au parent de préparer")
                        button("Au parent de préparer").click()
                        expect(board).to_contain_text("À toi de choisir")
                        expect(answer).to_be_enabled()
                    elif game == "market":
                        button("Jouer au marché").click()
                        expect(board.locator(".play-card")).to_have_count(4)
                        board.locator('[data-choice="tarte"]').click()
                        button("Donner le panier").click()
                        expect(board).to_contain_text("Merci pour ton panier")
                        expect(page.locator(".little-status-bar")).to_contain_text("Manche 1 sur 3")
                        button("Reprendre la commande").click()
                        expect(button("Donner le panier")).to_be_disabled()
                        different = board.locator(f'.play-card:not([data-choice="{sample}"])').first
                        different.click()
                        button("Donner le panier").click()
                        expect(page.get_by_label("Un coup de pouce")).to_be_visible()
                        board.locator(".play-basket-item").click()
                    elif game == "sizes":
                        assert board.locator(".play-prop").evaluate_all("""items => {
                            const areas = items.map(item => item.getBoundingClientRect().width);
                            return areas.length === 2 && Math.max(...areas) > Math.min(...areas) * 1.7
                                && items.every(item => getComputedStyle(item).backgroundImage.includes("lila-size-toys.webp"));
                        }""")
                    answer.click()
                    if game == "market":
                        button("Donner le panier").click()
                    expect(board).to_have_attribute("data-reveal", "true")
                    expect(page.locator(".little-celebration")).to_be_visible()
                    if game == "sounds":
                        page.wait_for_function("""text => window.__melinaTestVoiceCalls.some(
                            call => call.text === text && call.local
                        )""", arg=f"Bravo Léo ! {sound_label} !")
                    expect(page.locator(".little-status-bar")).to_contain_text("Manche 2 sur 3")
                    expect(board).to_have_attribute("data-reveal", "false")
                    if game == "sounds":
                        page.wait_for_function("() => window.__melinaTestClips.length === 2 && window.__melinaTestClips.every(clip => clip.afterPrompt)")
                        expect(button("Réécouter le son")).to_be_enabled()
                    button("Retour à l’accueil").click()
                page.set_viewport_size({"width": 1280, "height": 800})
                expect(page.locator('[data-game="game.garden-pairs"]')).to_have_count(0)
                expect(page.locator('[data-game="game.apple-crates"]')).to_have_count(0)
                expect(page.locator('[data-game^="game.math-workshop-"]')).to_have_count(0)
                expect(page.locator('[data-game^="game.language-workshop-"]')).to_have_count(0)
                expect(page.locator('[data-game="game.explore-quartier"]')).to_have_count(0)
                expect(page.get_by_role("region", name="Sur papier")).to_have_count(0)
            else:
                expect(page.locator('[data-game="game.apple-crates"]')).to_be_visible()
                page.locator('[data-game="game.apple-crates"]').click()
                expect(page.locator('.apple-game[data-phase="pack"]')).to_be_visible()
                fruit = page.locator('.apple-game .fruit:not(.gone)').first
                to_pack = page.locator('.apple-game .fruit:not(.gone)').count()
                fruit.click()
                expect(page.locator('.apple-game .fruit.gone').first).to_have_attribute("data-gone", "1")
                button("Retour à l’accueil").click()
                page.locator('[data-game="game.apple-crates"]').click()
                expect(page.locator('.apple-game .fruit:not(.gone)')).to_have_count(to_pack - 1)
                button("Retour à l’accueil").click()
                page.locator('[data-game="game.number-train"]').click()
                expect(page.locator('[data-wagon]')).to_have_count(6)
                wagons = page.locator('[data-wagon] > span').all_text_contents()
                empty = wagons.index("?")
                known = next(i for i in range(len(wagons) - 1) if "?" not in wagons[i:i + 2])
                step = int(wagons[known + 1]) - int(wagons[known])
                for digit in str(int(wagons[known]) + (empty - known) * step):
                    button(digit).click()
                button("Valider").click()
                page.locator('[data-next]').click()
                expect(page.get_by_role("heading", name="Quel fruit faut-il charger dans le wagon vide ?")).to_be_visible()
                wagons = page.locator('[data-wagon] > span[aria-hidden=true]').all_text_contents()
                empty = wagons.index("?")
                period = next(n for n in (2, 3, 4) if all(fruit == "?" or fruit == wagons[i % n] for i, fruit in enumerate(wagons)))
                button({"🍎": "Pomme", "🍐": "Poire", "🍓": "Fraise", "🫐": "Bleuet"}[wagons[empty % period]]).click()
                expect(page.locator('.train-game[data-phase="result"] .wagon.solved')).to_be_visible()
                button("Retour à l’accueil").click()
                page.locator('[data-game="game.frog-jump"]').click()
                expect(page.get_by_role("region", name="Droite numérique", exact=False)).to_be_visible()
                expect(page.get_by_role("button", name="Nénuphar", exact=False).first).to_be_visible()
                start = int(page.locator('.frog-game .pad.start span').inner_text())
                move = re.search(r"([+−])(\d+)", page.locator('.frog-game .jump-sign').inner_text())
                sign, amount = move.groups()
                landing = start + (int(amount) if sign == '+' else -int(amount))
                button(f"Nénuphar {landing}").click(force=True)  # the lily pads float continuously
                expect(page.locator('.frog-game[data-phase="result"] .frog-scale-end')).to_have_text(f"Arrivée · {landing}")
                with closing(sqlite3.connect(database)) as db:
                    db.execute("""INSERT INTO rewards (profile_id, reward_key, label, source, created_at)
                        SELECT id, 'flower.math.place-value.2', 'Tournesol', 'catalog-test', CURRENT_TIMESTAMP
                        FROM profiles WHERE display_name = ?""", (name,))
                    db.commit()
                button("Retour à l’accueil").click()
                games = page.get_by_role("region", name="Jeux", exact=True)
                # 39 school games + 6 of 3e–4e année (open from 2e année) + 13 reasoning, coding, puzzle, seek, change and motor games
                expect(games.locator(".card-game")).to_have_count(58)
                expect(games.locator('[data-game^="game.logic-"], [data-game^="game.motor-"]')).to_have_count(13)
                expect(games.locator('[data-game^="game.math-workshop-"]')).to_have_count(23)
                expect(games.locator('[data-game^="game.language-workshop-"]')).to_have_count(9)
                expect(games.get_by_text("Conseillé", exact=True)).to_have_count(1)
                expect(button("Plus de jeux de maths")).to_have_count(0)
                expect(games.get_by_role("button", name="Les caisses de pommes")).to_be_visible()
                expect(page.locator(".home-title .home-grade")).to_have_text("2e année")
                assert page.locator(".home-scenery").evaluate("async image => { await image.decode(); return image.naturalWidth >= 1440; }")
                flower = games.locator('[data-game="game.apple-crates"] .card-badge img')
                expect(flower).to_be_visible()
                assert flower.evaluate("async image => { await image.decode(); return image.naturalWidth > 0; }")
                expect(games.locator(".card-art-diorama")).to_have_count(38)
                assert games.locator(".card-art-diorama").evaluate_all("""tiles => new Set(tiles.map(tile => {
                    const {backgroundImage, backgroundPosition} = getComputedStyle(tile);
                    return backgroundImage + backgroundPosition;
                })).size === tiles.length"""), "Each game should have a distinct illustration"
                # the logic, coordination and 2e cycle cards use tiles of the clay atlases (no flat emoji), each one different
                tiles = games.locator(".card-art-tile")
                expect(tiles).to_have_count(20)
                expect(games.locator(".card-art-symbol")).to_have_count(0)
                assert tiles.evaluate_all("""tiles => new Set(tiles.map(tile => {
                    const {backgroundImage, backgroundPosition} = getComputedStyle(tile);
                    return backgroundImage + backgroundPosition;
                })).size === tiles.length""")
                for game_id in ("game.motor-stop-go", "game.logic-coding", "game.explore-quartier", "game.math-workshop-equivalent-fractions", "game.logic-puzzle", "game.logic-seek", "game.logic-change"):
                    expect(games.locator(f'[data-game="{game_id}"] .card-art-tile')).to_have_count(1)
                for sheet in ("games", "workshops", "distinct"):
                    assert games.locator(f'.card-art-diorama[data-sheet="{sheet}"]').first.evaluate("""async tile => {
                      const image = new Image();
                      image.src = getComputedStyle(tile).backgroundImage.slice(5, -2);
                      await image.decode();
                      return image.naturalWidth >= 1200;
                    }""")
                for width, height in [(1024, 600), (1280, 720), (1800, 873), (390, 740), (320, 690)]:
                    page.set_viewport_size({"width": width, "height": height})
                    assert games.evaluate("""grid => {
                      const home = grid.closest('.garden-home');
                      const text = grid.querySelectorAll('.card-title, .card-sub');
                      return home.scrollWidth === home.clientWidth && [...text].every(label => label.scrollWidth <= label.clientWidth + 1);
                    }"""), f"Catalogue text overflows at {width}px"
                    if width >= 900:
                        # «Ton chemin d’aujourd’hui» sits above the catalogue: once the catalogue's heading reaches the
                        # top, its first three rows still fit in one screen
                        page.locator(".garden-home").evaluate("""home => { home.scrollTop = 0;
                          home.scrollTop = home.querySelector('.home-catalog').getBoundingClientRect().top - home.getBoundingClientRect().top; }""")
                        bounds = games.locator(".card-game").evaluate_all("""cards => cards.slice(0, 9).map(card => {
                            const {left, top, bottom} = card.getBoundingClientRect();
                            return [Math.round(left), Math.round(top), Math.round(bottom)];
                        })""")
                        # rows compared within 2 px: sub-pixel heights above the grid round the tops of one row differently
                        rows = sorted({top for _, top, _ in bounds})
                        assert len({left for left, _, _ in bounds}) == 3 and len([t for i, t in enumerate(rows) if i == 0 or t - rows[i - 1] > 2]) == 3, f"Grid at {width}×{height}: {bounds}"
                        assert all(top >= 0 and bottom <= height for _, top, bottom in bounds), f"Cards at {width}×{height}: {bounds}"
                page.set_viewport_size({"width": 1280, "height": 800})
                game_ids = games.locator(".card-game").evaluate_all("cards => cards.map(card => card.dataset.game)")
                for game_id in game_ids:
                    card = games.locator(f'[data-game="{game_id}"]')
                    card.click()
                    if game_id == "game.alphabet-race":
                        page.get_by_test_id("race-start").click()
                    playable = page.locator('.stage:is([data-phase="question"], [data-phase="pack"], [data-phase="exchange"], [data-phase="search"])')
                    expect(playable, f"{game_id} should open to a playable round").to_be_visible()
                    button("Retour à l’accueil").click()
                    expect(card).to_be_focused()
                games.get_by_role("button", name="Explore ton quartier").click()
                expect(page.locator('.quartier-game[data-grade="2"][data-phase="question"]')).to_be_visible()
                plan = page.get_by_role("group", name="Plan du quartier", exact=False)
                expect(plan.get_by_role("button")).to_have_count(8)
                expect(plan.locator(".quartier-landmark")).to_have_count(8)
                assert plan.locator(".quartier-landmark").first.evaluate("""async tile => {
                    const url = getComputedStyle(tile).backgroundImage.slice(5, -2);
                    const sheet = new Image();
                    sheet.src = url;
                    await sheet.decode();
                    return sheet.naturalWidth === sheet.naturalHeight * 2;
                }""")
                question_text = page.locator('.quartier-sheet h2').inner_text()
                if button("Activer le son").is_visible():
                    button("Activer le son").click()
                page.evaluate("window.__melinaTestUtterances = []")
                button("Écouter la question").click()
                page.wait_for_function("question => window.__melinaTestUtterances.includes(question)", arg=question_text)
                destinations = {"suivre un cours": "École", "rendre un livre": "Bibliothèque", "jouer dehors": "Parc", "acheter du pain": "Épicerie", "attendre l’autobus": "Arrêt d’autobus", "voir un médecin": "Clinique", "envoyer un colis": "Bureau de poste", "prendre un cours": "Piscine"}
                correct_place = next(place for trace, place in destinations.items() if trace in question_text)
                wrong_place = next(place for place in destinations.values() if place != correct_place)
                plan.get_by_role("button", name=wrong_place).click()
                expect(plan.get_by_role("button", name=wrong_place)).to_be_disabled()
                plan.get_by_role("button", name=correct_place).click()
                expect(page.locator('.quartier-game[data-phase="result"] .quartier-correct')).to_have_text(correct_place)
                button("Retour à l’accueil").click()
                clock_card = games.get_by_role("button", name="Lire l’heure")
                clock_card.scroll_into_view_if_needed()
                scroll_before = page.locator('.garden-home').evaluate('home => home.scrollTop')
                assert scroll_before > 0
                clock_card.press("Enter")
                clock = page.get_by_role("img", name="Horloge", exact=False)
                expect(clock).to_be_visible()
                assert not re.search("\ufffd|\u00c3[\u0080-\u00bf]|\u00c2[\u00b0\u00ab\u00bb]|\u00e2\u20ac", page.locator("body").inner_text())
                hour = re.search(r"sur le (\d+)\.", clock.get_attribute("aria-label")).group(1)
                correct = f"{hour} h 00"
                wrong = page.locator(f'[data-option]:not([data-option="{correct}"])').first
                wrong.click()
                expect(wrong).to_be_disabled()
                expect(page.get_by_text("La courte aiguille donne l’heure. Compte par cinq pour lire la longue.", exact=False)).to_be_visible()
                button(correct).click()
                expect(page.locator('.math-workshop[data-phase="result"]')).to_be_visible()
                button("Retour à l’accueil").click()
                expect(clock_card).to_be_focused()
                expect(clock_card).to_be_in_viewport()
                assert abs(page.locator('.garden-home').evaluate('home => home.scrollTop') - scroll_before) < 3
                games.get_by_role("button", name="Les mots qui s’accordent").click()
                question = page.locator('.language-workshop .workshop-sheet h2')
                expect(question).to_contain_text("Quel déterminant")
                feminine = {"chatte", "chienne", "lapine", "amie", "voisine", "corde", "poche", "veste", "voiture", "boîte", "renarde", "poule"}
                noun = re.search(r"___ (\w+) »", question.inner_text()).group(1)
                button("des").click()
                expect(button("des")).to_be_disabled()
                guess = "une" if noun in feminine else "un"
                button(guess).click()
                # a noun missing from the list above: the other article is the right one
                try:
                    page.locator('.language-workshop[data-phase="result"]').wait_for(timeout=2500)
                except Exception:
                    button("un" if guess == "une" else "une").click()
                expect(page.locator('.language-workshop[data-phase="result"]')).to_be_visible()
                button("Retour à l’accueil").click()
                games.get_by_role("button", name="Le fil de l’histoire").click()
                expect(page.locator('.language-workshop .reading-text p')).to_have_count(3)
                assert page.locator('.workshop-sheet').evaluate('sheet => sheet.scrollHeight <= sheet.clientHeight + 1'), 'Reading workshop overflows'
                button("Retour à l’accueil").click()
                page.evaluate("window.__melinaAudioLog = []")
                with page.expect_response(lambda r: r.url.endswith('/api/game-rounds') and r.request.method == 'POST') as started:
                    games.get_by_role("button", name="Les petites histoires en anglais").click()
                stimulus = started.value.json()["exercise"]["game"]["say"]
                speaker = button("Écouter en anglais")
                expect(speaker).to_be_visible()
                page.wait_for_function("line => window.__melinaAudioLog.some(event => event.ev === 'en' && event.what === line)", arg=stimulus)
                assert stimulus not in page.locator('.language-workshop').inner_text()
                speaker.click()
                page.wait_for_function("line => window.__melinaAudioLog.filter(event => event.ev === 'en' && event.what === line).length >= 2", arg=stimulus)
                button("Retour à l’accueil").click()
                page.get_by_role("link", name="Sur papier").click()
                expect(page.get_by_role("region", name="Sur papier")).to_be_in_viewport()
            switch = button("Changer de joueur")
            # every child's home: a quick tap stays in the garden, a parent holds the button to leave
            switch.click()
            expect(page.get_by_role("heading", name=f"Le jardin de {name}")).to_be_visible()
            switch.hover()
            page.mouse.down()
            page.wait_for_timeout(1500)
            page.mouse.up()
        page.reload()
        expect(page.get_by_test_id("login-form")).to_be_visible()
        expect(button("Léo")).to_have_count(0)
        label("Nom d’utilisateur").fill("famille")
        label("NIP à 6 chiffres").fill("000000")
        button("Entrer").click()
        expect(page.get_by_role("alert")).to_be_visible()
        expect(button("Léo")).to_have_count(0)
        sign_in_family()
        expect(button("Léo")).to_be_visible()
        first = page.locator(".family-cards article").filter(has=button("Léo"))
        first.get_by_text("Modifier").click()
        expect(label("Âge", exact=True)).to_have_value("3")
        label("Prénom").fill("Léon")
        label("Je confirme cet âge").check()
        label("NIP du parent").fill("681402")
        button("Enregistrer").click()
        expect(button("Léon")).to_be_visible()
        page.locator(".family-cards article").filter(has=button("Léon")).get_by_text("Progrès").click()
        label("NIP du parent").fill("681402")
        button("Afficher les progrès").click()
        # the per-skill report comes first, one card per first game played; the rounds per game are folded below it
        expect(page.get_by_test_id("skill-report")).to_be_visible()
        for skill in ("shapes", "baskets", "animals"):
            expect(page.locator(f'[data-testid=skill-report-line][data-skill="cognitive.preschool-{skill}"]')).to_be_visible()
        page.get_by_text("Manches par jeu", exact=True).click()
        for title in ("Les formes du jardin", "Les petits paniers", "Les amis du jardin"):
            completed = "3 manches" if title == "Les amis du jardin" else "1 manche"
            expect(page.get_by_text(f"{title} · {completed} · niveau de pratique 1")).to_be_visible()
        button("Retour aux profils").click()
        button("Changer de compte").click()
        label("NIP du parent").fill("681402")
        button("Déconnexion").click()
        page.set_viewport_size({"width": 390, "height": 740})
        label("Nom d’utilisateur").fill("famille")
        label("NIP à 6 chiffres").fill("681402")
        expect(button("Entrer")).to_be_in_viewport()
        button("Entrer").click()
        expect(button("Léon")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "Profile picker overflows horizontally"
        button("Ethan").click()
        expect(page.get_by_role("heading", name="Le jardin d’Ethan")).to_be_visible()
        expect(page.locator('.card-game').first).to_be_visible()
        expect(page.locator('[data-game^="game.language-workshop-"]')).to_have_count(0)
        with page.expect_response(lambda response: response.url == base + "/api/game-rounds") as opened:
            page.get_by_role("button", name="Explore ton quartier").click()
        expect(page.locator('.quartier-game[data-grade="6"][data-phase="question"]')).to_be_visible()
        expect(page.locator('.quartier-chapter')).to_contain_text("Le Québec vers 1980")
        expect(page.locator('.quartier-sheet .reading-text')).to_be_visible()
        assert page.locator('.quartier-sheet .reading-text').evaluate("text => parseFloat(getComputedStyle(text).fontSize) >= 16 && text.getBoundingClientRect().width > 250"), "The dossier is too small on mobile"

        first_response = opened.value
        headers = {key: value for key, value in first_response.request.headers.items() if key.startswith("x-melina-")}
        round_data = first_response.json()
        button("Retour à l’accueil").click()
        with closing(sqlite3.connect(database)) as db:
            def correct_answer(round_id):
                row = db.execute("SELECT snapshot_json FROM assignments WHERE id = ?", (round_id,)).fetchone()
                return json.loads(row[0])["expected"]["value"]

            for _ in range(70):
                if (round_data["exercise"]["game"].get("board") or {}).get("kind") == "world-map":
                    break
                round_id = round_data["id"]
                solved = context.request.post(f"{base}/api/game-rounds/{round_id}/answer", headers=headers, data={"answer": correct_answer(round_id)})
                assert solved.ok and solved.json()["state"] == "done"
                started = context.request.post(f"{base}/api/game-rounds", headers=headers, data={"gameId": "game.explore-quartier", "challenge": True})
                assert started.ok
                round_data = started.json()
            else:
                raise AssertionError("No world map round was generated")
            right = correct_answer(round_data["id"])
        page.get_by_role("button", name="Explore ton quartier").click()
        atlas = page.get_by_role("group", name="Carte du monde", exact=False)
        expect(atlas).to_be_visible()
        assert atlas.locator("img").evaluate("async image => { await image.decode(); return image.naturalWidth === 1440; }")
        assert atlas.evaluate("map => map.getBoundingClientRect().width > 250 && document.documentElement.scrollWidth === innerWidth")
        for width, height in [(320, 680), (390, 740), (768, 670), (1440, 900)]:
            page.set_viewport_size({"width": width, "height": height})
            assert page.locator(".quartier-game").evaluate("game => game.scrollWidth <= game.clientWidth + 1")
            expect(atlas.get_by_role("button").first).to_be_in_viewport()
        page.set_viewport_size({"width": 390, "height": 740})
        wrong = next(option for option in round_data["exercise"]["game"]["options"] if option != right)
        wrong_marker = atlas.get_by_role("button", name=f"Repère {wrong}")
        wrong_marker.click()
        expect(wrong_marker).to_be_disabled()
        atlas.get_by_role("button", name=f"Repère {right}").click()
        expect(page.locator('.quartier-game[data-phase="result"] .quartier-correct')).to_have_text(f"Repère {right}")
        page.set_viewport_size({"width": 1280, "height": 800})
        page.goto(base + "/admin")
        expect(page.get_by_test_id("login-form")).to_be_visible()
        expect(page.get_by_text(feedback, exact=True)).to_have_count(0)
        label("Nom d’utilisateur").fill("owner")
        label("Mot de passe", exact=True).fill("temporary-owner-password")
        button("Entrer").click()
        expect(page.get_by_test_id("admin-dashboard")).to_be_visible()
        expect(page.locator(".student-admin-card")).to_have_count(4)
        button("Commentaires et suggestions").click()
        expect(page.get_by_role("heading", name="Commentaires et suggestions")).to_be_visible()
        entry = page.get_by_role("listitem").filter(has_text=feedback)
        expect(entry).to_have_count(1)
        expect(entry).to_contain_text("famille")
        button("Retour à l’administration").click()
        expect(page.get_by_test_id("admin-dashboard")).to_be_visible()
        assert not errors, errors
        browser.close()


def main():
    with tempfile.TemporaryDirectory(prefix="melina-family-") as folder:
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        env = dict(os.environ, PORT=str(port), DATA_DIR=folder, PACKS_DIR=folder,
                   MELINA_SKIP_ENV_FILE="1", MELINA_OPEN_BROWSER="0", ANTHROPIC_API_KEY="")
        portable = ROOT / "runtime" / "node.exe"
        server = subprocess.Popen([str(portable) if portable.exists() else plat.node_exe(),
                                   str(ROOT / "apps/server/dist/server.mjs")], env=env, cwd=folder,
                                  **plat.popen_kwargs())
        base = f"http://127.0.0.1:{port}"
        try:
            direct = urllib.request.build_opener(urllib.request.ProxyHandler({}))
            for _ in range(80):
                if server.poll() is not None:
                    raise RuntimeError("Temporary server exited")
                try:
                    with direct.open(base + "/api/auth/status", timeout=1) as response:
                        assert json.load(response)["setupRequired"]
                    break
                except OSError:
                    time.sleep(.15)
            else:
                raise RuntimeError("Temporary server did not respond")
            exercise(base, Path(folder) / "melina.db")
            print("PASS: family profiles, login, progress, and interactive world map on mobile")
        finally:
            plat.stop_process(server)


if __name__ == "__main__":
    main()
