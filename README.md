# FreshShare

**Save food. Save money.**

FreshShare is a mobile app that helps people rescue surplus food from local bakeries, cafés and restaurants. Shops publish "surprise bags" of food left over at the end of the day at a lower price. Customers find them nearby, reserve a bag in the app and collect it during the pickup window by showing a QR code.

The app has two sides:

- **Customer app** – find, reserve and pick up surprise bags.
- **Restaurant partner app** – publish deals, manage orders and scan pickup codes.

This is my final project for **ITC502 Mobile Development (Project 3)**. It is built with React Native, Expo and Firebase, based on my Figma design from Project 1 and the UI from Project 2.

## Features

### Customer app

- Sign up, log in and reset your password (Firebase Authentication)
- Onboarding slides you can swipe through or skip
- Home screen with live deals, search and category filters (Bakery, Restaurant, Café, Grocery)
- Tap a deal card to see its details, then reserve a bag
- Reserved screen with a real, scannable QR pickup code
- Orders tab with active and past orders that update live when the shop changes the status
- Favourites saved to your account with the heart button
- Nearby map with price pins
- Profile with your impact (meals saved, money saved, CO₂ avoided)
- Profile photo from the camera or gallery
- Account details, settings saved to your account, and a Help & support button that opens the email app
- Optional Face ID / fingerprint unlock

### Restaurant partner app

- Register a business and log in with a separate partner login
- Dashboard with today's bags sold, revenue and food saved
- Add new deal: photo, title, description, prices, number of bags and pickup time
- Manage deals: active, paused and sold out, with Edit and Pause / Resume
- Incoming orders with Reserved, Ready and Picked up counts
- Order details: mark an order as ready or picked up
- QR code scanner to check the customer's pickup code, with a torch button and a "type the code" option
- Weekly Sales & impact report with a bar chart and the top-selling deal
- Restaurant profile with logo photo, address, opening hours and contact details
- Optional Face ID / fingerprint unlock

### Extra polish

- Responsive layout: content stays readable on tablets and Home shows two columns of deals
- Screen transitions and small animations (success tick, heart pop, cards fading in, splash logo)
- Form fields stay visible above the keyboard

## Camera features

| Requirement | How FreshShare does it |
|---|---|
| **Image capture** | "Take photo" opens the camera inside the app (`expo-image-picker`). The app asks for camera permission first. |
| **Image selection** | "Choose from gallery" opens the phone's photo library. Both options let you crop the photo to 4:3. |
| **Image display** | The photo shows as a thumbnail on the deal or profile. Tap it to open it full screen. |
| **QR scanning** | Partners scan the customer's pickup code with the live camera (`expo-camera`). |

Photos are resized to 800 px wide with `expo-image-manipulator` and saved in Firestore, so the app does not need Firebase Storage (which needs a paid plan).

## Data management (Cloud Firestore)

All app data is stored in Cloud Firestore. Screens use live listeners (`onSnapshot`), so changes show up on every phone straight away.

| Collection | What it stores | Created when |
|---|---|---|
| `users` | Name, email, role (`customer` or `partner`), favourites, settings, photo, business details for partners | Someone signs up or registers a business |
| `deals` | Shop, title, description, prices, bags left, bags sold, pickup time, status, photo | A partner publishes a deal |
| `orders` | Order code, customer, shop, deal, price, status, created and picked-up times | A customer reserves a bag |

Reserving a bag uses a Firestore **transaction**, so taking a bag and creating the order happen together and two people can't reserve the last bag at the same time.

## Screens

**Customer:** Splash, Onboarding, Login, Sign up, Home, Deal details, Reserved, Orders, Favourites, Nearby map, Profile, Account details, Settings, Unlock

**Partner:** Partner login, Register your business, Dashboard, Add / Edit deal, Manage deals, Incoming orders, Order details, Scan pickup code, Pickup verification, Sales & impact, Restaurant profile

