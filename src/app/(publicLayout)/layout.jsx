import Navbar from "@/app/component/Navbar";
import Footer from "@/app/component/Footer";

export default function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-[calc(100vh-112px)]">
        {children}
      </main>
      <Footer />
    </>
  );
}
