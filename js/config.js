/* ==========================================================================
   KUREX APARTMENT · SITE DETAILS
   --------------------------------------------------------------------------
   Everything the client still has to send lives here. Fill a value in and it
   appears everywhere on the site automatically. Leave it as '' and the site
   shows a tidy "coming soon" placeholder instead.
   ========================================================================== */

window.KUREX = {
  /* WhatsApp number in international format: digits only, no "+" or spaces.
     Example for 0801 234 5678 in Nigeria → '2348012345678'                 */
  whatsapp: '2348038613678',

  /* Shown in the Contact section and the footer */
  phone: '+234 803 861 3678',
  email: 'kurexapartment@gmail.com',
  address: '3 Adebukunola Omolabake Street, Sea Flow Estate, Ifako Gbagada, Lagos',

  /* Map location as 'latitude,longitude'. The map centres here and the big
     Kurex marker sits on this exact spot. Google can't find the street name,
     so this is currently Sea Flow Estate. For the exact house: open Google
     Maps, right-click the building, click the numbers at the top to copy
     them, and paste them here.                                              */
  mapCoords: '6.5591508,3.3978912',
  mapZoom: 17,

  /* Nightly rate for the ENTIRE 4-bedroom duplex (it is only booked as a whole).
     Numbers only. Changing it here updates every price on the site,
     including the running totals in the booking forms.                      */
  currency: '₦',
  priceUnit: '/ night',
  price: 200000,

  /* Social links: full URLs. Empty ones are hidden (all empty → placeholders). */
  socials: {
    instagram: 'https://www.instagram.com/kurex.apartments/',
    facebook:  '',
    tiktok:    'https://www.tiktok.com/@kurex.apartments',
    x:         ''
  }
};
