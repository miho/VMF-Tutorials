# Updating the public tutorials

A push to `master` can publish the reader, Flow, Sync, Replay and the Replay
download together. Keep an unpublished VMF build on the stabilization branch.
CI uses the same public repositories as a new checkout.

## Before updating master

1. Choose one publicly accessible distribution. For a snapshot, use one
   immutable archive and its SHA-256 digest. For a release, first verify all
   published versions, including the build plugins, generation package and
   Sync. Build the Replay download with the same public inputs.
2. Update the version in `config/common.properties`, the Maven project,
   MSBuild and NuGet references, npm dependencies and locks, Python requirements
   and Replay together. For 0.7.0 the two Sync consumers use the verified
   TypeScript archive on the GitHub release. When switching to npm, update
   both dependencies, both lockfiles and the source check in `start/check.py`.
   Check the README and every setup example. The Replay archive includes the
   Python runtime wheel from PyPI for offline use.
3. From an empty checkout with empty package caches, follow the README with
   no local VMF build. Run the numbered projects on Linux, macOS and Windows.
   Run the four guides, `start/check.py`, reader checks, editor tests and
   `editor/exchange-check.cjs`. Unpack the Replay download in a fresh directory
   and run the cross-language example using only its supplied files and the
   documented tools.
4. After the branch checks pass and publication is approved, update `master`.
   Confirm the Pages deployment, open each editor from its lesson, and repeat
   the Replay check with the public download.
