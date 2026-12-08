import './globals.css';

export const metadata = {
  title: 'How are you, Earth?',
  description:
    'Ask Earth how it is doing — live global temperature, sea ice, earthquakes, volcanoes, weather, space weather, and more, answered by the planet itself.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
