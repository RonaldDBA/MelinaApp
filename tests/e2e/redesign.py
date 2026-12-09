"""Quiet browser check of the redesigned screens: «Qui joue ?», both homes and the little ones' end with the champion dance.

Runs on a temporary database with fictional children (never `data\\`), headless and muted through `_platform.py`.
Screenshots go to tests/e2e/output/redesign-*.png.
"""
import json
import os
import socket
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
import _platform as plat

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'tests' / 'e2e' / 'output'

VOICES = """try {
    // the app's sound is on so speech reaches the stub below; the stub only records it and the browser is muted
    localStorage.setItem('melina.muted', '0');
    speechSynthesis.getVoices = () => [{name:'French test voice', lang:'fr-CA', localService:true}, {name:'English test voice', lang:'en-CA', localService:true}];
    window.SpeechSynthesisUtterance = class extends EventTarget { constructor(text){ super(); this.text = text; } };
    window.__said = [];
    speechSynthesis.speak = message => { window.__said.push(message.text); message.onstart?.(); message.onend?.(); message.dispatchEvent(new Event('end')); };
} catch (_) {}"""


def dance_sprite(folder: Path, profile_id: str):
    """A plain two-pose sprite so the dance overlay has something to show (the real one is made in the parents' area)."""
    from PIL import Image
    image = Image.new('RGBA', (240, 160), (91, 99, 196, 255))
    target = folder / 'level-celebrations'
    target.mkdir(exist_ok=True)
    image.save(target / f'{profile_id}.webp', 'WEBP')


HOME_AUDIT = """() => {
  const home = document.querySelector('.garden-home');
  const cards = [...document.querySelectorAll('.card-game')];
  const cropped = cards.filter(card => {
    const box = card.querySelector('.card-picture')?.getBoundingClientRect();
    const art = card.querySelector('.card-art')?.getBoundingClientRect();
    return box && art && (art.left < box.left - 1 || art.right > box.right + 1 || art.top < box.top - 1 || art.bottom > box.bottom + 1);
  }).map(card => { const b = card.querySelector('.card-picture').getBoundingClientRect(), r = card.querySelector('.card-art').getBoundingClientRect();
    return `${card.dataset.game} art ${Math.round(r.left)}-${Math.round(r.right)}×${Math.round(r.top)}-${Math.round(r.bottom)} box ${Math.round(b.left)}-${Math.round(b.right)}×${Math.round(b.top)}-${Math.round(b.bottom)}`; });
  const titles = [...document.querySelectorAll('.card-title')].filter(t => t.scrollWidth > t.clientWidth + 1).length;
  return { little: !!document.querySelector('.garden-home-little'), cards: cards.length,
    path: document.querySelectorAll('.path-step').length, bars: document.querySelectorAll('.card-game .card-level-bar').length,
    stars: document.querySelectorAll('.little-tile-stars').length, speakers: document.querySelectorAll('.little-tile-listen').length,
    cropped, titles, overflowX: home.scrollWidth > home.clientWidth,
    wide: [...home.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > innerWidth + 1).slice(0, 5).map(el => `${el.tagName}.${el.className}`) };
}"""


def audit_home(page, label, expect_little):
    """The home a player gets depends only on their data: every kind of player is checked at two window sizes."""
    for width, height in [(1734, 940), (390, 844)]:
        page.set_viewport_size({'width': width, 'height': height})
        page.wait_for_timeout(300)
        a = page.evaluate(HOME_AUDIT)
        assert a['cards'] > 5 and not a['cropped'] and not a['titles'] and not a['overflowX'], (label, width, a)
        if expect_little:
            assert a['little'] and a['path'] == 0 and a['stars'] == a['cards'] and a['speakers'] == a['cards'], (label, width, a)
        else:
            assert not a['little'] and a['path'] in (2, 3) and a['bars'] == a['cards'] and a['speakers'] == 0, (label, width, a)
        page.screenshot(path=str(OUT / f'redesign-06-{label}-{width}.png'))
    page.set_viewport_size({'width': 1280, 'height': 800})
    return a


