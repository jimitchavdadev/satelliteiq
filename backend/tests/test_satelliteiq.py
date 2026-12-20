from fastapi.testclient import TestClient
from app.imagery import compute_spectral_indices, generate_synthetic_tile
from app.main import app


def test_spectral_ndvi_ndbi_classification():
    r1, n1, s1 = generate_synthetic_tile("forest")
    f_res = compute_spectral_indices(r1, n1, s1)
    assert f_res["land_class"] == "DENSE_VEGETATION"
    assert f_res["ndvi_mean"] > 0.5

    r2, n2, s2 = generate_synthetic_tile("urban_growth")
    u_res = compute_spectral_indices(r2, n2, s2)
    assert u_res["land_class"] == "URBAN_EXPANSION"


def test_satelliteiq_api_process_and_verify():
    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post(
            "/api/imagery/process",
            json={"tile_id": "S2B-99", "region_name": "Delta Zone", "mode": "urban_growth"},
        )
        assert res.status_code == 200
        tid = res.json()["id"]
        ver = client.post(f"/api/imagery/tiles/{tid}/verify")
        assert ver.status_code == 200
        assert ver.json()["verified"] is True
