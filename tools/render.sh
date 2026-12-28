#!/bin/sh
# Render poster.html to a 1024x1024 PNG with headless Chrome: tools/render.sh <out.png>
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1024,1024 --screenshot="$(pwd -W)/$1" "file:///$(pwd -W)/poster.html"
