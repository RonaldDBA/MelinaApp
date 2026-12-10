"""Quiet browser check of the little ones' additions of 09/12/2026 (temporary database, muted headless browser).

A 3-year-old's home: «Stop ou go!» first, the visual timer (a sun that empties, 5 minutes by default) and its gentle
end card that opens the movement break; pictograms beside the instructions; the word of a right answer shown by
syllables; «Qu'est-ce qui a changé?» played to a right answer graded by the server at levels 1, 3, 6 and 10, with one
wrong tap first; the parents' area with the timer's minutes and the «À la maison» cards. Everything on the stage,
console clean.
"""
import json, os, re, subprocess, tempfile, time, urllib.request
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _platform as plat

ROOT = Path(__file__).resolve().parents[2]
PORT = 3018
SHOTS = os.environ.get('MELINA_E2E_SHOTS')  # optional folder for screenshots (review only)

ON_STAGE = """() => {
  const stage = document.querySelector('.stage')?.getBoundingClientRect();
  const out = [];
  for (const el of document.querySelectorAll('.question-card, .change-board, .change-side')) {
    const r = el.getBoundingClientRect();
    if (r.left < stage.left - 2 || r.top < stage.top - 2 || r.right > stage.right + 2 || r.bottom > stage.bottom + 2) out.push(el.className);
  }
  for (const el of document.querySelectorAll('.question-card, .change-side')) {
    if (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) out.push('text overflow: ' + el.textContent);
  }
  return out;
}"""


def change_targets(spec):
    if spec['kind'] == 'remove':
        left = {item['id'] for item in spec['after']}
        gone = next(item for item in spec['before'] if item['id'] not in left)
        return [f"c{gone['sprite']}"]
    before = {item['id']: item for item in spec['before']}
    out = []
    for item in spec['after']:
        old = before.get(item['id'])
        if not old or old['sprite'] != item['sprite'] or old['x'] != item['x'] or old['y'] != item['y'] or bool(old.get('flip')) != bool(item.get('flip')):
            out.append(item['id'])
    return out


