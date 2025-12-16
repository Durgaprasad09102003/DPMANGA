export default function Stories() {
    const months = ["January 2025", "February 2025"];
  
    return (
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-semibold mb-6">Monthly Editions</h2>
  
        <ul className="space-y-4">
          {months.map((month) => (
            <li key={month} className="p-4 border rounded-lg">
              {month}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  