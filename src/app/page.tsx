import Header from "@/components/feature/header";
import SimpleMap from "@/components/feature/simple-map";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <SimpleMap />
        </div>
      </main>
    </div>
  );
}
