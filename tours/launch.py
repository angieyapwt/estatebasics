"""Local, read-only static server for Estate Basics Tour Studio."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import webbrowser

root = Path(__file__).resolve().parent
port = 4173
try:
    server = ThreadingHTTPServer(('127.0.0.1', port), partial(SimpleHTTPRequestHandler, directory=str(root)))
except OSError:
    print('Port 4173 is busy. If the studio is already running, open http://127.0.0.1:4173/')
    raise SystemExit(1)
print('Estate Basics Tour Studio: http://127.0.0.1:4173/\nKeep this window open. Press Ctrl+C to stop.')
threading.Timer(0.6, lambda: webbrowser.open(f'http://127.0.0.1:{port}/')).start()
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
