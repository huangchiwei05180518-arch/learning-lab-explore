from http.server import HTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import os,urllib.parse
root=Path('learning-lab-explore').resolve();old=(root/'checks/island/d4-eco-return-old.js').read_bytes();stage='old'
class H(SimpleHTTPRequestHandler):
 def do_GET(self):
  global stage
  u=urllib.parse.urlparse(self.path)
  if u.path=='/__stage':
   stage=urllib.parse.parse_qs(u.query).get('value',['old'])[0];self.send_response(200);self.end_headers();self.wfile.write(stage.encode());return
  if u.path.endswith('/ecology-reading-context.js'):
   b=old if stage=='old' else (root/'ecology-reading-context.js').read_bytes()
   self.send_response(200);self.send_header('Content-Type','application/javascript');self.send_header('Cache-Control','public,max-age=600');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b);return
  if u.path.endswith('/ecology-profile.html'):
   b=(root/'ecology-profile.html').read_bytes()
   if stage!='bumped':b=b.replace(b'ecology-reading-context.js?v=return-base-1',b'ecology-reading-context.js?v=3')
   self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b);return
  return super().do_GET()
HTTPServer(('127.0.0.1',8002),H).serve_forever()
