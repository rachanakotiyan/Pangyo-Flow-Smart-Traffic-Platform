import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

type LayoutProps = {
  children: React.ReactNode;
};

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#ececf1]">
      <Sidebar />

      <main className="flex-1 p-6 overflow-y-auto">
        <Navbar />

        <div>{children}</div>
      </main>
    </div>
  );
}