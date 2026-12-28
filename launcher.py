import os
import sys
from pathlib import Path

import streamlit.web.cli as stcli


# Locate bundled files or the project folder
if getattr(sys, "frozen", False):
    BASE_DIR = Path(sys._MEIPASS)
else:
    BASE_DIR = Path(__file__).resolve().parent

# Use the project directory for Streamlit configuration
os.chdir(BASE_DIR)

# Locate the Streamlit application
APP_PATH = BASE_DIR / "v2" / "app.py"

if not APP_PATH.exists():
    raise FileNotFoundError(f"Application not found: {APP_PATH}")

# Start Streamlit on this computer only
sys.argv = [
    "streamlit",
    "run",
    str(APP_PATH),
    "--global.developmentMode=false",
    "--server.address=127.0.0.1",
    "--server.port=8502",
    "--server.headless=false",
    "--browser.gatherUsageStats=false",
]

if __name__ == "__main__":
    sys.exit(stcli.main())