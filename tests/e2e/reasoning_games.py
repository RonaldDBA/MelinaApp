"""Quiet browser check of the reasoning, coding and motor games (temporary database, muted headless browser).

Each game is opened from the home screen, one round is played to its result with real pointer gestures, and the
screen is checked for layout (everything on the 1920 x 1080 stage) and console errors.
"""
import json, os, shutil, subprocess, tempfile, time, urllib.request
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _platform as plat

ROOT = Path(__file__).resolve().parents[2]
PORT = 3016
SHOTS = os.environ.get('MELINA_E2E_SHOTS')  # optional folder for screenshots (review only)

LOGIC = ['game.logic-patterns', 'game.logic-sorting', 'game.logic-matrix', 'game.logic-rotate', 'game.logic-detective']
MOTOR = ['game.logic-coding', 'game.motor-stop-go', 'game.motor-trace', 'game.motor-drag', 'game.motor-rhythm']
SKILL = {'game.logic-patterns': 'logic.patterns', 'game.logic-sorting': 'logic.classify', 'game.logic-matrix': 'logic.matrices',
         'game.logic-rotate': 'logic.spatial', 'game.logic-detective': 'logic.deduction', 'game.logic-coding': 'logic.coding',
         'game.motor-stop-go': 'motor.stop-go', 'game.motor-trace': 'motor.tracing', 'game.motor-drag': 'motor.drag', 'game.motor-rhythm': 'motor.rhythm'}

ON_STAGE = """() => {
  const stage = document.querySelector('.stage-inner, .stage')?.getBoundingClientRect();
  if (!stage) return ['no stage'];
  const out = [];
  for (const el of document.querySelectorAll('.logic-option, .logic-board, .logic-clues, .question-card, .coding-panel, .coding-grid, .stopgo-board, .trace-board, .drag-board, .rhythm-board')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0) continue;
    if (r.left < stage.left - 2 || r.top < stage.top - 2 || r.right > stage.right + 2 || r.bottom > stage.bottom + 2) out.push(el.className.baseVal ?? el.className);
  }
  for (const el of document.querySelectorAll('.logic-option span, .question-card')) {
    if (el.scrollWidth > el.clientWidth + 2) out.push('text overflow: ' + el.textContent);
  }
  for (const el of document.querySelectorAll('.question-card')) {
    if (el.scrollHeight > el.clientHeight + 2) out.push('prompt too tall: ' + el.textContent);
  }
  return out;
}"""


