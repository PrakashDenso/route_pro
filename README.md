# RoutePro - AI-Powered Route Optimization

This is a Next.js application built with Firebase Studio that provides intelligent route optimization solutions.

## Features

- **Capacitated Route Planning**: Optimize routes based on vehicle capacity constraints.
- **Time Window & Profit Optimization**: Plan routes considering delivery time windows, priority, and profitability.
- **Interactive Map Display**: Visualize routes and delivery locations.

## Getting Started

First, install the dependencies:

```bash
npm install
```

Next, you need to set up your Google Maps API key. This is required for the map display feature.

1.  Create a file named `.env.local` in the root of your project.
2.  Add your Google Maps API key to this file:

    ```
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
    ```

    You can obtain an API key from the [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/overview). You will need to enable the "Maps JavaScript API" and "Geocoding API".

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

You can start by exploring the features in `src/app/page.tsx`.
