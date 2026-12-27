// Panel del blog. noindex: no aparece en Google. Su protección es el inicio de sesión.
export const metadata = {
  title: { absolute: "Panel del blog" },
  robots: { index: false, follow: false, nocache: true },
};

export default function PanelLayout({ children }) {
  return <div className="container-site min-h-[70svh] py-8 text-tinta md:py-12">{children}</div>;
}
