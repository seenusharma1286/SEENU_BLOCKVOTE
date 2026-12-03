import os
import sys

backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from main import app
print("FastAPI app imported successfully!")
print("Registered routes:")
for route in app.routes:
    print(f"  {route.path} [{','.join(getattr(route, 'methods', []))}]")