def every_player(browser, base, folder):
    """New players of every age (made by the administrator) and an old profile without an age, like the first ones."""
    import sqlite3
    ctx = browser.new_context(viewport={'width': 1280, 'height': 800})
    ctx.add_init_script(VOICES)
    page = ctx.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base + '/admin')
    page.get_by_label('Nom d’utilisateur').fill('owner')
    page.get_by_label('Mot de passe', exact=True).fill('temporary-owner-password')
    page.get_by_role('button', name='Entrer', exact=True).click()
    expect(page.get_by_test_id('admin-dashboard')).to_be_visible()
    kinds = [('Zoé', 3, 2, True), ('Léa', 5, 0, True), ('Tom', 6, 1, False), ('Mia', 9, 4, False)]
    for i, (name, age, grade, _) in enumerate(kinds):
        made = page.request.post(base + '/api/admin/students', headers={'x-melina-client': '1'},
                                 data={'name': name, 'age': age, 'ageConfirmed': True, 'grade': grade,
                                       'username': f'eleve{i}', 'pin': f'27182{i}'})
        assert made.ok, made.text()
    # an old profile (made before ages existed): no age, no school year, linked to the family
    con = sqlite3.connect(str(folder / 'melina.db'))
    family = con.execute('SELECT family_id FROM family_children LIMIT 1').fetchone()[0]
    con.execute("INSERT INTO profiles (id, display_name, grade, prefs_json, created_at) VALUES ('p-old', 'Ancien', 2, '{\"avatar\":\"🐢\"}', '2026-11-19T00:00:00Z')")
    con.execute('INSERT INTO family_children (profile_id, family_id, photo) VALUES (?, ?, NULL)', ('p-old', family))
    con.commit()
    con.close()
    page.reload()
    seen = []
    for name, age, grade, little in kinds:
        card = page.locator('.student-admin-card').filter(has_text=name)
        card.get_by_role('button', name='Entrer dans son jardin').click()
        page.locator('.card-game').first.wait_for()
        a = audit_home(page, name.lower().replace('é', 'e'), little)
        seen.append(f"{name} ({age if age else 'sans âge'}): {'petits' if a['little'] else 'grands'}, {a['cards']} jeux")
        page.get_by_test_id('switch-player').click()
        expect(page.get_by_test_id('admin-dashboard')).to_be_visible()
    ctx.close()
    # the old profile is one of the family's children: enter it from «Qui joue ?»
    ctx = browser.new_context(viewport={'width': 1280, 'height': 800})
    ctx.add_init_script(VOICES)
    page = ctx.new_page()
    page.set_default_timeout(10000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base)
    page.get_by_label('Nom d’utilisateur').fill('famille')
    page.get_by_label('NIP à 6 chiffres').fill('681402')
    page.get_by_role('button', name='Entrer', exact=True).click()
    page.get_by_role('button', name='Ancien', exact=True).click()
    page.locator('.card-game').first.wait_for()
    a = audit_home(page, 'ancien', False)
    seen.append(f"Ancien (sans âge): {'petits' if a['little'] else 'grands'}, {a['cards']} jeux")
    assert not errors, errors
    ctx.close()
    print('  ✔ every kind of player, 1734 and 390 px, pictures whole and no overflow:', '; '.join(seen))


