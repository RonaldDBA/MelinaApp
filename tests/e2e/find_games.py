"""Quiet browser check of «Le casse-tête du jardin» and «Cherche et trouve» (temporary database, muted headless browser).

Each game is played to its result with real pointer gestures at a low, a middle and the top level, with one wrong move
first: the server must grade the round right, everything must stay on the 1920 x 1080 stage, and the console must
stay clean.
"""
import json, os, shutil, subprocess, tempfile, time, urllib.request
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _platform as plat

ROOT = Path(__file__).resolve().parents[2]
PORT = 3017
SHOTS = os.environ.get('MELINA_E2E_SHOTS')  # optional folder for screenshots (review only)
SKILL = {'game.logic-puzzle': 'logic.puzzle', 'game.logic-seek': 'logic.seek'}

ON_STAGE = """() => {
  const stage = document.querySelector('.stage-inner, .stage')?.getBoundingClientRect();
  const out = [];
  for (const el of document.querySelectorAll('.question-card, .puzzle-board, .seek-board, .seek-list')) {
    const r = el.getBoundingClientRect();
    if (r.left < stage.left - 2 || r.top < stage.top - 2 || r.right > stage.right + 2 || r.bottom > stage.bottom + 2) out.push(el.className.baseVal ?? el.className);
  }
  for (const el of document.querySelectorAll('.question-card, .seek-list')) {
    if (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) out.push('text overflow: ' + el.textContent);
  }
  return out;
}"""

# board point (1000 x 600) where the given animal is the one on top: tries a grid over its box, front animals first
VISIBLE_POINT = """async ([items, id]) => {
  const img = new Image(); img.src = '/art/seek/sprites.webp'; await img.decode();
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0); const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const solid = (it, x, y) => { let u = (x - (it.x - it.size / 2)) / it.size; const v = (y - (it.y - it.size)) / it.size;
    if (u < 0 || u > 1 || v < 0 || v > 1) return false; if (it.flip) u = 1 - u;
    const px = Math.floor((it.sprite % 8) * 256 + u * 255), py = Math.floor(Math.floor(it.sprite / 8) * 256 + v * 255);
    return data[(py * c.width + px) * 4 + 3] > 60; };
  const me = items.find((i) => i.id === id);
  for (let gy = 0.9; gy > 0.1; gy -= 0.08) for (let gx = 0.5, k = 0; k < 9; k++, gx = 0.5 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.09) {
    const x = me.x - me.size / 2 + gx * me.size, y = me.y - me.size + gy * me.size;
    const top = [...items].reverse().find((it) => solid(it, x, y));
    if (top && top.id === id) return [x, y];
  }
  throw new Error('no visible point for ' + id);
}"""


