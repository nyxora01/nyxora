# Daily Fit

A mobile-friendly wellness dashboard for tracking food calories, movement, and water, with adult BMI and daily calorie estimates.

## Run it

Open `index.html` in a browser. No build step or account is required. The app uses browser `localStorage` on the current device; entries are organized by local calendar day. Clearing browser storage will clear saved data.

## Features

- Add and remove foods with calorie amounts.
- Log activities and exercise minutes.
- Log water in 250 ml, 500 ml, or custom amounts.
- Calculate a BMI estimate and a daily calorie estimate from age, height, weight, activity, and goal.
- Keep profile and daily logs in the browser, without sending them to a server.
- Reset today's logs without deleting the profile.

## Notes

The BMI and calorie numbers are rough adult estimates, not diagnoses or medical advice. The calorie estimate uses the Mifflin–St Jeor equation with activity multipliers and a modest goal adjustment. Individual needs vary, and BMI is a screening measure with limitations. The app is not intended for people under 18; consult a qualified health professional for personalized guidance, particularly during pregnancy or with medical conditions or a history of disordered eating. Water goals are customizable suggestions, not prescriptions.

## Files

- `index.html` — dashboard and forms
- `styles.css` — responsive visual design
- `app.js` — calculations, daily logging, and local persistence
