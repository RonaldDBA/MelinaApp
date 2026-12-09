"""Quiet browser check for the memory game, using only a temporary database."""
import json, os, shutil, subprocess, tempfile, time, urllib.request
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _platform as plat

ROOT = Path(__file__).resolve().parents[2]
PORT = 3011


def main():
    from playwright.sync_api import sync_playwright

    data_dir = tempfile.mkdtemp(prefix='melina-memory-e2e-')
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
            page.locator('[data-game="game.garden-pairs"]').wait_for(timeout=10000)
            home = page.evaluate("""() => { const cards=[...document.querySelectorAll('.card-game')]; const paper=document.querySelector('.paper'); const b=cards.find(x=>x.dataset.game==='game.garden-pairs').getBoundingClientRect(); const p=paper?.getBoundingClientRect(); return {coreCount:cards.filter(card=>!/-workshop-|^game\.(logic|motor)-/.test(card.dataset.game)).length, gameBottom:b.bottom, paperTop:p?.top}; }""")
            assert home['coreCount'] == 12, home
            assert home['paperTop'] is None or home['gameBottom'] <= home['paperTop'] + 1, home

            settings = page.request.patch(f'http://127.0.0.1:{PORT}/api/settings',
                                          headers={'x-melina-client': '1', 'x-melina-profile': 'local-profile'},
                                          data={'parent.nextChoice': {'skillId': 'cognitive.visual-memory', 'difficulty': 2}})
            assert settings.ok, settings.text()
            with page.expect_response(lambda response: response.url.endswith('/api/game-rounds')) as started:
                page.locator('[data-game="game.garden-pairs"]').click()
            page.locator('[data-testid="memory-board"]').wait_for(timeout=10000)
            cards = page.locator('[data-testid="memory-card"]')
            count = cards.count()
            assert count == 6, f'expected level 2 (6 cards), found {count}'
            spec = started.value.json()['exercise']['game']
            labels = {card['id']: card['label'] for card in spec['cards']}
            groups = {}
            for i in range(count):
                label = labels[cards.nth(i).get_attribute('data-card-id')]
                groups.setdefault(label, []).append(i)
            pairs = list(groups.values())
            assert len(pairs) == 3 and all(len(pair) == 2 for pair in pairs), groups

            page.evaluate("""() => {
                window.cardSpeech = [];
                window.SpeechSynthesisUtterance = class extends EventTarget {
                    constructor(text) { super(); this.text = text; }
                };
                speechSynthesis.getVoices = () => [{ lang: 'fr-CA', name: 'Test French', localService: true }];
                speechSynthesis.dispatchEvent(new Event('voiceschanged'));
                speechSynthesis.speak = (utterance) => {
                    window.cardSpeech.push([utterance.text, utterance.lang]);
                    setTimeout(() => utterance.dispatchEvent(new Event('end')), 60);
                };
            }""")
            spoken = []
            for turn in range(4):
                if turn == 1:
                    assert page.evaluate('window.cardSpeech') == [], 'Muted cards must stay silent'
                    page.get_by_role('button', name='Activer le son').click()
                cards.nth(pairs[0][0]).click()
                cards.nth(pairs[1][0]).click()
                if turn > 0:
                    spoken.extend([labels[cards.nth(i).get_attribute('data-card-id')], 'fr-CA'] for i in (pairs[0][0], pairs[1][0]))
                assert cards.nth(pairs[0][0]).get_attribute('data-state') == 'revealed'
                cards.nth(pairs[0][0]).and_(page.locator('[data-state="face-down"]')).wait_for()

            order = [cards.nth(i).get_attribute('data-card-id') for i in range(count)]
            for i in [*pairs[0], pairs[1][0]]:
                cards.nth(i).click()
                spoken.append([labels[order[i]], 'fr-CA'])
            page.get_by_role('button', name='Retour à l’accueil').click()
            page.locator('[data-game="game.garden-pairs"]').click()
            page.get_by_test_id('memory-board').wait_for()
            assert [cards.nth(i).get_attribute('data-card-id') for i in range(count)] == order
            assert cards.nth(pairs[0][0]).get_attribute('data-state') == 'matched'
            assert cards.nth(pairs[0][1]).get_attribute('data-state') == 'matched'
            assert cards.nth(pairs[1][0]).get_attribute('data-state') == 'revealed'
            for i in [pairs[1][1], *pairs[2]]:
                cards.nth(i).click()
                spoken.append([labels[order[i]], 'fr-CA'])
            page.locator('.game[data-phase="result"]').wait_for(timeout=10000)
            assert 'Toutes les paires' in page.locator('.memory-result').inner_text()
            assert [entry for entry in page.evaluate('window.cardSpeech') if entry[0] in labels.values()] == spoken

            home_button = page.get_by_role('button', name='Retour à l’accueil')
            home_button.click()
            apples = page.locator('[data-game="game.apple-crates"]')
            apples.click()
            fruit = page.locator('[data-fruit="0"]')
            fruit.wait_for()
            page.keyboard.press('Space')
            assert fruit.get_attribute('data-gone') == '1'
            home_button.click()
            apples.click()
            fruit.wait_for(state='attached')
            assert fruit.get_attribute('data-gone') == '1'
            home_button.click()
            train = page.locator('[data-game="game.number-train"]')
            train.click()
            page.get_by_test_id('answer').wait_for()
            page.keyboard.press('2')
            home_button.click()
            train.click()
            assert page.get_by_test_id('answer').inner_text() == '2'
            assert not errors, errors
            browser.close()
        print('PASS: memory board, packed fruit and typed train answer restored after leaving')
    finally:
        plat.stop_process(server)
        shutil.rmtree(data_dir, ignore_errors=True)


if __name__ == '__main__':
    main()