def main():
    from playwright.sync_api import sync_playwright

    data_dir = tempfile.mkdtemp(prefix='melina-find-e2e-')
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
            assert page.request.patch(f'http://127.0.0.1:{PORT}/api/profiles/local-profile', headers={'x-melina-client': '1'}, data={'grade': 2}).ok
            page.reload()
            page.locator('.student-admin-card').filter(has_text='Melina').get_by_role('button', name='Entrer dans son jardin').click()
            page.locator('[data-game="game.logic-puzzle"]').wait_for(timeout=10000)
            assert page.locator('[data-game="game.logic-puzzle"] .card-subject').inner_text().startswith('Logique')
            assert page.locator('[data-game="game.logic-seek"] .card-art-tile').count() == 1

            def open_game(game, level):
                r = page.request.patch(f'http://127.0.0.1:{PORT}/api/settings', headers={'x-melina-client': '1', 'x-melina-profile': 'local-profile'},
                                       data={'parent.nextChoice': {'skillId': SKILL[game], 'difficulty': level}})
                assert r.ok, r.text()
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
                page.locator('[data-game="game.logic-puzzle"]').wait_for(state='attached', timeout=10000)

            # ── the puzzle: one piece dropped on a wrong spot stays loose, then every piece snaps into its own cell ──
            for level, pieces in ((1, 2), (4, 9), (10, 48)):
                spec = open_game('game.logic-puzzle', level)
                board = page.get_by_test_id('puzzle-board')
                board.wait_for(timeout=10000)
                page.wait_for_timeout(400)
                assert spec['columns'] * spec['rows'] == pieces and page.locator('.puzzle-piece').count() == pieces, level
                assert board.get_attribute('data-guide') == spec['guide']
                bad = page.evaluate(ON_STAGE)
                assert not bad, (level, bad)
                shot(f'puzzle-{level}')
                box = board.bounding_box()
                w, h = 600 / spec['columns'], 400 / spec['rows']
                to_screen = lambda x, y: (box['x'] + x * box['width'] / 1000, box['y'] + y * box['height'] / 600)

                def move(piece, cell):
                    t = page.locator(f'.puzzle-piece[data-piece="{piece}"]').get_attribute('transform')
                    tx, ty = [float(v) for v in t[len('translate('):-1].split()]
                    page.mouse.move(*to_screen(tx + w / 2, ty + h / 2))
                    page.mouse.down()
                    page.mouse.move(*to_screen(30 + (cell % spec['columns']) * w + w / 2, 100 + (cell // spec['columns']) * h + h / 2), steps=3)
                    page.mouse.up()

                # always the piece on top of the pile (drawn last), as a child would
                top = lambda: int(page.locator('.puzzle-piece[data-placed=false]').last.get_attribute('data-piece'))
                first = top()
                move(first, (first + 1) % pieces)
                assert page.locator(f'.puzzle-piece[data-piece="{first}"]').get_attribute('data-placed') == 'false', 'a wrong drop snapped'
                while page.locator('.puzzle-piece[data-placed=false]').count():
                    piece = top()
                    move(piece, piece)
                    assert page.locator(f'.puzzle-piece[data-piece="{piece}"]').get_attribute('data-placed') == 'true', (level, piece)
                page.locator('.panel.result.correct').wait_for(timeout=10000)
                shot(f'puzzle-{level}-done')
                back_home()

            # ── cherche et trouve: one wrong animal, then each one on the list, tapped on its visible part ──
            for level, crowd, wanted in ((1, 5, 1), (6, 36, 3), (10, 110, 5)):
                spec = open_game('game.logic-seek', level)
                board = page.get_by_test_id('seek-board')
                board.wait_for(timeout=10000)
                page.wait_for_timeout(600)
                assert len(spec['items']) == crowd and len(spec['targets']) == wanted and page.locator('.seek-item').count() == crowd, level
                assert page.locator('.seek-list li').count() == wanted
                bad = page.evaluate(ON_STAGE)
                assert not bad, (level, bad)
                shot(f'seek-{level}')
                box = board.bounding_box()
                to_screen = lambda x, y: (box['x'] + x * box['width'] / 1000, box['y'] + y * box['height'] / 600)
                targets = {t['id'] for t in spec['targets']}
                other = next(i for i in reversed(spec['items']) if i['id'] not in targets)

                def tap(item_id):
                    # a point where this animal is the one drawn on top (same transparency test as the game)
                    x, y = page.evaluate(VISIBLE_POINT, [spec['items'], item_id])
                    page.mouse.click(*to_screen(x, y))

                tap(other['id'])
                assert board.get_attribute('data-found') == '0'
                for n, t in enumerate(spec['targets']):
                    tap(t['id'])
                    page.wait_for_timeout(120)
                    assert board.get_attribute('data-found') == str(n + 1), (level, t['name'])
                page.locator('.panel.result.correct').wait_for(timeout=10000)
                shot(f'seek-{level}-done')
                back_home()

            assert not errors, errors
            browser.close()
        print('PASS: Le casse-tête du jardin (2, 9 and 48 pieces) and Cherche et trouve (levels 1, 6 and 10) played to a right answer graded by the server')
    finally:
        plat.stop_process(server)
        shutil.rmtree(data_dir, ignore_errors=True)


if __name__ == '__main__':
    main()
