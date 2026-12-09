"use client";

export function PrintReportButton() {
  return (
    <button className="admin-button" type="button" onClick={() => window.print()}>
      Cetak / simpan PDF
    </button>
  );
}
