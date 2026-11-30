# Adding flashcards

The built-in deck uses course IDs and lesson knowledge checks. A card has a stable ID, deck, front prompt, and back explanation. Each front should be narrow enough to recall without seeing answer choices. Include reasoning or an example on the back when it helps.

The scheduler keeps a bounded ease factor. Again resets the day interval and schedules ten-minute relearning. Hard uses a small multiplier, Good uses the current ease factor, and Easy adds an ease bonus and a larger multiplier. Day intervals range from 1 to 365 days. The algorithm uses timestamps and can be tested with a fixed time.