## Screenshots

Taken on my phone using Expo Go.

### Customer app

| Splash | Onboarding 1 | Onboarding 2 | Onboarding 3 |
|---|---|---|---|
| <img src="Screenshots/splash.png" width="180"> | <img src="Screenshots/onboarding-1.png" width="180"> | <img src="Screenshots/onboarding-2.png" width="180"> | <img src="Screenshots/onboarding-3.png" width="180"> |

| Login | Login check | Home | Search |
|---|---|---|---|
| <img src="Screenshots/login.png" width="180"> | <img src="Screenshots/login-validation.png" width="180"> | <img src="Screenshots/home.png" width="180"> | <img src="Screenshots/home-search.png" width="180"> |

| Category filter | Deal details | Reserved | Nearby map |
|---|---|---|---|
| <img src="Screenshots/home-filter.png" width="180"> | <img src="Screenshots/deal-details.png" width="180"> | <img src="Screenshots/reserved.png" width="180"> | <img src="Screenshots/map.png" width="180"> |

| Active orders | Past orders | Favourites | Profile |
|---|---|---|---|
| <img src="Screenshots/orders-active.png" width="180"> | <img src="Screenshots/orders-past.png" width="180"> | <img src="Screenshots/favorites.png" width="180"> | <img src="Screenshots/profile.png" width="180"> |

| Log out | Coming soon |
|---|---|
| <img src="Screenshots/logout.png" width="180"> | <img src="Screenshots/coming-soon.png" width="180"> |

### Restaurant partner app

| Partner login | Register business | Dashboard | Add new deal |
|---|---|---|---|
| <img src="Screenshots/partner-login.png" width="180"> | <img src="Screenshots/partner-register.png" width="180"> | <img src="Screenshots/partner-dashboard.png" width="180"> | <img src="Screenshots/partner-add-deal.png" width="180"> |

| Manage deals | Edit deal | Incoming orders | Order details |
|---|---|---|---|
| <img src="Screenshots/partner-deals.png" width="180"> | <img src="Screenshots/partner-edit-deal.png" width="180"> | <img src="Screenshots/partner-orders.png" width="180"> | <img src="Screenshots/partner-order-details.png" width="180"> |

| Sales & impact | Restaurant profile |
|---|---|
| <img src="Screenshots/partner-reports.png" width="180"> | <img src="Screenshots/partner-profile.png" width="180"> |

## Tech used

- React Native with Expo (SDK 58)
- React Navigation (native stack and bottom tabs)
- Firebase Authentication and Cloud Firestore
- Expo Camera, Image Picker, Image Manipulator and Local Authentication

## Dependencies

All packages are listed in `package.json` and get installed with `npm install`.

| Package | Used for |
|---|---|
| `expo`, `react`, `react-native` | The app itself |
| `@react-navigation/native`, `native-stack`, `bottom-tabs` | Moving between screens and the tab bars |
| `react-native-screens`, `react-native-safe-area-context` | Needed by React Navigation; keeps content clear of the notch |
| `firebase` | Login (Auth) and the database (Firestore) |
| `@react-native-async-storage/async-storage` | Keeps you logged in and saves the unlock setting on the phone |
| `expo-camera` | Scanning pickup QR codes |
| `expo-image-picker` | Taking or choosing photos |
| `expo-image-manipulator` | Making photos smaller before saving |
| `expo-local-authentication` | Face ID and fingerprint unlock |
| `react-native-qrcode-svg`, `react-native-svg` | Drawing the customer's QR code |
| `@expo/vector-icons`, `expo-font` | Icons |
| `expo-status-bar` | Status bar style |

## Project structure

