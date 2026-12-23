# One surveyor and one builder per road

Areas: ryan, amiens, salengro, maplehurst, hildegard, mountain. Surveyor of <area> writes docs/survey/src/<area>.py -> docs/survey/<area>.json + .md (see HOWTO.md). Builder of <area> writes tools/survey_hand/<area>.py and only there puts that street's data.

Shared machine: 2 CPU cores. Batch screenshots (queued by a lock), never kill the server on :5199 (start it if absent: `NO_HMR=1 setsid npx vite --port 5199 --strictPort`), prefix your files in shots/ with your area name.

Builders editing shared code (src/**, tools/survey-build.py, terrain): take the lock first and keep it short: `mkdir /tmp/build.lock` succeeds = yours (write your area name in it), else wait; make small Edit-tool changes, check the game still loads, then `rm -rf /tmp/build.lock`. Rebuild public/buildings/survey.json under the same lock. A lock older than 15 minutes whose owner is not building may be taken over. Never overwrite a shared file from an old copy.
