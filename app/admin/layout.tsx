// Admin layout — bypasses site header/footer, full-screen portal
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[200] overflow-hidden bg-[#0B1120]">
      {children}
    </div>
  );
}
