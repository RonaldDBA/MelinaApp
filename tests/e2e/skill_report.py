"""Quiet browser check of the per-skill report a parent opens from «Qui joue ?» → «Progrès».

A family adds a fictional child of 3 with a month of birth, the child answers first-game rounds on two days (the
first day is moved back in the temporary database), and the parent reads the report with the PIN: mastered level,
«X fois sur Y», the age comparison in words, the «not an IQ test» header and the CLSC footer, with no overflow on a
phone or a computer. Temporary database only (never `data\\`), headless and muted through `_platform.py`.
Screenshots go to tests/e2e/output/skill-report-*.png.
"""
import json
import os
import socket
import sqlite3
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
import _platform as plat

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'tests' / 'e2e' / 'output'
PIN = '681402'
FORBIDDEN = ('surdoué', 'retard', 'percentile', 'en dessous de la moyenne', 'quotient')


def answer_of(folder: Path, assignment: str) -> str:
    con = sqlite3.connect(str(folder / 'melina.db'))
    try:
        snapshot = json.loads(con.execute('SELECT snapshot_json FROM assignments WHERE id = ?', (assignment,)).fetchone()[0])
    finally:
        con.close()
    expected = snapshot['expected']
    return str(expected['value']) if expected['type'] in ('number', 'word') else expected['display']


def exercise(base: str, folder: Path):
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = plat.launch_browser(pw)
        context = browser.new_context(viewport={'width': 1280, 'height': 800})
        page = context.new_page()
        page.set_default_timeout(10000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        button = lambda name: page.get_by_role('button', name=name, exact=True)
        label = page.get_by_label
        client = {'x-melina-client': '1'}

        # administrator and family access through the API (the screens for these are covered by family.py)
        made = page.request.post(base + '/api/auth/setup', headers=client, data={
            'username': 'owner', 'password': 'test-owner-password-e2e', 'passwordConfirm': 'test-owner-password-e2e'})
        assert made.ok, made.text()
        made = page.request.post(base + '/api/admin/families', headers=client, data={'username': 'famille', 'pin': PIN, 'pinConfirm': PIN})
        assert made.status == 201, made.text()
        page.request.post(base + '/api/auth/logout', headers=client, data={})
        context.clear_cookies()

        page.goto(base)
        label('Nom d’utilisateur').fill('famille')
        label('NIP à 6 chiffres').fill(PIN)
        button('Entrer').click()

        # 1. the parent adds a child with a month of birth (optional field)
        button('Ajouter un enfant').click()
        label('Prénom').fill('Ana')
        label('Âge', exact=True).select_option('3')
        label('Mois de naissance').fill('2023-03')
        label('Année scolaire', exact=True).select_option('0')
        label('Je confirme cet âge').check()
        label('NIP du parent').fill(PIN)
        button('Enregistrer').click()
        expect(button('Ana')).to_be_visible()
        card = page.locator('.family-cards article').filter(has=button('Ana'))
        card.get_by_role('button', name='Modifier').click()
        assert label('Mois de naissance').input_value() == '2023-03', 'the month of birth is kept'
        button('Retour aux profils').click()
        print('  ✔ «Ajouter un enfant» keeps the optional month of birth')

        # 2. Ana answers «Les formes du jardin» right until she has six rounds at the top level, three of them yesterday
        children = page.request.get(base + '/api/family/children', headers=client).json()
        ana = next(child for child in children if child['name'] == 'Ana')
        as_ana = {**client, 'x-melina-profile': ana['id']}
        played = []
        top = []
        while len(top) < 6:
            assert len(played) < 30, f'the game never reached level 3: {len(played)} rounds'
            round_ = page.request.post(base + '/api/game-rounds', headers=as_ana, data={'gameId': 'game.preschool-shapes'})
            assert round_.ok, round_.text()
            round_id = round_.json()['id']
            done = page.request.post(base + f'/api/game-rounds/{round_id}/answer', headers=as_ana, data={'answer': answer_of(folder, round_id)})
            assert done.ok and done.json()['round']['outcome']['result'] == 'correct', done.text()
            played.append(round_id)
            if round_.json()['exercise']['difficulty'] == 3:
                top.append(round_id)
        con = sqlite3.connect(str(folder / 'melina.db'))
        early = played[:played.index(top[3])]  # everything before the last three top-level rounds happened yesterday
        con.executemany("UPDATE attempts SET created_at = strftime('%Y-%m-%dT%H:%M:%fZ', created_at, '-1 day') WHERE assignment_id = ?",
                        [(round_id,) for round_id in early])
        con.commit()
        con.close()
        print(f'  ✔ {len(played)} rounds played, {len(top)} at level 3, {len(early)} moved to yesterday')

        # 3. the parent opens «Progrès» with the PIN
        for width, height, tag in [(1280, 800, 'computer'), (390, 844, 'phone')]:
            page.set_viewport_size({'width': width, 'height': height})
            card.get_by_role('button', name='Progrès').click()
            label('NIP du parent').fill(PIN)
            button('Afficher les progrès').click()
            report = page.get_by_test_id('skill-report')
            expect(report).to_be_visible()
            text = report.inner_text()
            line = page.locator('[data-testid=skill-report-line][data-skill="cognitive.preschool-shapes"]')
            expect(line).to_be_visible()
            line_text = line.inner_text()
            assert 'Ce n’est pas un test de QI' in text and 'CLSC' in text, text
            assert 'Âge utilisé pour les premiers jeux : 3 ans et' in text, text
            assert not any(word in text.lower() for word in FORBIDDEN), text
            assert 'fois sur' in line_text and 'Habituellement réussi' in line_text, line_text
            # level 3 answered alone on two days: mastered, and the levels passed on the way are credited
            assert line.get_attribute('data-comparison') == 'usual', line_text
            assert 'Maîtrisé' in line_text and line_text.count('maîtrisé le') == 3, line_text
            assert 'Dans ce qui est habituel pour son âge' in line_text, line_text
            # nothing wider than the screen
            overflow = page.evaluate("""() => [...document.querySelectorAll('[data-testid=skill-report] *')]
                .filter(el => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1).length""")
            assert overflow == 0, f'{overflow} elements overflow at {width} px'
            page.screenshot(path=str(OUT / f'skill-report-{tag}.png'), full_page=True)
            print(f'  ✔ {tag} ({width} px): «{line_text.splitlines()[0]}» — {line.get_attribute("data-comparison")}, header, footer, no overflow')
            button('Retour aux profils').click()

        # 4. a wrong PIN shows nothing
        page.set_viewport_size({'width': 1280, 'height': 800})
        card.get_by_role('button', name='Progrès').click()
        label('NIP du parent').fill('000000')
        button('Afficher les progrès').click()
        expect(page.locator('.garden-error')).to_be_visible()
        assert page.get_by_test_id('skill-report').count() == 0
        print('  ✔ a wrong PIN shows no report')
        assert not errors, errors
        browser.close()


def main():
    with tempfile.TemporaryDirectory(prefix='melina-skill-report-') as folder:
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
            print('PASS: per-skill report for parents, with the month of birth, on a phone and a computer')
        finally:
            plat.stop_process(server)


if __name__ == '__main__':
    main()
