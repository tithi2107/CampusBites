import { useEffect, useState } from "react";
import { getDailySales, getOrderSalesRecords } from "../../api/reports";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { BarChart3 } from "lucide-react";
import { formatCAD, getCanadaDateString } from "../../utils/formatters";

export default function SalesRecordsPage() {
  const [date, setDate] = useState(getCanadaDateString());
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([getDailySales(date), getOrderSalesRecords(date)]).then(([summaryData, recordsData]) => {
      setSummary(summaryData);
      setRecords(recordsData);
      setIsLoading(false);
    });
  }, [date]);

  return (
    <div>
      <input className="form-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ marginBottom: 16 }} />

      {isLoading ? <LoadingSpinner /> : (
        <>
          <p style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
            Figures reflect completed (picked-up) order records. Payment happens in person at the canteen — these are not verified online payment transactions.
          </p>
          <div className="grid grid-cols-2" style={{ marginBottom: 20 }}>
            <div className="card stat-card"><span className="stat-label">Completed Orders</span><span className="stat-value">{summary.total_completed_orders}</span></div>
            <div className="card stat-card"><span className="stat-label">Total Sales</span><span className="stat-value">{formatCAD(summary.total_sales_amount)}</span></div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ marginTop: 0 }}>Items Sold</h3>
            {summary.items_sold.length === 0 ? <EmptyState icon={BarChart3} title="No sales recorded for this date" /> : (
              <table className="table">
                <thead><tr><th>Item</th><th>Quantity Sold</th><th>Amount</th></tr></thead>
                <tbody>
                  {summary.items_sold.map((i) => <tr key={i.name}><td>{i.name}</td><td>{i.quantity_sold}</td><td>{formatCAD(i.amount)}</td></tr>)}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Order Records</h3>
            {records.length === 0 ? <EmptyState title="No completed orders for this date" /> : (
              <table className="table">
                <thead><tr><th>Token</th><th>Student</th><th>Pickup Time</th><th>Total</th></tr></thead>
                <tbody>
                  {records.map((r) => <tr key={r.id}><td>{r.token}</td><td>{r.student_name}</td><td>{r.pickup_start_time} - {r.pickup_end_time}</td><td>{formatCAD(r.total_amount)}</td></tr>)}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
