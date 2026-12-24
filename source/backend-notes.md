# Booking: what the backend needs

The page works today with a sample calendar and a WhatsApp message. These parts need a backend later.

1. **Calendar.** Replace `getMonth` in `src/availability.js`. It must return, for each day, whether a photographer and a videographer are free.
2. **Saving a request.** On submit, send occasion, need, dates, name, venue and note to an endpoint, and store it as "requested". Collect a phone number at that point: WhatsApp gives the number today, a form does not.
3. **Holding a date.** Two people can request the same day. Check again on the server when saving, and only block a day once the studio confirms.
4. **Messages.** Email needs a sending service. Automatic WhatsApp needs the WhatsApp Business Platform, a business number and approved message templates.
5. **Studio side.** The studio needs a simple way to mark days booked and accept or decline requests. A shared Google Calendar may be enough at first.

Test states: add `?calendar=error` or `?calendar=full` to `book.html`.
