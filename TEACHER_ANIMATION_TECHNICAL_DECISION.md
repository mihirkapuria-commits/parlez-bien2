# ParlezBien Teacher Animation — Technical Decision

Status: research gate; no unlicensed animation weights are approved for production.

## Confirmed teacher asset
- Source: `french teacher 2.jpg` on the `main` branch.
- Approved production copy: `public/assets/parlez-teacher.jpg`.
- The image owner has confirmed commercial-use rights for this photograph.
- Do not substitute another portrait.

## Runtime constraints
- Development machine (confirmed): Windows 10, Intel Core i3-7020U (7th generation, 2 cores / 4 threads), Intel HD Graphics 620, 8 GB RAM.
- OpenVINO's current system requirements list Windows 10 and 6th-14th generation Intel Core CPUs as supported; Intel HD Graphics is listed as a supported GPU family. GPU inference still requires a compatible, sufficiently recent Intel graphics driver and must be tested on this exact machine.
- Treat local development as CPU-first. The i3-7020U and 8 GB RAM are a constrained test environment; do not promise fast generation or real-time lip-sync.
- Do not install a large animation stack on the user's everyday computer as the first step. First validate the selected model, exact checkpoint licences, and a small reproducible test in an isolated environment. If local CPU generation is too slow, keep local use for development and evaluate a separately budgeted GPU worker for production.

## Licence review
- SadTalker source code declares Apache-2.0. Its README also lists pretrained components including Wav2Lip, GFPGAN, face-alignment/dlib assets, Deep3DFaceReconstruction and other third-party components. The source-code licence alone does not establish commercial permission for every checkpoint or dependency. Do not ship downloaded weights until each exact artefact's licence and provenance is verified.
- LivePortrait source is MIT, but its licence explicitly says InsightFace detection models are non-commercial research only and must be replaced for commercial use. Do not use those detection weights in production.
- Do not use the commonly distributed Wav2Lip checkpoint in the commercial product unless a separate commercial licence is obtained.
- Keep an artefact-level licence inventory for source code, checkpoints, face detectors, enhancement models, audio/TTS models and datasets.

## Current safe classroom behaviour
- The classroom uses the approved teacher photograph.
- Browser speech synthesis and microphone transcription remain available as the current voice interaction.
- The static portrait must not be represented as having realistic lip-sync. No CSS mouth animation should be presented as realistic lip movement.

## Production gate for realistic lip-sync
Before adding a talking-video model to the customer-facing app:
1. Identify an implementation whose source code, pretrained weights, face detector, enhancement components and runtime dependencies all permit commercial use.
2. Confirm the model can run within a documented server budget. Browser-only or local CPU execution must not be assumed.
3. Benchmark a short French speech sample on the target inference hardware and measure generation time, output quality and memory use.
4. Generate video on an appropriately provisioned worker/service; do not run model inference in the Cloudflare Pages/Worker request process.
5. Cache reusable lesson clips where possible. For dynamic student conversations, estimate and approve GPU inference costs before launch.
6. Add consent, retention and deletion controls for student voice/audio. Do not store microphone recordings by default.
7. Test with age-appropriate lessons and safeguards for school-age students.

## Cost statement
Open-source software can avoid a per-avatar subscription, but it does not guarantee zero operating cost. Dynamic photo-to-video inference may require paid GPU compute, storage and bandwidth. Do not promise a permanently free, real-time animated teacher until a tested architecture proves it.
