#!/usr/bin/env python3
"""Gera assets/character.glb a partir dos arquivos baixados do Mixamo.

uso: python3 tools/convert-character.py <pasta com os FBX>
Precisa do Google Chrome e de internet (o three.js vem do jsDelivr). Depois rode: node build.mjs
"""
import functools
import http.server
import shutil
import subprocess
import sys
import tempfile
import threading
import zipfile
from pathlib import Path

PACK = 'Basic Locomotion Pack.zip'
PACK_FILES = {'idle.fbx': 'idle.fbx', 'walking.fbx': 'walking.fbx', 'jump.fbx': 'jump.fbx'}
LOOSE_FILES = {
    'character.fbx': 'Ch01_nonPBR.fbx',
    'running.fbx': 'Running.fbx',
    'door.fbx': 'Opening Door Inwards.fbx',
    'tread.fbx': 'Treading Water.fbx',
    'swim.fbx': 'Swimming.fbx',
    'up.fbx': 'Ascending Stairs.fbx',
    'sitDown.fbx': 'Stand To Sit.fbx',
    'sit.fbx': 'Sitting.fbx',
    'standUp.fbx': 'Sit To Stand.fbx',
}
TIMEOUT_SECONDS = 300

project = Path(__file__).resolve().parent.parent
result = {}
finished = threading.Event()


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        result[self.path] = self.rfile.read(int(self.headers['Content-Length']))
        self.send_response(200)
        self.end_headers()
        finished.set()

    def log_message(self, *args):
        pass


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    source = Path(sys.argv[1]).expanduser()
    missing = [name for name in [PACK, *LOOSE_FILES.values()] if not (source / name).is_file()]
    if missing:
        sys.exit('Faltam arquivos em %s: %s' % (source, ', '.join(missing)))
    chrome = shutil.which('google-chrome') or shutil.which('chromium')
    if not chrome:
        sys.exit('Google Chrome não encontrado.')

    with tempfile.TemporaryDirectory() as work:
        site, profile = Path(work, 'site'), Path(work, 'chrome')
        site.mkdir()
        shutil.copy(project / 'tools' / 'convert-character.html', site / 'index.html')
        for target, name in LOOSE_FILES.items():
            shutil.copy(source / name, site / target)
        with zipfile.ZipFile(source / PACK) as pack:
            for target, name in PACK_FILES.items():
                (site / target).write_bytes(pack.read(name))

        handler = functools.partial(Handler, directory=str(site))
        server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = subprocess.Popen(
            [chrome, '--headless=new', '--user-data-dir=%s' % profile, '--use-angle=swiftshader',
             '--enable-unsafe-swiftshader', '--remote-debugging-port=0',
             'http://127.0.0.1:%d/index.html' % server.server_port],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        finished.wait(TIMEOUT_SECONDS)
        browser.terminate()
        browser.wait()
        server.shutdown()

    if '/glb' not in result:
        sys.exit('Não converteu: %s' % result.get('/error', b'tempo esgotado').decode())
    target = project / 'assets' / 'character.glb'
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(result['/glb'])
    print('ok: %s (%d KB)' % (target.relative_to(project), len(result['/glb']) // 1024))


main()
