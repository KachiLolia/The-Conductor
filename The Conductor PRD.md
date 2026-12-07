# The Conductor: product requirements

Dec 6, 2026 · @Lolia

## Overview

The Conductor is a destination-based, scroll-driven 3D interactive bus journey set in Port Harcourt, Nigeria. It treats a commercial bus conductor as a world-class performer and the visitor as a passenger riding from Eleme/Oil Mill to their chosen stop. It is episode one of Websites Nobody Asked For, a series by Lolia.

The site exists to showcase skill in an unexpected place. It books nothing, processes no payments, and uses no backend or AI NPC systems.

**Audience (proposed):** designers, developers and creators who share striking web work, and Nigerians who know the Port Harcourt bus experience first hand.

**Goals**

- Look and move well enough that people ask how it was made.
- Give the conductor, driver and passengers distinct personalities through scripted dialogue and expressive animation.
- Produce moments that read clearly in a short screen recording.
- Credit the references that shaped it.

## Route, destinations and fares

The journey begins at **Eleme/Oil Mill**. Before boarding, the visitor selects one destination, which locks once the journey starts:

| Route | Fare | Travel scope |
| --- | --- | --- |
| Eleme/Oil Mill → Eliozu | ₦500 | Stops at Eliozu |
| Eleme/Oil Mill → Rumokoro | ₦700 | Travels through Eliozu, stops at Rumokoro |
| Eleme/Oil Mill → Choba | ₦1,200 | Travels through Eliozu and Rumokoro, stops at Choba |

The bus travels only as far as the visitor's selected destination, where the visitor gets down.

## The visitor journey & narrative stops

The original six narrative moments are preserved and adapted into one continuous destination-based ride:

1. **The Horn & Destination Select (Eleme/Oil Mill):** Black screen, horn blast, kinetic type knocks the loader away, bus brakes into frame. Visitor chooses Eliozu (₦500), Rumokoro (₦700) or Choba (₦1,200) and scrolls to board.
2. **The Paintwork:** Close exterior crawl over dents, rivets and peeling slogans, with limited exterior camera exploration.
3. **The Door (Boarding):** Conductor's hand pulls the camera through the entrance into the bus; the door slams shut. Visitor can look around within interior boundaries.
4. **The Change (Fare Collection):** Inside the bus, the conductor demands the destination-specific fare (₦500, ₦700 or ₦1,200). Visitor drags, taps or keys in notes; conductor reacts with outrage, delayed change, or reluctant respect.
5. **The Route (Travel & NPCs):** Bus travels through Eleme/Oil Mill → Eliozu → Rumokoro → Choba (up to the chosen stop). Danfo route calls fly out of the window; driver, conductor and passengers exchange scripted, destination-aware dialogue; visitor can join selected conversations.
6. **Your Stop & About:** Bus arrives at the selected destination; visitor shouts "Dropping!" (tap/keyboard), exits through the rear doors into the About section and credits, with a replay option.

## Characters and NPC system

All NPC behaviour uses scripted dialogue and conditional responses (no AI-powered conversation system):

- **The Conductor:** Collects destination-based fares, calls stops, interacts with driver and passengers, and responds to the visitor.
- **The Driver:** Occupies the driver's seat, drives throughout the journey, reacts to turns/stops/road conditions, and interacts with the conductor and passengers.
- **Other Passengers:** Occupy seats inside the bus, hold ambient conversations, react to journey progress/destination, and selected passengers can converse with the visitor.
- **The Visitor:** Occupies a passenger seat, can look around within camera boundaries, and participates in selected conversations and fare/dropping interactions.

## Route environments

Stylised, recognisable Port Harcourt environments (not a full geographic simulation):

1. **Eleme/Oil Mill:** Starting point and boarding environment.
2. **Eliozu:** First destination and roadside environment.
3. **Rumokoro:** Busy junction and destination environment.
4. **Choba:** Final destination and route environment.

## Technical & design requirements

"Must" is needed for launch. "Should" can slip to a later update.

