# Surveyor's brief (work is split: you survey, somebody else builds)

Read first: docs/survey/HOWTO.md (sources, browser recipes), docs/survey/TEAM.md, docs/survey/ROAD-BRIEF.md ("Survey" part), the head of src/buildings/spec.js (the words a building is described with), and one finished pair as the format: docs/survey/mclaughlin.json + .md and tools/survey_hand/mclaughlin.py.

- You hand over facts a builder can model from WITHOUT seeing your pictures. For every defining building: OSM id(s), which way the front faces (compass, checked twice), storeys and height in metres, massing (blocks, wings, setbacks, what is taller), roof (shape, colour, parapet, rooftop plant), wall materials by part with colours as hex, window pattern per facade (size, spacing, bands or single, frame colour), entrances (position along the facade in metres or share, canopy, doors, steps), signs (exact plain wording, where, letter colour), and the two or three things that make it recognisable. Give proportions counted from the photo (bays, storeys), not adjectives.
- Ordinary buildings: one entry each as in the example. Unseen ones: leave out, and give street-wide shares (storeys, colours, siding, roof, garages) from those you did see.
- The street or grounds: lanes, lines, medians, kerbs, sidewalk side(s), pole side and kind, lamps, fences, hedges, trees (kind, size, spacing, side), parking, flags, sculptures, benches, signs, with positions in game metres.
- State confidence (high, medium, low), source and date for each entry. Say plainly what you could not see. Never invent.
- NOT allowed: Google, Apple or Bing imagery, sign-ins, copying photos into the project, people, plates, residents, prices.
- Use your OWN browser tab, pass its tabId every time, close it at the end. Other surveyors share the browser and the user may be using it. Close no tab that isn't yours.
- Only write files under docs/survey/<slug>* (and docs/survey/src/<slug>*). Never touch src/, public/, tools/. Never run git. Don't run screenshots of the game or anything heavy: the two processor cores belong to the builders.
- Save as you go (write the json after every street or every few buildings), so nothing is lost if you are interrupted.
- Finish with a report of at most 15 lines: what is covered and how well, what is missing, the builder's top 10 by recognisability.
