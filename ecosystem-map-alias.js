(() => { const target = new URL('ecosystems.html', location.href); target.search = location.search; target.hash = location.hash; location.replace(target.href); })();
