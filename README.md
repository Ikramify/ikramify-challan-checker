# Vehicle Fine Checker by IkramiFy

Estimate traffic fines, calculate the annual vehicle tax and track document expiry dates — a clean, fully English web app with amounts shown clearly in Pakistani Rupees (Rs.) and official verification links for every region.

**Live app:** https://ikramify.github.io/ikramify-challan-checker/

## What it does

- **Registration format check** — validates Sindh, Punjab, Khyber Pakhtunkhwa and Islamabad (ICT) plate formats, with a live plate preview that updates as you type
- **Traffic fine estimator** — eight common violations (over-speeding, red-light, illegal parking, helmet, seat belt, phone use, wrong-way driving, overloading) with separate rates for cars, motorcycles and commercial vehicles; select several at once for a combined total
- **Annual vehicle tax calculator** — engine size (cc), model year, province and period, including the older-vehicle discount (25% at five years, 50% at ten)
- **Total payable** — fine and vehicle tax combined into one clear figure
- **Expiry reminders** — days remaining or overdue for vehicle tax, fitness certificate, route permit and driving licence, plus the reminder date seven days before expiry
- **History** — saved records stay in the browser (localStorage); copy or download a plain-text report at any time
- **Official resources** — direct links to the Punjab e-challan portal and the Sindh, Islamabad and Khyber Pakhtunkhwa traffic police
- **FAQ and disclaimer** — every amount is labelled as an estimate, with guidance to verify before paying

## Design

Flat light-sky and black theme, editorial serif headings with a clean sans-serif body, section-wise header navigation with scrollspy, scroll-reveal motion, count-up result figures and a responsive mobile layout. No gradients or glass effects; reduced-motion preferences are respected.

## Tech

Single-file HTML, CSS and JavaScript. No backend, no build step, no data leaves the browser.

## Disclaimer

This is an estimation tool, not a government website. Fine and tax amounts change over time and vary by region and vehicle class. Before paying, verify the exact amount on the official portal or with your regional traffic police or excise office.

---

Built by **Ikramullah Soomro** · IkramiFy — [GitHub](https://github.com/Ikramify) · [LinkedIn](https://www.linkedin.com/in/ikramullah-soomro/) · [Portfolio](https://linktr.ee/ikramportfolio)
