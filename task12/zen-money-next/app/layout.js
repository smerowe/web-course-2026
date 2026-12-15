import "./globals.css";

export const metadata = {
  title: "Zen-Money",
  description: "Личный финансовый учёт",
};

export default function RootLayout({ children }) {
  return (
      <html lang="ru">
      <body>{children}</body>
      </html>
  );
}