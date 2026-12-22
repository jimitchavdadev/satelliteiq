from fastapi.testclient import TestClient
from app.imagery import compute_spectral_indices, generate_synthetic_tile
from app.main import app


def test_spectral_ndvi_ndbi_classification():
    r1, n1, s1 = generate_synthetic_tile("forest")
    f_res = compute_spectral_indices(r1, n1, s1)
    assert f_res["land_class"] == "DENSE_VEGETATION"
    assert f_res["ndvi_mean"] > 0.5

    r2, n2, s2 = generate_synthetic_tile("urban_growth")
    assert compute_spectral_indices(r2, n2, s2)["land_class"] == "URBAN_EXPANSION"

    r3, n3, s3 = generate_synthetic_tile("mixed")
    assert compute_spectral_indices(r3, n3, s3)["land_class"] == "MIXED_PERIURBAN"


def test_satelliteiq_api_process_verify_delete_and_404():
    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post(
            "/api/imagery/process",
            json={"tile_id": "S2B-99", "region_name": "Delta Zone", "capture_date": "2026-12-20", "mode": "urban_growth"},
        )
        assert res.status_code == 201
        tid = res.json()["id"]

        bad = client.post("/api/imagery/process", json={"tile_id": "S2B-99", "region_name": "X", "mode": "invalid"})
        assert bad.status_code == 422

        ver = client.post(f"/api/imagery/tiles/{tid}/verify")
        assert ver.status_code == 200 and ver.json()["verified"] is True
        assert client.post("/api/imagery/tiles/999999/verify").status_code == 404

        dl = client.delete(f"/api/imagery/tiles/{tid}")
        assert dl.status_code == 200 and dl.json()["deleted"] is True
        assert client.delete("/api/imagery/tiles/999999").status_code == 404
