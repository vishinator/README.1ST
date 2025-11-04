#!/usr/bin/env python3
"""
Simple HTTP server for the RetroGamer Central website
Configured for the provided runtime environment with CORS and iframe support
"""

import http.server
import socketserver
import os
import sys
from urllib.parse import urlparse

class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Enable CORS for all origins
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        
        # Allow iframe embedding
        self.send_header('X-Frame-Options', 'ALLOWALL')
        self.send_header('Content-Security-Policy', "frame-ancestors *")
        
        # Cache control for development
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()
    
    def log_message(self, format, *args):
        # Custom logging format
        print(f"🎮 {self.address_string()} - {format % args}")

def run_server(port=12000):
    """Run the development server"""
    
    # Change to the project directory
    os.chdir('/workspace/project')
    
    # Create server
    handler = CORSHTTPRequestHandler
    
    try:
        with socketserver.TCPServer(("0.0.0.0", port), handler) as httpd:
            print(f"""
🎮 RETROGAMER CENTRAL SERVER 🎮
================================
Server running on port {port}
Local URL: http://localhost:{port}
External URL: https://work-1-xadfbeluszrzvuee.prod-runtime.all-hands.dev

Features enabled:
✅ CORS support
✅ Iframe embedding
✅ Mobile-friendly
✅ Retro gaming theme
✅ Interactive mini-games

Press Ctrl+C to stop the server
================================
            """)
            
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n🎮 Server stopped. Game over!")
        sys.exit(0)
    except OSError as e:
        if e.errno == 98:  # Address already in use
            print(f"❌ Port {port} is already in use. Trying port {port + 1}...")
            run_server(port + 1)
        else:
            print(f"❌ Error starting server: {e}")
            sys.exit(1)

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 12000
    run_server(port)