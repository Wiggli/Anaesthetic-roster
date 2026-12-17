# Night → Changes Activity: date isolation during live refresh

On a short 320×480 dark viewport (keyboard) and a 440×844 light viewport (touch), open the selected night's Activity from Night with enlarged text. With synthetic history and mocked realtime, send two updates while the first refresh is pending. Switch to the previous roster night, finish the superseded response, then return to the original night.

The visible date and history remain for the previous night until explicitly returning. On returning, the original night uses the latest result, not the superseded response. The fixture verifies the dates of the four reads and records no writes. This is coverage for the overlapping refresh and navigation, separate from the existing retry, paging and Malta timestamp checks.

Browser coverage: Chromium and WebKit phone emulation; not physical-device, VoiceOver or production realtime verification. No application or data changes.
