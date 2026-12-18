export const inputCls =
  "w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand";
export const btnCls =
  "rounded bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2";
export const dangerBtnCls = "text-sm text-red-700 hover:underline";

export function Card({ title, children, className = "" }) {
  return (
    <section className={`mb-8 rounded border border-stone-300 bg-white p-5 ${className}`}>
      {title && <h3 className="mb-4 text-base font-semibold">{title}</h3>}
      {children}
    </section>
  );
}

export function Note({ error, ok }) {
  if (error) return <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>;
  if (ok) return <p className="mb-4 rounded bg-brand-soft px-3 py-2 text-sm text-brand-dark">{ok}</p>;
  return null;
}

export function Field({ label, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-stone-600">{label}</span>
      {children}
    </label>
  );
}

export function Table({ head, children, empty }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-stone-300 text-stone-600">
            {head.map((h) => (
              <th key={h} className="py-2 pr-4 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {empty && <p className="py-4 text-sm text-stone-500">{empty}</p>}
    </div>
  );
}

export const Td = ({ children }) => <td className="border-b border-stone-100 py-2 pr-4">{children}</td>;
