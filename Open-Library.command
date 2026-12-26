#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export PORT=4173
url="http://127.0.0.1:$PORT/"
ready() {
  curl -fsS --max-time 3 "${url}api/library" 2>/dev/null | grep -q '"books":'
}
if ready; then
  open "$url"
  exit 0
fi
if ! command -v node >/dev/null; then
  echo "Install Node.js 22 or later, then open the library again."
  exit 1
fi
node server.mjs &
server=$!
trap 'kill "$server" 2>/dev/null' EXIT
for attempt in {1..50}; do
  if ready; then
    open "$url"
    echo "Leave this window open while browsing. Press Control-C to stop."
    wait "$server"
    exit $?
  fi
  kill -0 "$server" 2>/dev/null || exit 1
  sleep 0.2
done
echo "Could not start the library. Check port 4173 and the book files."
exit 1
