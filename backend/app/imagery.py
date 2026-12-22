import numpy as np


def compute_spectral_indices(red_band: np.ndarray, nir_band: np.ndarray, swir_band: np.ndarray, baseline_ndbi: float = 0.05) -> dict:
    eps = 1e-6
    ndvi = (nir_band - red_band) / (nir_band + red_band + eps)
    ndbi = (swir_band - nir_band) / (swir_band + nir_band + eps)

    ndvi_mean = round(float(np.mean(ndvi)), 3)
    ndbi_mean = round(float(np.mean(ndbi)), 3)
    urban_change_pct = round(max(0.0, (ndbi_mean - baseline_ndbi) * 100.0), 2)

    if ndvi_mean >= 0.45:
        land_class = "DENSE_VEGETATION"
    elif ndbi_mean >= 0.15:
        land_class = "URBAN_EXPANSION"
    else:
        land_class = "MIXED_PERIURBAN"

    return {
        "ndvi_mean": ndvi_mean,
        "ndbi_mean": ndbi_mean,
        "urban_change_pct": urban_change_pct,
        "land_class": land_class,
    }


def generate_synthetic_tile(mode: str = "urban_growth") -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    if mode == "forest":
        red = np.full((32, 32), 0.08, dtype=np.float32)
        nir = np.full((32, 32), 0.62, dtype=np.float32)
        swir = np.full((32, 32), 0.14, dtype=np.float32)
    elif mode == "mixed":
        red = np.full((32, 32), 0.16, dtype=np.float32)
        nir = np.full((32, 32), 0.34, dtype=np.float32)
        swir = np.full((32, 32), 0.32, dtype=np.float32)
    elif mode == "urban_growth":
        red = np.full((32, 32), 0.24, dtype=np.float32)
        nir = np.full((32, 32), 0.28, dtype=np.float32)
        swir = np.full((32, 32), 0.48, dtype=np.float32)
    else:
        raise ValueError(f"Unsupported mode '{mode}'. Use 'urban_growth', 'forest', or 'mixed'.")
    return red, nir, swir