def exercise(base: str, folder: Path):
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = plat.launch_browser(pw)
        context = browser.new_context(viewport={'width': 1280, 'height': 800})
        context.add_init_script(VOICES)
        page = context.new_page()
        page.set_default_timeout(10000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        button = lambda name: page.get_by_role('button', name=name, exact=True)
        label = page.get_by_label

        # admin, then a family access (as the family test does)
        page.goto(base + '/admin')
        label('Nom d’utilisateur').fill('owner')
        label('Mot de passe', exact=True).fill('temporary-owner-password')
        label('Confirmer le mot de passe').fill('temporary-owner-password')
        button('Créer le compte admin').click()
        expect(page.get_by_test_id('admin-dashboard')).to_be_visible()
        page.get_by_text('Créer un accès familial', exact=True).click()
        label('Nom d’utilisateur de la famille').fill('famille')
        label('Nouveau NIP du parent').fill('681402')
        label('Confirmer le NIP du parent').fill('681402')
        button('Créer l’accès familial').click()
        expect(page.get_by_text('Accès créé pour « famille ».', exact=False)).to_be_visible()
        button('Déconnexion admin').click()
        page.goto(base)
        label('Nom d’utilisateur').fill('famille')
        label('NIP à 6 chiffres').fill('681402')
        button('Entrer').click()

        for name, age, grade in [('Ana', '3', '0'), ('Noé', '7', '2')]:
            button('Ajouter un enfant').click()
            label('Prénom').fill(name)
            label('Âge', exact=True).select_option(age)
            label('Année scolaire', exact=True).select_option(grade)
            label('Je confirme cet âge').check()
            label('NIP du parent').fill('681402')
            button('Enregistrer').click()
            expect(button(name)).to_be_visible()

        # 1. «Qui joue ?»: the question can be heard, each card has its age tag, the add card stays (2 children < 3)
        page.evaluate('window.__said = []')
        button('Écouter la question').click()
        page.wait_for_function("() => window.__said.some(t => t.includes('Qui joue'))")
        tags = page.locator('.family-age-tag').all_inner_texts()
        assert tags == ['3 ans · Petits jeux', '7 ans · 2e année'], tags
        expect(page.locator('.family-new')).to_be_visible()
        page.screenshot(path=str(OUT / 'redesign-01-picker.png'))
        print('  ✔ «Qui joue ?»: heard question, age tags', tags, 'and the add card')

        # 2. Older child's home: today's path (3 steps, the first one to play), «Mon jardin», a level bar on every card
        button('Noé').click()
        page.locator('.card-game').first.wait_for()
        steps = page.locator('.path-step')
        expect(steps).to_have_count(3)
        states = [steps.nth(i).get_attribute('data-state') for i in range(3)]
        assert states == ['next', 'later', 'later'], states
        expect(page.locator('.home-garden-count')).to_contain_text('0 fleurs')
        cards, bars = page.locator('.card-game').count(), page.locator('.card-game .card-level-bar').count()
        assert cards > 5 and bars == cards, (cards, bars)
        # the same 5 segments on every card, whatever the game's number of levels
        segments = page.evaluate("() => [...document.querySelectorAll('.card-game .card-level-bar')].map(bar => bar.children.length)")
        assert set(segments) == {5}, sorted(set(segments))
        assert page.locator('.little-tile-listen').count() == 0
        page.screenshot(path=str(OUT / 'redesign-02-home-older.png'), full_page=True)
        # every child holds the button to change player (the same as the little ones): a quick tap stays
        button('Changer de joueur').click()
        expect(page.locator('.card-game').first).to_be_visible()
        button('Changer de joueur').hover()
        page.mouse.down()
        page.wait_for_timeout(1500)
        page.mouse.up()
        print(f'  ✔ older home: path {states}, «Mon jardin», a 5-segment level bar on all {cards} cards; a quick tap stays, holding leaves')

        # 3. Little child's home: big cards, a speaker on each, stars for the level, a way out that must be held
        button('Ana').click()
        page.locator('.garden-home-little .card-game').first.wait_for()
        cards = page.locator('.card-game').count()
        assert cards > 5 and page.locator('.little-tile-listen').count() == cards, cards
        assert page.locator('.path-step').count() == 0
        page.evaluate('window.__said = []')
        button('Écouter : Grand ou petit ?').click()
        page.wait_for_function("() => window.__said.some(t => t.startsWith('Grand ou petit'))")
        # every picture whole inside its box, the speaker never over the title, the stars show every level (5 widths)
        for width, height in [(1734, 940), (1280, 800), (1024, 768), (768, 1024), (390, 844)]:
            page.set_viewport_size({'width': width, 'height': height})
            page.wait_for_timeout(300)
            layout = page.evaluate("""() => [...document.querySelectorAll('.little-tile')].map(tile => {
              const box = tile.querySelector('.card-picture').getBoundingClientRect();
              const art = tile.querySelector('.card-art').getBoundingClientRect();
              const title = tile.querySelector('.card-title').getBoundingClientRect();
              const speaker = tile.querySelector('.little-tile-listen').getBoundingClientRect();
              const card = tile.querySelector('.card-game').getBoundingClientRect();
              const overlap = speaker.left < title.right && speaker.right > title.left && speaker.top < title.bottom && speaker.bottom > title.top;
              return { game: tile.querySelector('.card-game').dataset.game,
                cropped: art.left < box.left - 1 || art.right > box.right + 1 || art.top < box.top - 1 || art.bottom > box.bottom + 1,
                small: Math.max(art.width, art.height) < 70, overlap, titleOut: title.right > card.right + 1,
                stars: tile.querySelectorAll('.little-tile-stars svg').length }; })""")
            bad = [t for t in layout if t['cropped'] or t['small'] or t['overlap'] or t['titleOut'] or t['stars'] != 5]
            assert not bad, (width, bad)
            page.screenshot(path=str(OUT / f'redesign-03-home-little-{width}.png'))
        page.set_viewport_size({'width': 1280, 'height': 800})
        print('  ✔ little home at 5 widths (1734 to 390 px): every picture whole, no speaker over a title, 5 stars on every card')
        switch = button('Changer de joueur')
        switch.click()
        page.wait_for_timeout(400)
        expect(page.locator('.garden-home-little')).to_be_visible()
        switch.hover()
        page.mouse.down()
        page.wait_for_timeout(1500)
        page.mouse.up()
        expect(button('Ana')).to_be_visible()
        print(f'  ✔ little home: {cards} big cards with a speaker each; a quick tap stays, holding leaves')

        # 4. The end of «Grand ou petit ?»: name, stars; at the top level a perfect session crowns her with the dance
        rounds = []
        page.on('response', lambda r: rounds.append(r) if r.request.method == 'POST' and r.url.endswith('/api/game-rounds') else None)
        button('Ana').click()
        page.locator('[data-game="game.preschool-sizes"]').wait_for()
        profile = page.evaluate("() => sessionStorage.getItem('melina.session.player')")
        assert profile, 'no player id in this window'
        dance_sprite(folder, profile)
        # the dance fetches the player's sprite when the player is chosen: leave (hold) and come back
        button('Changer de joueur').hover()
        page.mouse.down()
        page.wait_for_timeout(1500)
        page.mouse.up()
        button('Ana').click()
        page.locator('[data-game="game.preschool-sizes"]').wait_for()
        # the dance title only stays ~3 s: record every title that appears
        page.evaluate("""() => { window.__danceTitles = [];
          new MutationObserver(() => document.querySelectorAll('[data-testid=player-dance-title]').forEach(t => window.__danceTitles.push(t.textContent)))
            .observe(document.body, { childList: true, subtree: true }); }""")
        if button('Activer le son').count():
            button('Activer le son').click()

        def play_session(seen):
            # `seen` is counted BEFORE the tap that starts the session: a fast server can answer before this runs
            for _ in range(3):
                deadline = time.time() + 40  # the next round comes after the praise; slower when the PC is busy
                while len(rounds) <= seen and time.time() < deadline:
                    page.wait_for_timeout(100)
                assert len(rounds) > seen, 'no new round'
                spec = rounds[-1].json()['exercise']['game']
                seen = len(rounds)
                page.locator(f'.play-card[data-choice="{spec["sample"]}"]').click()
                page.locator('.little-result[data-correct=true]').wait_for()
            page.get_by_test_id('little-end').wait_for(timeout=15000)

        before = len(rounds)
        page.locator('[data-game="game.preschool-sizes"]').click()
        if button('Activer le son').count():
            button('Activer le son').click()
        play_session(before)
        expect(page.get_by_test_id('little-end-title')).to_have_text('Bravo, Ana !')
        expect(page.locator('.little-end-star[data-earned=true]')).to_have_count(3)
        first_end = page.get_by_test_id('little-end').get_attribute('data-champion')
        page.screenshot(path=str(OUT / 'redesign-04-end.png'))
        print('  ✔ end: «Bravo, Ana !», 3 stars; champion =', first_end)

        page.evaluate('window.__said = []')
        champion = first_end == 'true'
        for _ in range(4):
            if champion:
                break
            before = len(rounds)
            button('Rejouer').click()
            play_session(before)
            champion = page.get_by_test_id('little-end').get_attribute('data-champion') == 'true'
        assert champion, 'no champion after reaching the top level with perfect sessions'
        expect(page.get_by_test_id('little-champion')).to_contain_text('Champion du jeu !')
        page.screenshot(path=str(OUT / 'redesign-05-champion.png'))
        page.wait_for_function("() => window.__danceTitles.includes('Champion du jeu !')", timeout=4000)
        page.wait_for_function("() => window.__said.some(t => t.includes('Ana') && t.includes('champion'))", timeout=6000)
        print('  ✔ top level, perfect session: «Champion du jeu !», the dance title, and Lila says the name')

        every_player(browser, base, folder)
        assert not errors, errors
        browser.close()


def main():
    with tempfile.TemporaryDirectory(prefix='melina-redesign-') as folder:
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            port = sock.getsockname()[1]
        env = dict(os.environ, PORT=str(port), DATA_DIR=folder, PACKS_DIR=folder,
                   MELINA_SKIP_ENV_FILE='1', MELINA_OPEN_BROWSER='0', ANTHROPIC_API_KEY='')
        portable = ROOT / 'runtime' / 'node.exe'
        server = subprocess.Popen([str(portable) if portable.exists() else plat.node_exe(),
                                   str(ROOT / 'apps/server/dist/server.mjs')], env=env, cwd=folder, **plat.popen_kwargs())
        base = f'http://127.0.0.1:{port}'
        try:
            direct = urllib.request.build_opener(urllib.request.ProxyHandler({}))
            for _ in range(80):
                if server.poll() is not None:
                    raise RuntimeError('Temporary server exited')
                try:
                    with direct.open(base + '/api/auth/status', timeout=1) as response:
                        assert json.load(response)['setupRequired']
                    break
                except OSError:
                    time.sleep(.15)
            else:
                raise RuntimeError('Temporary server did not respond')
            exercise(base, Path(folder))
            print('PASS: redesigned picker, homes and the little ones’ end screen')
        finally:
            plat.stop_process(server)


if __name__ == '__main__':
    main()
