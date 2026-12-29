#!/usr/bin/env python3
"""Publish one approved post to Darwin River's Bluesky and/or Mastodon account.

Run by the "Publish an approved social post" Action (.github/workflows/social-post.yml),
per OR-01 §5.4. It posts exactly the text it is given, as a new top-level post: no
replies, reposts, likes, follows or direct messages.

Environment:
  POST_TEXT              the approved text
  POST_NETWORK           bluesky, mastodon or both
  DRY_RUN                "true" to print what would be posted and post nothing
  BLUESKY_HANDLE         e.g. darwinriver.bsky.social
  BLUESKY_APP_PASSWORD   an app password (never the account password), DMs off
  BLUESKY_PDS            optional, default https://bsky.social
  MASTODON_INSTANCE      e.g. https://mastodon.social
  MASTODON_TOKEN         an access token with write:statuses
  GITHUB_STEP_SUMMARY    set by Actions: the posted links are written here

Try it locally without posting:
  DRY_RUN=true POST_NETWORK=both POST_TEXT='Hello https://darwinriver.github.io/' python3 social/post.py
"""

import datetime
import hashlib
import json
import os
import re
import sys
import urllib.parse
import urllib.request

URL = re.compile(r'https?://[^\s<>"]+[^\s<>".,;:!?)\]\'’”]')
LIMITS = {'bluesky': 300, 'mastodon': 500}


def request(url, data=None, headers=None, form=False):
    headers = dict(headers or {})
    body = None
    if data is not None:
        if form:
            body = urllib.parse.urlencode(data).encode()
            headers['Content-Type'] = 'application/x-www-form-urlencoded'
        else:
            body = json.dumps(data).encode()
            headers['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=body, headers=headers, method='POST' if body else 'GET')
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f'{url}: HTTP {e.code}: {e.read().decode(errors="replace")[:300]}')


def link_facets(text):
    """Bluesky shows a link as a link only if the post marks it, by byte offsets."""
    facets = []
    for m in URL.finditer(text):
        start = len(text[:m.start()].encode())
        end = start + len(m.group().encode())
        facets.append({'index': {'byteStart': start, 'byteEnd': end},
                       'features': [{'$type': 'app.bsky.richtext.facet#link', 'uri': m.group()}]})
    return facets


def mastodon_length(text):
    """Mastodon counts every link as 23 characters."""
    return len(URL.sub('x' * 23, text))


def post_bluesky(text, dry):
    record = {'$type': 'app.bsky.feed.post', 'text': text, 'langs': ['en'],
              'createdAt': datetime.datetime.now(datetime.timezone.utc).isoformat().replace('+00:00', 'Z')}
    facets = link_facets(text)
    if facets:
        record['facets'] = facets
    if dry:
        return 'Bluesky (dry run): ' + json.dumps(record)
    pds = os.environ.get('BLUESKY_PDS') or 'https://bsky.social'
    handle = os.environ['BLUESKY_HANDLE']
    s = request(pds + '/xrpc/com.atproto.server.createSession',
                {'identifier': handle, 'password': os.environ['BLUESKY_APP_PASSWORD']})
    r = request(pds + '/xrpc/com.atproto.repo.createRecord',
                {'repo': s['did'], 'collection': 'app.bsky.feed.post', 'record': record},
                {'Authorization': 'Bearer ' + s['accessJwt']})
    return f"Bluesky: https://bsky.app/profile/{handle}/post/{r['uri'].rsplit('/', 1)[1]}"


def post_mastodon(text, dry):
    if dry:
        return 'Mastodon (dry run): ' + json.dumps({'status': text, 'visibility': 'public', 'language': 'en'})
    instance = os.environ['MASTODON_INSTANCE'].rstrip('/')
    if not instance.startswith('http'):
        instance = 'https://' + instance
    r = request(instance + '/api/v1/statuses',
                {'status': text, 'visibility': 'public', 'language': 'en'},
                {'Authorization': 'Bearer ' + os.environ['MASTODON_TOKEN'],
                 # The same text is never posted twice, even if the run is retried.
                 'Idempotency-Key': hashlib.sha256(text.encode()).hexdigest()},
                form=True)
    return 'Mastodon: ' + r['url']


def main():
    text = os.environ.get('POST_TEXT', '').strip()
    network = os.environ.get('POST_NETWORK', 'both')
    dry = os.environ.get('DRY_RUN', 'true').lower() != 'false'
    if not text:
        sys.exit('No text to post.')
    networks = ['bluesky', 'mastodon'] if network == 'both' else [network]
    for n in networks:
        if n not in LIMITS:
            sys.exit(f'Unknown network: {n}')
        length = len(text) if n == 'bluesky' else mastodon_length(text)
        if length > LIMITS[n]:
            sys.exit(f'Too long for {n}: {length} characters, limit {LIMITS[n]}. Nothing was posted.')
    lines = [post_bluesky(text, dry) if n == 'bluesky' else post_mastodon(text, dry) for n in networks]
    out = '\n'.join(lines)
    print(out)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
            f.write(('### Dry run: nothing posted\n\n' if dry else '### Posted\n\n') + '\n'.join('- ' + l for l in lines) + '\n')


if __name__ == '__main__':
    main()