def main():
    from playwright.sync_api import sync_playwright

    data_dir = tempfile.mkdtemp(prefix='melina-little-e2e-')
    env = dict(os.environ, PORT=str(PORT), DATA_DIR=data_dir, PACKS_DIR=os.path.join(data_dir, 'packs'), MELINA_SKIP_ENV_FILE='1', IMAGE_PROVIDER='mock', ANTHROPIC_API_KEY='', MELINA_NODE=str(ROOT / 'runtime' / 'node.exe'))
    server = subprocess.Popen([plat.node_exe(), '--disable-warning=ExperimentalWarning', str(ROOT / 'apps' / 'server' / 'dist' / 'server.mjs')], cwd=tempfile.gettempdir(), env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, **plat.popen_kwargs())
    base = f'http://127.0.0.1:{PORT}'
    try:
        for _ in range(60):
            try:
                with urllib.request.urlopen(f'{base}/api/auth/status', timeout=1) as response:
                    assert json.load(response)['app'] == 'melina'
                break
            except Exception:
                time.sleep(.25)
        else:
            raise RuntimeError('server did not start')

        with sync_playwright() as pw:
            browser = plat.launch_browser(pw)
            page = browser.new_page(viewport={'width': 1280, 'height': 720})
            page.set_default_timeout(10000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' and 'favicon' not in msg.text else None)
            page.goto(f'{base}/admin')
            page.get_by_test_id('admin-setup').wait_for()
            page.get_by_label('Nom d’utilisateur').fill('admin')
            page.get_by_label('Mot de passe', exact=True).fill('test-admin-password-123')
            page.get_by_label('Confirmer le mot de passe').fill('test-admin-password-123')
            page.get_by_role('button', name='Créer le compte admin').click()
            page.get_by_test_id('admin-dashboard').wait_for()
            made = page.request.post(f'{base}/api/admin/students', headers={'x-melina-client': '1'},
                                     data={'name': 'Théo', 'age': 3, 'ageConfirmed': True, 'username': 'theo', 'pin': '271828'})
            assert made.ok, made.text()
            little_id = next(p['id'] for p in page.request.get(f'{base}/api/profiles', headers={'x-melina-client': '1'}).json() if p['name'] == 'Théo')
            page.reload()
            page.locator('.student-admin-card').filter(has_text='Théo').get_by_role('button', name='Entrer dans son jardin').click()
            page.locator('.card-game').first.wait_for()

            def shot(name):
                if SHOTS:
                    page.screenshot(path=os.path.join(SHOTS, f'{name}.png'))

            # ── the little ones' home: «Stop ou go!» first, the new game's card with its picture ──
            assert page.locator('.garden-home-little').count() == 1
            first = page.locator('.little-game-grid .card-game').first.get_attribute('data-game')
            assert first == 'game.motor-stop-go', first
            assert page.locator('[data-game="game.logic-change"] .card-art-tile[data-sheet="find"]').count() == 1

            # ── the visual timer: 5 minutes by default, then the gentle end card that opens the movement break ──
            timer = page.get_by_test_id('focus-timer')
            timer.wait_for()
            assert 'il reste 5 minutes' in timer.get_attribute('aria-label'), timer.get_attribute('aria-label')
            assert 290 <= int(timer.get_attribute('data-seconds-left')) <= 300
            assert timer.evaluate('el => getComputedStyle(el).pointerEvents') == 'none'
            shot('home-timer')
            page.evaluate("id => sessionStorage.setItem('melina.focus.start.' + id, String(Date.now() - 5 * 60_000 - 1000))", little_id)
            page.reload()
            page.locator('.student-admin-card, .card-game').first.wait_for()
            if page.locator('.student-admin-card').count():
                page.locator('.student-admin-card').filter(has_text='Théo').get_by_role('button', name='Entrer dans son jardin').click()
            page.get_by_test_id('focus-done').wait_for()
            on_top = page.get_by_test_id('focus-done').evaluate("el => { const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 12); return el.contains(hit); }")
            assert on_top, 'the end card of the timer is hidden behind the home'
            assert page.get_by_test_id('focus-timer').get_attribute('data-done') == 'true'
            page.wait_for_timeout(700)  # the card rises in
            shot('timer-done')
            page.get_by_test_id('focus-done').get_by_role('button', name='Bouger').click()
            page.get_by_test_id('move-card').wait_for()
            assert page.get_by_test_id('focus-done').count() == 0
            while page.get_by_test_id('move-done').count():
                page.get_by_test_id('move-done').click()
            page.get_by_test_id('move-home').click()
            page.locator('.card-game').first.wait_for()

            def open_game(game, skill=None, level=None):
                if skill:
                    r = page.request.patch(f'{base}/api/settings', headers={'x-melina-client': '1', 'x-melina-profile': little_id},
                                           data={'parent.nextChoice': {'skillId': skill, 'difficulty': level}})
                    assert r.ok, r.text()
                with page.expect_response(lambda response: response.url.endswith('/api/game-rounds') and response.request.method == 'POST') as started:
                    page.locator(f'[data-game="{game}"]').click()
                data = started.value.json()
                if level:
                    assert data['exercise']['difficulty'] == level, (game, data['exercise']['difficulty'])
                return data

            def home():
                page.get_by_role('button', name='Retour à l’accueil').click()
                page.locator('.card-game').first.wait_for(state='attached')

            # ── pictograms on a play game's instruction: touch, and wait («pas les fleurs») ──
            open_game('game.motor-stop-go', 'motor.stop-go', 2)  # «Touche les grenouilles. Ne touche pas les fleurs!»
            pictos = page.locator('.play-prompt .pictograms')
            pictos.wait_for()
            assert pictos.get_attribute('data-pictograms') == 'touch wait', pictos.get_attribute('data-pictograms')
            assert page.locator('.play-prompt .pictograms img').count() == 2
            shot('stop-go-pictograms')
            home()

            # ── an animal round: pictogram «touch», then the right answer's word by syllables ──
            syllables_seen = []
            for session in range(4):
                open_game('game.preschool-animals')
                while True:
                    page.wait_for_selector('.little-task h2, [data-testid="little-end"]')
                    if page.get_by_test_id('little-end').count():
                        break
                    assert page.locator('.little-task h2 .pictograms').get_attribute('data-pictograms') == 'touch'
                    # «Touche le chat.» → chat
                    sample = re.sub(r'^Touche (le |la |les |l’)', '', page.locator('.little-task h2').inner_text().strip()).rstrip('.')
                    with page.expect_response(lambda response: '/answer' in response.url) as answered:
                        page.locator(f'.little-choices [data-choice="{sample}"]').click()
                    assert answered.value.json()['round']['outcome']['result'] == 'correct'
                    page.locator('.little-result[data-correct="true"]').wait_for()
                    shown = page.get_by_test_id('syllables')
                    if shown.count():
                        parts = shown.locator('span').all_inner_texts()
                        assert ''.join(parts) == sample.replace(' ', ''), (parts, sample)
                        assert len(parts) > 1
                        syllables_seen.append('·'.join(parts))
                        if SHOTS:
                            page.wait_for_timeout(1500)  # the syllables pop in one after the other
                        shot('syllables')
                    page.wait_for_selector('.little-result[data-correct]', state='detached', timeout=15000)
                page.get_by_role('button', name='Retour à l’accueil').click()
                page.locator('.card-game').first.wait_for(state='attached')
                if syllables_seen:
                    break
            assert syllables_seen, 'no word of two syllables or more in four sessions'

            # ── «Qu'est-ce qui a changé?»: look, «Prêt!», Lila closes her eyes, one wrong tap, then the change ──
            # (a wrong tap first: still right, but with help, so no level-up; the next round comes by itself)
            page.evaluate("localStorage.setItem('melina.autoNext', '1')")
            kinds = []
            for level in (1, 3, 6, 10):
                spec = open_game('game.logic-change', 'logic.change', level)['exercise']['game']
                board = page.get_by_test_id('change-board')
                board.wait_for()
                assert board.get_attribute('data-phase') == 'look'
                assert page.locator('.change-item').count() == len(spec['before'])
                assert not page.evaluate(ON_STAGE), page.evaluate(ON_STAGE)
                shot(f'change-{level}-look')
                page.get_by_test_id('change-ready').click()
                assert page.get_by_test_id('change-side').get_attribute('data-phase') == 'hide'
                page.wait_for_selector('[data-testid="change-board"][data-phase="find"]', timeout=6000)
                page.wait_for_timeout(800)
                assert page.locator('.change-item').count() == len(spec['after'])
                assert spec['prompt'] in page.locator('.guide, [class*=guide]').first.inner_text(), 'the guide still says to look'
                right = change_targets(spec)
                if spec['kind'] == 'remove':
                    wrong = next(c for c in spec['choices'] if f'c{c}' not in right)
                    page.locator(f'.change-choice[data-choice="c{wrong}"]').click()
                    shot(f'change-{level}-find')
                    with page.expect_response(lambda response: '/answer' in response.url) as answered:
                        page.locator(f'.change-choice[data-choice="{right[0]}"]').click()
                else:
                    wrong = next(item['id'] for item in spec['after'] if item['id'] not in right)
                    page.locator(f'.change-item[data-item="{wrong}"]').click()
                    shot(f'change-{level}-find')
                    with page.expect_response(lambda response: '/answer' in response.url) as answered:
                        page.locator(f'.change-item[data-item="{right[0]}"]').click()
                outcome = answered.value.json()['round']['outcome']
                assert outcome['result'] == 'correct', (level, spec['kind'], outcome)
                assert outcome['help'] == 'hint' and outcome['stars'] == 2, ('a wrong tap is not a first try', outcome)
                page.locator('.panel.result.correct').wait_for()
                assert page.locator('.panel.result [data-next][data-auto]').count() == 1, 'no auto-advance after a right answer'
                kinds.append(spec['kind'])
                if level == 10:
                    # nobody presses «Continuer»: the next round opens by itself after a few seconds
                    started = time.monotonic()
                    page.wait_for_selector('[data-testid="change-board"][data-phase="look"]', timeout=12000)
                    waited = time.monotonic() - started
                    assert 1.5 < waited < 11, waited
                    assert page.locator('.panel.result').count() == 0
                home()

            # ── the parents' area: the timer's minutes and the «À la maison» cards for a little one ──
            page.get_by_role('button', name=re.compile('Espace parents')).last.click()
            q = page.get_by_text(re.compile(r'Combien font \d × \d')).inner_text()
            a, b = map(int, re.findall(r'(\d) × (\d)', q)[0])
            page.get_by_label('Réponse', exact=True).fill(str(a * b))
            page.get_by_role('button', name='Entrer').click()
            page.get_by_role('button', name=re.compile('Tableau de bord')).click()
            select = page.get_by_test_id('focus-minutes')
            select.wait_for()
            assert select.input_value() == '5'
            assert page.get_by_test_id('home-activities').locator('article').count() == 5
            shot('parents')
            select.select_option('10')
            page.wait_for_timeout(500)
            health = page.request.get(f'{base}/api/health', headers={'x-melina-client': '1', 'x-melina-profile': little_id}).json()
            assert health['focusMinutes'] == 10, health
            page.get_by_role('button', name=re.compile('Fermer|Retour au jeu|Quitter')).first.click()
            timer = page.get_by_test_id('focus-timer')
            timer.wait_for()
            page.wait_for_function("() => document.querySelector('[data-testid=focus-timer]')?.getAttribute('aria-label').includes('il reste 10 minutes')", timeout=3000)
            assert page.get_by_test_id('focus-done').count() == 0

            assert not errors, errors
            browser.close()
        print(f"PASS: the little ones' home (Stop ou go! first, a 5-minute sun timer that ends on a movement break), pictograms, syllables ({', '.join(syllables_seen)}), Qu'est-ce qui a changé? at levels 1, 3, 6 and 10 ({', '.join(kinds)}) graded right with help after a wrong tap, the next round opening by itself, the parents' timer and «À la maison» cards")
    finally:
        server.terminate()
        try:
            server.wait(timeout=10)
        except Exception:
            server.kill()


if __name__ == '__main__':
    main()
