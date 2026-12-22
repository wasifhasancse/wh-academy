import { Montserrat, Sora } from "next/font/google";
import { Toast } from "@heroui/react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata = {
  title: {
    template: "%s | WH Academy",
    default: "WH Academy — Course Enrollment & Learning Platform",
  },
  description:
    "Explore practical courses, enroll effortlessly, and learn from instructors through structured video lessons on WH Academy.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${montserrat.variable} ${sora.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-white text-slate-800"
      >
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toast.Provider />
      </body>
    </html>
  );
}
