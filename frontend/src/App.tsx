import { useCallback, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:14904';

interface Tile {
  id: number;
  tile_id: string;
  region_name: string;
  capture_date: string;
  ndvi_mean: number;
  ndbi_mean: number;
  urban_change_pct: number;
  land_class: string;
  review_status: string;
}

interface Overview {
  metrics: { total_tiles: number; urban_expansion_alerts: number; avg_ndvi: number };
  tiles: Tile[];
}

export default function App() {
  const [data, setData] = useState<Overview | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [landFilter, setLandFilter] = useState('ALL');
  const [tileId, setTileId] = useState('S2B-T18TWL-11');
  const [regionName, setRegionName] = useState('South Harbor Belt');
  const [captureDate, setCaptureDate] = useState('2026-12-20');
  const [mode, setMode] = useState('urban_growth');

  const refresh = useCallback(async (filterClass = landFilter) => {
    setErrorMsg('');
    try {
      const qs = filterClass !== 'ALL' ? `?land_class=${encodeURIComponent(filterClass)}` : '';
      const res = await fetch(`${API_URL}/api/imagery/overview${qs}`);
      if (!res.ok) throw new Error(`Failed to load imagery catalogue (${res.status})`);
      setData(await res.json());
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to reach SatelliteIQ API.');
    }
  }, [landFilter]);

  useEffect(() => { refresh(); }, [refresh]);

  async function processTile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErrorMsg(''); setStatusMsg('');
    try {
      const res = await fetch(`${API_URL}/api/imagery/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tile_id: tileId, region_name: regionName, capture_date: captureDate, mode }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof body?.detail === 'string' ? body.detail : `Processing failed (${res.status})`);
      setStatusMsg(`Tile ${tileId} classified as ${body.land_class} (NDVI ${body.ndvi_mean}).`);
      await refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Processing failed.');
    } finally { setBusy(false); }
  }

  async function verifyTile(id: number) {
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/api/imagery/tiles/${id}/verify`, { method: 'POST' });
      if (!res.ok) throw new Error(`Verify failed (${res.status})`);
      setStatusMsg(`Tile #${id} verified.`);
      await refresh();
    } catch (err) { setErrorMsg(err instanceof Error ? err.message : 'Verify failed.'); }
  }

  async function deleteTile(id: number) {
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/api/imagery/tiles/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      await refresh();
    } catch (err) { setErrorMsg(err instanceof Error ? err.message : 'Delete failed.'); }
  }

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <style>{`
        .siq-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 24px; }
        .siq-main { display: grid; grid-template-columns: 1.7fr 1fr; gap: 20px; }
        @media (max-width: 768px) { .siq-kpis { grid-template-columns: 1fr; } .siq-main { grid-template-columns: 1fr; } }
      `}</style>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#38bdf8', fontSize: 28 }}>SatelliteIQ</h1>
        <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>Spectral Tile Processing, NDVI/NDBI Change Detection &amp; Land-Use Review</p>
      </header>

      {errorMsg && <div role="alert" style={{ padding: 12, background: '#450a0a', color: '#fecaca', borderLeft: '4px solid #ef4444', borderRadius: 6, marginBottom: 16 }}>{errorMsg}</div>}
      {statusMsg && <div role="status" style={{ padding: 12, background: '#1e293b', borderLeft: '4px solid #38bdf8', borderRadius: 6, marginBottom: 16 }}>{statusMsg}</div>}

      {data && (
        <>
          <section className="siq-kpis">
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Catalogued Tiles</div>
              <div style={{ fontSize: 26, fontWeight: 700 }}>{data.metrics.total_tiles}</div>
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Urban Expansion Alerts</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#f87171' }}>{data.metrics.urban_expansion_alerts}</div>
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Mean NDVI</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#34d399' }}>{data.metrics.avg_ndvi}</div>
            </div>
          </section>

          <section className="siq-main">
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937', minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: 18 }}>Imagery Catalogue &amp; Change Detection</h2>
                <select aria-label="Filter by land class" value={landFilter} onChange={(e) => { setLandFilter(e.target.value); refresh(e.target.value); }} style={{ padding: 6, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155', fontSize: 12 }}>
                  <option value="ALL">All Classes</option>
                  <option value="DENSE_VEGETATION">DENSE_VEGETATION</option>
                  <option value="URBAN_EXPANSION">URBAN_EXPANSION</option>
                  <option value="MIXED_PERIURBAN">MIXED_PERIURBAN</option>
                </select>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid #1f2937' }}>
                      <th style={{ padding: 8 }}>Tile</th><th style={{ padding: 8 }}>Region</th><th style={{ padding: 8 }}>NDVI</th><th style={{ padding: 8 }}>Class</th><th style={{ padding: 8 }}>Review</th><th style={{ padding: 8 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.tiles.map((t) => (
                      <tr key={t.id} style={{ borderBottom: '1px solid #1e293b' }}>
                        <td style={{ padding: 8, fontWeight: 700 }}>{t.tile_id}</td>
                        <td style={{ padding: 8 }}>{t.region_name}</td>
                        <td style={{ padding: 8 }}>{t.ndvi_mean}</td>
                        <td style={{ padding: 8, color: t.land_class === 'URBAN_EXPANSION' ? '#fbbf24' : '#34d399' }}>{t.land_class}</td>
                        <td style={{ padding: 8 }}>
                          {t.review_status === 'PENDING_REVIEW' ? (
                            <button onClick={() => verifyTile(t.id)} style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#10b981', color: '#052e16', fontWeight: 700, cursor: 'pointer' }}>Verify</button>
                          ) : <span style={{ color: '#34d399' }}>{t.review_status}</span>}
                        </td>
                        <td style={{ padding: 8 }}><button aria-label={`Delete ${t.tile_id}`} onClick={() => deleteTile(t.id)} style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: 16 }}>×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Process Satellite Tile</h2>
              <form onSubmit={processTile} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  Tile ID <input required minLength={3} value={tileId} onChange={(e) => setTileId(e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                </label>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  Region <input required minLength={2} value={regionName} onChange={(e) => setRegionName(e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                </label>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  Capture Date <input type="date" required value={captureDate} onChange={(e) => setCaptureDate(e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                </label>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  Spectral Mode
                  <select value={mode} onChange={(e) => setMode(e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }}>
                    <option value="urban_growth">Urban Growth Tile</option>
                    <option value="forest">Dense Vegetation Tile</option>
                    <option value="mixed">Mixed Peri-Urban Tile</option>
                  </select>
                </label>
                <button type="submit" disabled={busy} style={{ padding: 10, borderRadius: 8, border: 'none', background: '#38bdf8', color: '#0f172a', fontWeight: 700, cursor: 'pointer', opacity: busy ? 0.6 : 1 }}>
                  {busy ? 'Processing...' : 'Run Spectral Analysis'}
                </button>
              </form>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
