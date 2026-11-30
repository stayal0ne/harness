#!/usr/bin/env python3
"""Builds index.html, one self-contained page, from the parts in src/."""
import os
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(here, 'src', n)).read()
page = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Swarm Console Prototype</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600&display=swap" rel="stylesheet">
<style>
%s
%s
</style></head><body>
<div class="app" id="app"></div>
<script>
%s
</script>
</body></html>
''' % (rd('kit.css'), rd('app.css'), '\n'.join(rd(n) for n in ['data.js', 'sim.js', 'ui1.js', 'ui2.js']))
open(os.path.join(here, 'index.html'), 'w').write(page)
print(len(page), 'bytes')
