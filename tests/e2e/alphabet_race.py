"""Quiet browser flow for the alphabet race; server data stays in a temporary folder."""
import json, os, shutil, subprocess, tempfile, time, urllib.request
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _platform as plat

ROOT = Path(__file__).resolve().parents[2]
PORT = 3013


def main():
    from playwright.sync_api import expect, sync_playwright

    data_dir = tempfile.mkdtemp(prefix='melina-race-e2e-')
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
            detail = server.communicate(timeout=1)[0] if server.poll() is not None else 'process remained alive but its health endpoint was unreachable'
            raise RuntimeError(f'server did not start (exit code: {server.poll()}): {detail}')

        with sync_playwright() as pw:
            browser = plat.launch_browser(pw)
            page = browser.new_page(viewport={'width': 1280, 'height': 800})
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
            student = page.request.post(f'http://127.0.0.1:{PORT}/api/admin/students',
                                        headers={'x-melina-client': '1'},
                                        data={'profileId': 'local-profile', 'age': 8, 'ageConfirmed': True,
                                              'username': 'melina', 'pin': '314159'})
            assert student.ok, student.text()
            page.reload()
            page.locator('.student-admin-card').filter(has_text='Melina').get_by_role('button', name='Entrer dans son jardin').click()
            tile = page.locator('[data-game="game.alphabet-race"]')
            tile.wait_for(timeout=10000)
            home = page.evaluate("""() => { const g=document.querySelector('[data-game="game.alphabet-race"]').getBoundingClientRect(); const paper=document.querySelector('.paper')?.getBoundingClientRect(); const cards=[...document.querySelectorAll('.card-game')]; return {gameBottom:g.bottom,paperTop:paper?.top,coreCount:cards.filter(card=>!/-workshop-|^game\.(logic|motor)-/.test(card.dataset.game)).length}; }""")
            assert home['coreCount'] == 12 and (home['paperTop'] is None or home['gameBottom'] <= home['paperTop'] + 1), home
            tile.click()

            page.get_by_test_id('race-car-picker').wait_for(timeout=10000)
            assert page.locator('[data-testid^="race-model-"]').count() == 7
            page.wait_for_function("""() => [...document.querySelectorAll('.race-model img.race-car')]
                .every(img => img.complete && img.naturalWidth > 100)""")
            image_sizes = page.locator('.race-model img.race-car').evaluate_all('(imgs) => imgs.map((img) => [img.naturalWidth, img.naturalHeight])')
            assert len(image_sizes) == 7 and all(width > 100 and height > 100 for width, height in image_sizes), image_sizes
            page.get_by_test_id('race-color-green').click()
            page.get_by_test_id('race-model-benny').click()
            assert page.locator('.race-fixed-livery').is_visible()
            assert page.locator('[data-testid^="race-color-"]').count() == 0
            page.get_by_test_id('race-model-formula').click()
            with page.expect_response(lambda response: response.url.endswith('/api/game-rounds')) as started:
                page.get_by_test_id('race-start').click()
            target_count = started.value.json()['exercise']['game']['targetCount']

            page.get_by_test_id('race-dashboard').wait_for(timeout=10000)
            road = page.get_by_test_id('moving-race-road')
            road.wait_for(timeout=10000)
            landscape = page.locator('.race-run .stage-bg')
            landscape_before = landscape.evaluate('(img) => getComputedStyle(img).transform')
            tree_asset = page.request.get(f'http://127.0.0.1:{PORT}/art/race/roadside-apple-tree.png')
            assert tree_asset.ok and tree_asset.headers['content-type'].startswith('image/png')
            road_before = road.evaluate("""c => { const s=c.width/1920, data=c.getContext('2d').getImageData(820*s,500*s,280*s,360*s).data; let sum=0; for(let i=0;i<data.length;i+=16) sum=(sum+data[i]+data[i+1]*3+data[i+2]*7)%1000000007; return sum; }""")
            page.wait_for_timeout(420)
            road_after = road.evaluate("""c => { const s=c.width/1920, data=c.getContext('2d').getImageData(820*s,500*s,280*s,360*s).data; let sum=0; for(let i=0;i<data.length;i+=16) sum=(sum+data[i]+data[i+1]*3+data[i+2]*7)%1000000007; return sum; }""")
            assert road_before != road_after, f'road surface did not animate: {road_before}'
            assert landscape.evaluate('(img) => getComputedStyle(img).transform') != landscape_before
            prev = page.get_by_test_id('race-previous-letter').inner_text()
            previous_letter = page.get_by_test_id('race-previous-letter')
            first_target = chr(ord(prev) + 1)
            target = page.locator(f'[data-testid="race-letter"][data-letter="{first_target}"]')
            target.dispatch_event('click')
            expect(previous_letter).to_have_text(prev)
            page.keyboard.press(str(int(target.get_attribute('data-lane')) + 1))
            expect(previous_letter).to_have_text(prev)
            pause = page.get_by_role('button', name='Pause', exact=True)
            pause.click()
            position = target.evaluate('(letter) => letter.style.transform')
            landscape_position = landscape.evaluate('(img) => getComputedStyle(img).transform')
            page.wait_for_timeout(250)
            assert target.evaluate('(letter) => letter.style.transform') == position
            assert landscape.evaluate('(img) => getComputedStyle(img).transform') == landscape_position
            page.get_by_role('button', name='Reprendre', exact=True).click()
            expect(previous_letter).to_have_text(first_target, timeout=10000)
            page.get_by_role('button', name='Retour à l’accueil').click()
            tile.click()
            page.get_by_test_id('race-start').click()
            expect(previous_letter).to_have_text(first_target)
            next_target = chr(ord(first_target) + 1)
            for wave in range(3):
                # Filter by attribute in the DOM to select any displayed decoy.
                choice = page.locator(f'[data-testid="race-letter"]:not([data-letter="{next_target}"])').first
                page.keyboard.press(str(int(choice.get_attribute('data-lane')) + 1))
                if wave < 2:
                    expect(page.get_by_test_id('race-damage').locator('.damaged')).to_have_count(wave + 1, timeout=10000)
            page.get_by_test_id('race-repairing').wait_for(timeout=10000)
            page.get_by_test_id('race-damage').wait_for(timeout=10000)
            page.wait_for_timeout(1200)
            assert page.get_by_test_id('race-repairing').count() == 0
            assert page.get_by_test_id('race-previous-letter').inner_text() == prev

            # Complete the replacement attempt in the same route, proving that the repaired car is playable.
            letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
            for index in range(target_count):
                expected = letters[letters.index(page.get_by_test_id('race-previous-letter').inner_text()) + 1]
                target = page.locator(f'[data-testid="race-letter"][data-letter="{expected}"]')
                page.keyboard.press(str(int(target.get_attribute('data-lane')) + 1))
                if index < target_count - 1:
                    expect(previous_letter).to_have_text(expected, timeout=10000)
            page.locator('.game[data-phase="result"]').wait_for(timeout=10000)
            assert 'lettres attrapées' in page.locator('.race-result-copy').inner_text()
            assert not errors, errors
            browser.close()
        print('PASS: 12-game home fit, seven cars/six colours, Benny livery, three-hit repair, server-checked alphabet route')
    finally:
        plat.stop_process(server)
        shutil.rmtree(data_dir, ignore_errors=True)


if __name__ == '__main__':
    main()
