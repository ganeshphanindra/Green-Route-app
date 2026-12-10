import { TripHistoryItem } from '@/firebase/firestore';

export interface ReportExportOptions {
  format: 'pdf' | 'csv' | 'json';
  userEmail?: string;
  userName?: string;
}

/**
 * Export trip history as a formatted CSV file and trigger browser download
 */
export function exportTripsToCSV(
  trips: TripHistoryItem[],
  filename = 'GreenRoute_Travel_History.csv'
) {
  if (!trips || trips.length === 0) return;

  const headers = [
    'Trip ID',
    'Date',
    'Source',
    'Destination',
    'Vehicle',
    'Distance (km)',
    'Duration',
    'CO2 Emission (kg)',
    'CO2 Saved (kg)',
    'Fuel Saved (L)',
    'Money Saved (INR)',
    'Eco Score',
    'Recommendation',
  ];

  const rows = trips.map((t) => [
    `"${t.id || ''}"`,
    `"${t.date || ''}"`,
    `"${(t.source || '').replace(/"/g, '""')}"`,
    `"${(t.destination || '').replace(/"/g, '""')}"`,
    `"${t.vehicle || ''}"`,
    t.distance ?? 0,
    `"${t.duration || ''}"`,
    t.emission ?? 0,
    t.co2Saved ?? 0,
    t.fuel ?? 0,
    t.cost ?? 0,
    `"${t.ecoScore ?? ''}"`,
    `"${(t.recommendation || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export trip history as JSON backup file and trigger browser download
 */
export function exportTripsToJSON(
  trips: TripHistoryItem[],
  filename = 'GreenRoute_Travel_History.json'
) {
  if (!trips || trips.length === 0) return;

  const data = {
    app: 'GreenRoute Eco Mobility Platform',
    exportedAt: new Date().toISOString(),
    totalTrips: trips.length,
    trips: trips,
  };

  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export trip history as a printable PDF report window matching mobile app layout
 */
export function exportTripsToPDF(
  trips: TripHistoryItem[],
  userEmail = 'User',
  userName = 'Eco Explorer'
) {
  if (!trips || trips.length === 0) return;

  const totalDist = trips.reduce((sum, t) => sum + (t.distance || 0), 0);
  const totalEmission = trips.reduce((sum, t) => sum + (t.emission || 0), 0);
  const totalCo2Saved = trips.reduce((sum, t) => sum + (t.co2Saved || 0), 0);
  const totalFuel = trips.reduce((sum, t) => sum + (Number(t.fuel) || 0), 0);
  const totalCost = trips.reduce((sum, t) => sum + (Number(t.cost) || 0), 0);

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const dateStr = new Date().toLocaleString();

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>GreenRoute Travel History Report</title>
        <style>
          body {
            font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #1f2937;
            padding: 32px;
            margin: 0;
            background: #fff;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 3px solid #2e7d32;
            padding-bottom: 16px;
            margin-bottom: 24px;
          }
          .title {
            font-size: 24px;
            font-weight: 800;
            color: #2e7d32;
            margin: 0;
          }
          .subtitle {
            font-size: 13px;
            color: #6b7280;
            margin-top: 4px;
          }
          .user-info {
            text-align: right;
            font-size: 12px;
            color: #4b5563;
          }
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 12px;
            margin-bottom: 28px;
          }
          .summary-card {
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            border-radius: 12px;
            padding: 12px;
            text-align: center;
          }
          .summary-label {
            font-size: 11px;
            font-weight: 700;
            color: #166534;
            text-transform: uppercase;
          }
          .summary-val {
            font-size: 18px;
            font-weight: 800;
            color: #111827;
            margin-top: 4px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 16px;
            font-size: 12px;
          }
          th {
            background: #e8f5e9;
            color: #1b5e20;
            font-weight: 700;
            text-align: left;
            padding: 10px 12px;
            border: 1px solid #c8e6c9;
          }
          td {
            padding: 10px 12px;
            border: 1px solid #e5e7eb;
          }
          tr:nth-child(even) {
            background: #f9fafb;
          }
          .footer {
            margin-top: 32px;
            border-top: 1px solid #e5e7eb;
            padding-top: 16px;
            text-align: center;
            font-size: 11px;
            color: #9ca3af;
          }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">🌱 GreenRoute Travel Report</h1>
            <div class="subtitle">Official Eco Journey & Mobility Analytics Summary</div>
          </div>
          <div class="user-info">
            <div><strong>User:</strong> ${userName} (${userEmail})</div>
            <div><strong>Generated:</strong> ${dateStr}</div>
          </div>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-label">Total Trips</div>
            <div class="summary-val">${trips.length}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Distance Travelled</div>
            <div class="summary-val">${totalDist.toFixed(2)} km</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">CO₂ Saved</div>
            <div class="summary-val">${totalCo2Saved > 0 ? totalCo2Saved.toFixed(2) : Math.max(0, totalDist * 0.19 - totalEmission).toFixed(2)} kg</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Fuel / Money Saved</div>
            <div class="summary-val">₹${totalCost > 0 ? totalCost.toFixed(0) : Math.round(totalFuel * 100)}</div>
          </div>
        </div>

        <h3 style="font-size: 16px; font-weight: 700; color: #1f2937; margin-bottom: 8px;">Detailed Trip Logs</h3>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Source</th>
              <th>Destination</th>
              <th>Vehicle</th>
              <th>Dist (km)</th>
              <th>CO₂ Emission</th>
              <th>Eco Score</th>
            </tr>
          </thead>
          <tbody>
            ${trips
              .map(
                (t) => `
              <tr>
                <td>${t.date || 'N/A'}</td>
                <td><strong>${t.source}</strong></td>
                <td><strong>${t.destination}</strong></td>
                <td>${t.vehicle}</td>
                <td>${t.distance} km</td>
                <td>${t.emission} kg</td>
                <td>${t.ecoScore || 85}/100</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="footer">
          GreenRoute Sustainability Mobility Engine • Synced with Mobile & Web App
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