```
FreshShare/
├── App.js
├── app.json               app name, icons and permission messages
├── assets/images/         food photos and onboarding images
├── Screenshots/           screenshots used in this README
└── src/
    ├── components/        reusable UI (buttons, inputs, deal cards, badges, photo viewer…)
    ├── config/            firebase.js (Firebase setup)
    ├── constants/         theme.js (colours, sizes, layout breakpoints)
    ├── data/              category list and small fixed values
    ├── navigation/        stack navigator, customer tabs and partner tabs
    ├── screens/           customer screens
    │   └── partner/       restaurant partner screens
    └── utils/             helpers (photos, favourites, biometrics, error messages)
```

## How to run

1. Install [Node.js](https://nodejs.org/) (LTS version) and the **Expo Go** app on your phone.
2. Clone the repo and install packages:
   ```
   git clone https://github.com/memadan122/FreshShare.git
   cd FreshShare
   npm install
   ```
3. Start the app:
   ```
   npx expo start
   ```
4. Scan the QR code with Expo Go (Android) or the Camera app (iPhone). You can also press `a` to open an Android emulator.

If your phone can't connect on the same Wi-Fi (for example on uni Wi-Fi), use `npx expo start --tunnel`.

### Trying the app

The app is already connected to my Firebase project, so it works straight away:

1. **Customer:** tap through onboarding, then **Sign up** and create an account.
2. **Partner:** on the login screen tap **Partner login → Register your business** and create a partner account with a different email.
3. As the partner, publish a deal. As the customer, reserve it. As the partner, scan the customer's QR code and mark the bag as picked up.

### Using your own Firebase project (optional)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com) and add a **Web app**.
2. Turn on **Authentication → Email/Password**.
3. Create a **Firestore Database** in production mode.
4. Paste the rules below into **Firestore → Rules** and publish them.
5. Replace the values in `src/config/firebase.js` with your project's `firebaseConfig`.

Everything works on the free Spark plan.

### Firestore security rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() {
      return request.auth != null;
    }
    function isPartner() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'partner';
    }

    // each user can only read and write their own profile
    match /users/{userId} {
      allow read, write: if signedIn() && request.auth.uid == userId;
    }

    // anyone can see deals, only the partner who owns a deal can change it
    match /deals/{dealId} {
      allow read: if true;
      allow create: if signedIn() && isPartner() && request.resource.data.partnerId == request.auth.uid;
      allow update, delete: if signedIn() && resource.data.partnerId == request.auth.uid;
      // customers can only change the bag count when they reserve
      allow update: if signedIn() && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['bagsLeft', 'sold']);
    }

    // customers create their own orders, partners see orders for their shop
    match /orders/{orderId} {
      allow create: if signedIn() && request.resource.data.customerId == request.auth.uid;
      allow read: if signedIn() && (resource.data.customerId == request.auth.uid || resource.data.partnerId == request.auth.uid);
      allow update: if signedIn() && resource.data.partnerId == request.auth.uid;
    }
  }
}
```

## Testing

I tested both apps in Expo Go on an Android phone. Bugs I found and fixed:

| Problem | Fix |
|---|---|
| The keyboard hid the business email and password fields | A shared `FormScrollView` keeps form fields above the keyboard |
| Permission errors when logging out | The app leaves its screens first, then signs out |
| A removed deal kept loading forever | It now shows "This deal is no longer available" |
| Icons needed a missing font package | `expo-doctor` found it and `expo-font` was installed |
| My phone couldn't reach the laptop on uni Wi-Fi | Run Expo in tunnel mode or use the laptop hotspot |

## Current status

**Milestone: Project 3 – final app (done)**

All screens from the Figma design are built for both the customer and partner sides, with real login, live Firestore data, camera features, responsive layout and animations.

Known limits and ideas for later:

- Payments are not real yet ("Paid" is shown but no money is taken)
- The map is a drawn layout, not a real map with your location
- Photos are stored small inside Firestore instead of Firebase Storage
- In Expo Go on iPhone, Face ID may fall back to the phone passcode; a full app build uses real Face ID
- Push notifications for pickup reminders are not added yet

## Author

Madan Bastakoti – ITC502 Mobile Development