| Area | Requirement | Priority |
| --- | --- | --- |
| Visuals | Modelled bus with dents, chipped paint, rust, glare, interior seats and 4 stylised route environments | Must |
| Characters | Rigged conductor, driver and passenger characters with scripted animations and dialogue | Must |
| Type | Danfo typeface for shouting and route calls; Archivo for UI, captions and About | Must |
| Colour | Bus blue `#49A3E3`, tyre black `#0B0907`, horn red `#E8412C`, shirt green `#1F7A5A`, ticket cream `#FFF6DC` | Must |
| Camera | Hybrid system: limited exterior/interior exploration + GSAP ScrollTrigger cinematics with geometry boundaries | Must |
| Interaction | Destination-based fare notes (`₦500`, `₦700`, `₦1,200`) and NPC prompts via drag, tap and keyboard | Must |
| Sound | Recorded calls, engine, horn, door, road and dialogue; off by default with toggle | Must |
| Mobile | Portrait-framed camera, thumb-friendly controls, 30+ FPS on mid-range Android, < 4s initial load on 4G | Must |
| Accessibility | Reduced motion mode, readable contrast, captions for all spoken dialogue, no rapid flashing, No-3D fallback | Must |
| Credits | About section lists sources, inspirations and asset licences | Must |

**Out of scope for launch:** real bookings or payments, accounts/auth, backend/database, AI NPC dialogue, a driveable bus, and a full geographic map of Port Harcourt.

## Five-phase, 12-stage roadmap

- **Phase 1: Hand Test — COMPLETED.** Proven rigged hand, draggable note, reaction, audio, and mobile/desktop controls.
- **Phase 2: Greybox Ride (Stages 1–4):**
  - Stage 1: Bus Environment (exterior, interior, animated doors, driver/conductor/passenger placeholders, Eleme/Oil Mill greybox surroundings, and verifying physical camera clearance through the side entrance and interior seat position).
  - Stage 2: Camera and Scroll System (hybrid bounded exploration, camera controls/boundaries, and GSAP ScrollTrigger progression).
  - Stage 3: Six Stop Sequences (build the six narrative sequences using temporary/mock destination states).
  - Stage 4: Interactions and State (actual destination selection & locking, `₦500/₦700/₦1,200` fare calculations, and scripted NPC triggers; full end-to-end journey across all three destinations tested after Stages 3 and 4).
- **Phase 3: Art Production (Stages 5–7):**
  - Stage 5: Final Bus (detailed exterior/interior, wear, rust, chipped paint).
  - Stage 6: Character Production (final conductor, driver, passengers, rigs, animations).
  - Stage 7: Asset Integration (Blender GLBs, glTF Transform/KTX2 optimisation, 4 route environments).
- **Phase 4: Sound and Typography (Stages 8–9):**
  - Stage 8: Sound Design (engine, horn, doors, road, recorded dialogue).
  - Stage 9: Typography and Visual Storytelling (Danfo/Archivo, 3D route lettering, captions).
- **Phase 5: Polish and Launch (Stages 10–12):**
  - Stage 10: Responsive Design and Accessibility.
  - Stage 11: Performance Optimisation and Testing.
  - Stage 12: Deployment and Launch (Vercel, credits, showcase recordings).

## Reference credits

- [Seyi Olusanya's Danfo typeface story](https://www.bellanaija.com/?p=1658021)
- [Danfo typeface, Afrotype](https://github.com/Afrotype/Danfo)
- [This Is Lagos, Dennis Osadebe](https://www.printmag.com/type-tuesday/this-is-lagos-turns-the-citys-hand-painted-typography-into-monumental-public-art/)
- [Vehicle art of West Africa](https://www.okayafrica.com/vehicle-art-of-west-africa/)
- [Bruno Simon's portfolio](https://www.awwwards.com/sites/brunos-portfolio)
- [Awwwards map collection](https://www.awwwards.com/awwwards/collections/maps-geolocation-streetview/)
- [Lando Norris](https://landonorris.com)
- [Award site roundup featuring Mat Voyce](https://www.hontran.dev/blog/best-award-winning-websites-2026)
- [Zero engineering case study](https://bunqlabs.com/insights/codrops-case-study-zero-engineering)
- [Scroll-driven 3D world, Codrops](https://tympanus.net/codrops/2026/04/28/more-than-a-portfolio-building-a-scroll-driven-3d-world-with-something-to-say/)
- [Lusion case study](https://www.awwwards.com/case-study-for-lusion-by-lusion-winner-of-site-of-the-month-may.html)
- [Codrops typography demos](https://tympanus.net/codrops/hub/tag/typography/)