def main():
    from playwright.sync_api import sync_playwright

    data_dir = tempfile.mkdtemp(prefix='melina-reasoning-e2e-')
    env = dict(os.environ, PORT=str(PORT), DATA_DIR=data_dir, PACKS_DIR=os.path.join(data_dir, 'packs'), MELINA_SKIP_ENV_FILE='1', IMAGE_PROVIDER='mock', ANTHROPIC_API_KEY='', MELINA_NODE=str(ROOT / 'runtime' / 'node.exe'))
    server = subprocess.Popen([plat.node_exe(), '--disable-warning=ExperimentalWarning', str(ROOT / 'apps' / 'server' / 'dist' / 'server.mjs')], cwd=tempfile.gettempdir(), env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, **plat.popen_kwargs())
    try:
        for _ in range(60):
            try:
                with urllib.request.urlopen(f'http://127.0.0.1:{PORT}/api/auth/status', timeout=1) as response:
                    assert json.load(response)['app'] == 'melina'
                break
            except Exception:
                time.sleep(.25)
        else:
            raise RuntimeError('server did not start')

        with sync_playwright() as pw:
            browser = plat.launch_browser(pw)
            page = browser.new_page(viewport={'width': 1280, 'height': 720})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' and 'favicon' not in msg.text else None)
            page.goto(f'http://127.0.0.1:{PORT}/admin')
            page.get_by_test_id('admin-setup').wait_for(timeout=10000)
            page.get_by_label('Nom d’utilisateur').fill('admin')
            page.get_by_label('Mot de passe', exact=True).fill('test-admin-password-123')
            page.get_by_label('Confirmer le mot de passe').fill('test-admin-password-123')
            page.get_by_role('button', name='Créer le compte admin').click()
            page.get_by_test_id('admin-dashboard').wait_for(timeout=10000)
            student = page.request.post(f'http://127.0.0.1:{PORT}/api/admin/students', headers={'x-melina-client': '1'},
                                        data={'profileId': 'local-profile', 'age': 7, 'ageConfirmed': True, 'username': 'melina', 'pin': '314159'})
            assert student.ok, student.text()
            grade = page.request.patch(f'http://127.0.0.1:{PORT}/api/profiles/local-profile', headers={'x-melina-client': '1'}, data={'grade': 2})
            assert grade.ok, grade.text()
            page.reload()
            page.locator('.student-admin-card').filter(has_text='Melina').get_by_role('button', name='Entrer dans son jardin').click()
            page.locator('[data-game="game.apple-crates"]').wait_for(timeout=10000)
            cards = page.evaluate("() => [...document.querySelectorAll('[data-game]')].map(c => c.dataset.game)")
            missing = [game for game in LOGIC + MOTOR if game not in cards]
            assert not missing, (missing, cards)
            labels = page.evaluate("""() => [...document.querySelectorAll('.card-game')].filter(c => /logic|motor/.test(c.dataset.game)).map(c => c.querySelector('.card-subject')?.textContent)""")
            assert set(labels) == {'Logique', 'Coordination'}, labels

            def choose_level(game, level):
                r = page.request.patch(f'http://127.0.0.1:{PORT}/api/settings', headers={'x-melina-client': '1', 'x-melina-profile': 'local-profile'},
                                       data={'parent.nextChoice': {'skillId': SKILL[game], 'difficulty': level}})
                assert r.ok, r.text()

            def open_game(game, level):
                choose_level(game, level)
                with page.expect_response(lambda response: response.url.endswith('/api/game-rounds') and response.request.method == 'POST') as started:
                    page.locator(f'[data-game="{game}"]').click()
                data = started.value.json()
                assert data['exercise']['difficulty'] == level, (game, data['exercise']['difficulty'])
                return data['exercise']['game']

            def shot(name):
                if SHOTS:
                    page.screenshot(path=os.path.join(SHOTS, f'{name}.png'))

            def back_home():
                page.get_by_role('button', name='Retour à l’accueil').click()
                page.locator('[data-game="game.logic-patterns"]').wait_for(state='attached', timeout=10000)

            # ── the five reasoning games, at a low and a high level: options are tried until the round ends ──
            for game in LOGIC:
                for level in (1, 4, 8):
                    spec = open_game(game, level)
                    page.locator('.logic-option').first.wait_for(timeout=10000)
                    assert page.locator('.logic-option').count() == len(spec['options']), game
                    if spec['board'] or spec.get('boxes'):
                        page.get_by_test_id('logic-board').wait_for(timeout=5000)
                    if spec.get('clues'):
                        assert page.get_by_test_id('logic-clues').locator('li').count() == len(spec['clues'])
                    bad = page.evaluate(ON_STAGE)
                    assert not bad, (game, level, bad)
                    shot(f'{game}-{level}')
                    for i in range(len(spec['options'])):
                        if page.locator('.panel.result').count():
                            break
                        option = page.locator('.logic-option:not([disabled])').first
                        option.click()
                        page.wait_for_timeout(700)
                    page.locator('.panel.result').wait_for(timeout=10000)
                    back_home()

            # ── la coccinelle: a straight row at level 1 ──
            spec = open_game('game.logic-coding', 1)
            page.get_by_test_id('coding-go').wait_for(timeout=10000)
            assert not page.evaluate(ON_STAGE)
            direction = 'R' if spec['goal'][0] > spec['start'][0] else 'L'
            for _ in range(abs(spec['goal'][0] - spec['start'][0])):
                page.locator(f'[data-arrow="{direction}"]').click()
            assert page.get_by_test_id('coding-count').inner_text().startswith('Blocs : 3')
            shot('coding-1')
            page.get_by_test_id('coding-go').click()
            page.locator('.panel.result.correct').wait_for(timeout=15000)
            back_home()
            # level 8 shows the repeat and group blocks
            open_game('game.logic-coding', 8)
            page.get_by_test_id('coding-group').wait_for(timeout=10000)
            page.locator('[data-arrow="R"]').click()
            page.locator('[data-arrow="U"]').click()
            page.get_by_test_id('coding-group').click()
            assert page.get_by_test_id('coding-program').locator('li.group').count() == 1
            shot('coding-8')
            back_home()

            # ── stop ou go: tap only the frogs ──
            spec = open_game('game.motor-stop-go', 2)
            page.get_by_test_id('play-ready').click()
            seen = set()
            deadline = time.time() + 40
            while time.time() < deadline and not page.locator('.panel.result').count():
                # read and tap in one step inside the page: an item can vanish between two Playwright calls
                item_id = page.evaluate("""(seen) => { const item = document.querySelector('.stopgo-item');
                  if (!item || seen.includes(item.dataset.item)) return null;
                  if (item.dataset.go === 'true') item.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
                  return item.dataset.item; }""", list(seen))
                if item_id:
                    seen.add(item_id)
                page.wait_for_timeout(120)
            page.locator('.panel.result.correct').wait_for(timeout=5000)
            back_home()

            # ── le sentier: follow the line with the mouse ──
            spec = open_game('game.motor-trace', 1)
            board = page.get_by_test_id('trace-board')
            board.wait_for(timeout=10000)
            box = board.bounding_box()
            to_screen = lambda p: (box['x'] + p[0] / 1000 * box['width'], box['y'] + p[1] / 600 * box['height'])
            path = spec['path']
            page.mouse.move(*to_screen(path[0]))
            page.mouse.down()
            for p in path[::2] + [path[-1]]:
                page.mouse.move(*to_screen(p), steps=2)
            shot('trace-1')
            page.mouse.up()
            page.locator('.panel.result.correct').wait_for(timeout=10000)
            back_home()

            # ── les graines: drag each seed into the pot of its colour ──
            spec = open_game('game.motor-drag', 3)
            board = page.get_by_test_id('drag-board')
            board.wait_for(timeout=10000)
            box = board.bounding_box()
            to_screen = lambda x, y: (box['x'] + x / 1000 * box['width'], box['y'] + y / 600 * box['height'])
            shot('drag-3')
            for seed in spec['seeds']:
                pot = next(p for p in spec['pots'] if p['color'] == seed['color'])
                page.mouse.move(*to_screen(seed['x'], seed['y']))
                page.mouse.down()
                page.mouse.move(*to_screen(pot['x'], pot['y']), steps=8)
                page.mouse.up()
                page.wait_for_timeout(150)
            page.locator('.panel.result.correct').wait_for(timeout=10000)
            back_home()

            # ── le tambour: taps scheduled in the page on the beats ──
            spec = open_game('game.motor-rhythm', 1)
            page.get_by_test_id('play-ready').wait_for(timeout=10000)
            page.evaluate("""(beats) => {
              document.querySelector('[data-testid="play-ready"]').click();
              for (const b of beats) setTimeout(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' })), b + 40);
            }""", spec['beats'])
            page.get_by_test_id('rhythm-drum').wait_for(timeout=5000)
            shot('rhythm-1')
            page.locator('.panel.result.correct').wait_for(timeout=20000)
            back_home()

            # ── the parents' report lists the new skills with their own names ──
            report = page.request.get(f'http://127.0.0.1:{PORT}/api/skill-report', headers={'x-melina-client': '1', 'x-melina-profile': 'local-profile'})
            if report.ok:
                skills = {line['skillId'] for line in report.json()['lines']}
                assert {'logic.patterns', 'motor.tracing', 'logic.coding'} <= skills, skills

            # ── «Pause-mouvement»: three movement cards, nothing sent to the server, back to the garden ──
            page.get_by_test_id('move-break').wait_for(timeout=10000)
            posts = []
            page.on('request', lambda request: posts.append(request.url) if request.method != 'GET' else None)
            page.get_by_test_id('move-break').click()
            for step in range(3):
                card = page.get_by_test_id('move-card')
                card.wait_for(timeout=5000)
                assert f'Mouvement {step + 1} sur 3' in card.inner_text(), card.inner_text()
                bad = page.evaluate(ON_STAGE)
                assert not bad, ('move break', bad)
                page.get_by_test_id('move-done').click()
            page.get_by_test_id('move-home').click()
            page.locator('[data-game="game.logic-patterns"]').wait_for(timeout=10000)
            assert not posts, ('the movement break sent something', posts)
            # «Mon jardin» counts the days with an answer (one today), never a streak
            days = page.get_by_test_id('garden-days')
            days.wait_for(timeout=5000)
            assert '1 jour au jardin' in days.inner_text().replace(' ', ' '), days.inner_text()
            assert not page.get_by_test_id('home-rest').count(), 'the rest suggestion came too early'

            # ── the home at narrow widths: nothing wider than the window (the break button wraps under «Jeux») ──
            for width, height in [(390, 844), (320, 690)]:
                page.set_viewport_size({'width': width, 'height': height})
                page.wait_for_timeout(300)
                wide = page.evaluate("""() => { const home = document.querySelector('.garden-home');
                  return { overflow: home.scrollWidth > home.clientWidth, culprits: [...home.querySelectorAll('*')]
                    .filter(el => el.getBoundingClientRect().right > innerWidth + 1).slice(0, 6)
                    .map(el => `${el.tagName}.${el.className}`) }; }""")
                assert not wide['overflow'], (width, wide)
            page.set_viewport_size({'width': 1280, 'height': 720})

            # ── the 2e cycle workshops are on Melina's home (2e année) as a «défi 3e–4e année» ──
            labels = page.evaluate("""() => Object.fromEntries([...document.querySelectorAll('.card-game')]
              .filter(c => /multiply|divide|big-numbers|decimals|equivalent-fractions|tenses/.test(c.dataset.game))
              .map(c => [c.dataset.game, c.querySelector('.card-subject')?.textContent]))""")
            assert len(labels) == 6 and all(label.endswith('· défi 3e–4e année') for label in labels.values()), labels

            assert not errors, errors
            browser.close()
        print('PASS: 5 reasoning games (levels 1, 4 and 8), the ladybug, stop or go, tracing, dragging and the drum played to their result; '
              'the movement break; the home at 390 and 320 px; the 6 cycle 2 workshops on a 2e année home')
    finally:
        plat.stop_process(server)
        shutil.rmtree(data_dir, ignore_errors=True)


if __name__ == '__main__':
    main()
