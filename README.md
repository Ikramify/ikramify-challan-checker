# Vehicle Fine Checker by IkramiFy

Search a vehicle registration by province, estimate traffic fines, calculate the annual vehicle tax and track document expiry dates — a clean, fully English web app in the style of an official public-service website, with amounts in Pakistani Rupees (Rs.).

**Live app:** https://ikramify.github.io/ikramify-challan-checker/

## What it does

- **Vehicle details search** — enter a registration number and the province is detected from the plate format (or chosen manually). The result shows the province, plate format, vehicle type, registering authority, official verification link and the exact steps to verify the official record
- **Province directory** — Islamabad (ICT), Sindh, Punjab, Khyber Pakhtunkhwa and Balochistan, each with its plate format, registering authority, official verification steps and official website, in one table
- **Traffic fine estimator** — eight common violations (over-speeding, red-light, illegal parking, helmet, seat belt, phone use, wrong-way driving, overloading) with separate rates for cars, motorcycles and commercial vehicles; select several at once for a combined total
- **Annual vehicle tax calculator** — engine size (cc), model year, province and period, including the older-vehicle discount (25% at five years, 50% at ten)
- **Total payable** — fine and vehicle tax combined into one clear figure
- **Expiry reminders** — days remaining or overdue for vehicle tax, fitness certificate, route permit and driving licence, plus the reminder date seven days before expiry
- **History** — saved records stay in the browser (localStorage); copy or download a plain-text report at any time
- **FAQ and disclaimer** — every amount is labelled as an estimate, with guidance to verify before paying

The search reads the plate format and routes you to the correct official record. It does not access government databases, and no registration number leaves the browser.

## Pages

Multi-page website with shared header, footer, styles and scripts:

- `index.html` — Home, animated hero and service overview
- `search.html` — Vehicle search and province directory
- `fine.html` — Traffic fine estimator
- `tax.html` — Annual vehicle tax calculator
- `reminders.html` — Document expiry reminders
- `history.html` — Saved records and report export
- `faq.html` — Frequently asked questions
- `contact.html` — Developer contact and project orders
- `assets/styles.css` / `assets/app.js` — shared design and logic

Your plate and province carry over between pages, and saved records, fine and tax totals are shared through the browser (localStorage).

## Design

Official-service look inspired by government and DMV websites: white background, navy and black text, sky-blue accent, simple tables, flat cards and plain typography. No gradients, glass or glow effects. Subtle scroll-reveal motion, count-up result figures, multi-page navigation with an animated hero canvas, responsive mobile layout, and reduced-motion support.

## Tech

Multi-page HTML with shared CSS and JavaScript (`assets/`). No backend, no build step, no data leaves the browser.

## Disclaimer

This is an estimation and guidance tool, not a government website. It does not hold vehicle records. Fine and tax amounts change over time and vary by province and vehicle class. Before paying, verify the exact amount on the official portal or with your provincial traffic police or excise office.

---

Built by **Ikramullah Soomro** · IkramiFy — [GitHub](https://github.com/Ikramify) · [LinkedIn](https://www.linkedin.com/in/ikramullah-soomro/) · [Portfolio](https://linktr.ee/ikramportfolio)

## Contact

**Ikramullah Soomro** — DevOps Engineer @ IkramiFy

- **Email:** [ikramifystudio@gmail.com](mailto:ikramifystudio@gmail.com)
- **WhatsApp:** [+92 301 0226151](https://wa.me/923010226151)
- **LinkedIn:** https://www.linkedin.com/in/ikramullah-soomro/
- **GitHub:** https://github.com/Ikramify
- **Portfolio:** https://linktr.ee/ikramportfolio

For a project, collaboration or client order, contact Ikramullah Soomro directly by email or WhatsApp.
