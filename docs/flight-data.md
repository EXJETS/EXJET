# Flight status data

The trip page shows a flight status card (aircraft arrived, boarding, in flight,
landed) once a booking is confirmed. In this release the data comes only from the
fixture provider in `src/lib/flightdata`. It derives a phase from the scheduled
times, is always labelled **Sample**, and calls no outside service.

On staging, add `?flight=arrived`, `?flight=enroute` or `?flight=landed` to a
confirmed trip's address to see each state.

## Going live (EXJET decision)

No provider account has been opened and no key exists. Candidates to evaluate:

| Provider | What it gives | Notes |
| --- | --- | --- |
| FlightAware AeroAPI | Flight status by tail or flight ID, position, ETA, alerts by webhook | Recommended first look: strong business aviation coverage and push alerts for "aircraft arrived" |
| ADS-B Exchange (API) | Raw ADS-B positions, unfiltered | Positions only; EXJET derives phases itself |
| OpenSky Network | ADS-B state vectors | Research and non commercial terms; check licence before use |
| Flightradar24 API | Live positions and flight summaries | Commercial plans |

Steps once EXJET picks one:

1. Review the provider's terms, privacy rules for blocked or private tails (FAA PIA/LADD), and cost.
2. Add an adapter beside the fixture that implements `FlightDataProvider`.
3. Set `FLIGHTDATA_PROVIDER` and the provider key in the host's environment for staging first. Never commit a key; this repository is public.
4. Keep the Sample label until the adapter is tested against a real flight with the operator's consent.
