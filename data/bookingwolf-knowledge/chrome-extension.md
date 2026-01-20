# Chrome Extension

## What It Does

The Booking Wolf Chrome extension makes it easy to submit booking requests while browsing supported travel marketplaces. Instead of copying URLs, the extension adds a button directly on listing pages.

## Supported Marketplaces

The extension works on:
- Booking.com
- GetYourGuide
- Viator
- Hostelworld
- Tripadvisor
- RedBalloon

## How It Works

### On Integrated Marketplaces (Booking.com, GetYourGuide)
1. Browse listings as normal
2. A "Book with Booking Wolf" button appears on listing pages
3. Click the button
4. Extension reads listing details (title, dates, price) from the page
5. You're redirected to Booking Wolf website in a new tab
6. Complete your booking request with personal details

### On Other Marketplaces (TripAdvisor, Hostelworld)
1. A widget appears on the page
2. Click to open the booking form
3. Manually enter listing details and personal information
4. Submit your booking request

### Screenshot Flow (RedBalloon, Viator, Hostelworld Checkout)
1. Navigate to a checkout page
2. Click "Apply Your Discount" in the widget
3. Extension captures a screenshot of the page
4. AI extracts booking details from the screenshot
5. Details pre-fill your booking form on our website

## Privacy

### What the Extension DOES
- Check if you're on a supported marketplace
- Read non-personal page content when you click our button
- Capture screenshots only when you explicitly click "Apply Your Discount"

### What the Extension DOES NOT Do
- Access your passwords or login credentials
- Read your payment or credit card information
- Track or log your browsing history
- Automatically collect personal information

Your personal information (name, email, phone) is only collected when you voluntarily enter it in our booking form.

## Screenshot Feature Details

- Only activates when you click the button
- Screenshot is processed by AI to extract booking details
- Sent securely to our servers over HTTPS
- Stored temporarily and deleted after processing
- Never shared with third parties

## Permissions Explained

| Permission | Why It's Needed |
|------------|-----------------|
| Host Permissions | Display our button on marketplace websites |
| all_urls | Enable screenshot capture on checkout pages |
| storage | Save settings and pass data between extension components |
| tabs | Get current page URL and open booking page |

## Installation

The extension is available in the Chrome Web Store. Search for "Booking Wolf" or visit our website for the direct link.

## Data Security

- All data transmitted over HTTPS
- No personal data stored in the extension
- Personal information only sent when you submit the booking form
