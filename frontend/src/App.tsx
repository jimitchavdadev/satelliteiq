import { useEffect, useState } from 'react';

const API_URL = 'http://127.0.0.1:14904';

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
  const [tileId, setTileId] = useState('S2B-T18TWL-11');
  const [regionName, setRegionName] = useState('South Harbor Belt');
  const [mode, setMode] = useState('urban_growth');

  async function refresh() {
    const res = await fetch(`${API_URL}/api/imagery/overview`);
    setData(await res.json());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function processTile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/imagery/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tile_id: tileId, region_name: regionName, capture_date: '2026-12-20', mode }),
    });
    if (res.ok) {
      const body = await res.json();
      setStatusMsg(`Tile ${tileId} classified as ${body.land_class} (NDVI ${body.ndvi_mean}).`);
      await refresh();
    }
  }

  async function verifyTile(id: number) {
    const res = await fetch(`${API_URL}/api/imagery/tiles/${id}/verify`, { method: 'POST' });
    if (res.ok) {
      setStatusMsg(`Tile #${id} verified.`);
      await refresh();
    }
  }

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#38bdf8', fontSize: 28 }}>SatelliteIQ</h1>
        <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>Spectral Tile Processing, NDVI/NDBI Change Detection &amp; Land-Use Review</p>
      </header>

      {statusMsg && <div style={{ padding: 12, background: '#1e293b', borderLeft: '4px solid #38bdf8', borderRadius: 6, marginBottom: 16 }}>{statusMsg}</div>}

      {data && (
        <>
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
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

          <section style={{ display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: 20 }}>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Imagery Catalogue &amp; Change Detection</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid #1f2937' }}>
                    <th style={{ padding: 8 }}>Tile</th>
                    <th style={{ padding: 8 }}>Region</th>
                    <th style={{ padding: 8 }}>NDVI</th>
                    <th style={{ padding: 8 }}>Class</th>
                    <th style={{ padding: 8 }}>Review</th>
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
                          <button onClick={() => verifyTile(t.id)} style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#10b981', color: '#052e16', fontWeight: 700, cursor: 'pointer' }}>
                            Verify
                          </button>
                        ) : (
                          <span style={{ color: '#34d399' }}>{t.review_status}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Process Satellite Tile</h2>
              <form onSubmit={processTile} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input value={tileId} onChange={(e) => setTileId(e.target.value)} placeholder="Tile ID" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                <input value={regionName} onChange={(e) => setRegionName(e.target.value)} placeholder="Region" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                <select value={mode} onChange={(e) => setMode(e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }}>
                  <option value="urban_growth">Urban Growth Tile</option>
                  <option value="forest">Dense Vegetation Tile</option>
                </select>
                <button type="submit" style={{ padding: 10, borderRadius: 8, border: 'none', background: '#38bdf8', color: '#0f172a', fontWeight: 700, cursor: 'pointer' }}>
                  Run Spectral Analysis
                </button>
              </form>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
