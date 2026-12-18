# Security Policy

This is a local creative-coding / video-rendering repository. It should not require servers, accounts, or secrets to render the source. Please keep it that way.

## Report a vulnerability

- Do **not** open a public issue containing an exploit, credentials, tokens, cookies or private paths.
- Use GitHub's private vulnerability reporting/security advisory for this repository, or contact the maintainer privately through GitHub. Include a minimal description, affected file/version, impact and reproduction steps without real secrets.
- If a secret was committed accidentally, revoke/rotate it first; removing it from Git history alone is not enough.

## Scope and safe use

- `automation/cover/run_cover.py` talks to a **local ComfyUI endpoint** (`http://127.0.0.1:8188`) and downloads generated preview images. Do not expose that endpoint to untrusted networks or run untrusted model files/custom nodes.
- Never commit `.env` files, API keys, SSH keys, browser profiles/cookies, personal paths or private data.
- Treat third-party model weights and custom ComfyUI nodes as untrusted code/data; inspect their provenance and licenses before loading.
- Report accidental inclusion of copyrighted/private media as a normal issue (or privately if it contains personal data) so maintainers can remove it promptly.

## Release check (maintainers)

Before publishing a release: `git status --ignored`, inspect staged files, confirm no media/audio/lyrics/secrets, review new dependencies and licenses, and run the documented tests. See `CONTRIBUTING.md` and `docs/qa-evidence.md`.
