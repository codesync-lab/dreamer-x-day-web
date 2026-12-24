// /allblogs. Header and footer like every other public page: it used to
// render the bare section, so the page had no navigation, no way back home
// and no footer links.
import Header from "../components/Header";
import Footer from "../components/Footer";
import AllBlogSection from "../sections/AllBlogsSection";

export default function AllBlogsPage() {
  return (
    <>
      <Header />
      <main className="pt-12">
        <AllBlogSection />
      </main>
      <Footer />
    </>
  );
}
