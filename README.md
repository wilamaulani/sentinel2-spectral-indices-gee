# Sentinel-2 Spectral Indices in Google Earth Engine

This repository provides a Google Earth Engine (GEE) JavaScript script to calculate, visualize, and export four widely used spectral indices from **Sentinel-2 Surface Reflectance** imagery: **NDVI**, **NDWI**, **NDBI**, and **BSI**. These indices support land cover monitoring, environmental assessment, and preliminary spatial analysis in remote sensing workflows.

## Spectral Indices Included

| Index | Full Name | Formula (Sentinel-2 Bands) | Primary Application |
| :--- | :--- | :--- | :--- |
| **NDVI** | Normalized Difference Vegetation Index | `(B8 - B4) / (B8 + B4)` | Vegetation health, biomass, and canopy cover monitoring |
| **NDWI** | Normalized Difference Water Index | `(B3 - B8) / (B3 + B8)` | Surface water detection and moisture assessment |
| **NDBI** | Normalized Difference Built-up Index | `(B11 - B8) / (B11 + B8)` | Built-up areas and urban expansion mapping |
| **BSI** | Bare Soil Index | `((B11 + B4) - (B8 + B2)) / ((B11 + B4) + (B8 + B2))` | Exposed soil, land clearing, and fallow land detection |

## Dataset & Bands Used

- **Collection:** `COPERNICUS/S2_SR_HARMONIZED` (Sentinel-2 Level-2A Surface Reflectance)
- **Spectral Bands:** `B2` (Blue, 10 m), `B3` (Green, 10 m), `B4` (Red, 10 m), `B8` (NIR, 10 m), `B11` (SWIR-1, 20 m)
- **Quality Band:** `QA60` (bit 10 for opaque clouds, bit 11 for cirrus clouds)

> **Note:** Band `B11` has a native spatial resolution of 20 m and is automatically resampled by GEE when combined with 10 m bands for visualization and export at 10 m scale.

## Key Features

- **Cloud & Cirrus Masking:** Uses the `QA60` bitmask band prior to compositing.
- **Temporal Median Composite:** Filters imagery by date range and Area of Interest (AOI), reducing noise from residual clouds and shadows.
- **Custom Visualization Palettes:** Displays a True Color (`B4-B3-B2`) base layer alongside all four spectral indices.
- **Summary Statistics:** Computes mean and standard deviation for NDVI over the AOI using `reduceRegion`.
- **GeoTIFF Export:** Ready-to-run `Export.image.toDrive` block to export NDVI at 10 m resolution.

## How to Run

1. Open the [Google Earth Engine Code Editor](https://code.earthengine.google.com/).
2. Copy and paste the contents of `sentinel2_spectral_indices.js` into a new script.
3. Define your Area of Interest (AOI) by drawing a polygon named `geometry` in the map viewer, importing an asset, or replacing `var aoi = geometry;` with coordinates (e.g., `ee.Geometry.Rectangle([xmin, ymin, xmax, ymax])`).
4. Adjust the start and end dates in `.filterDate('2023-01-01', '2023-12-31')` as needed.
5. Click **Run** to view the map layers and print NDVI statistics in the **Console**.
6. *(Optional)* Open the **Tasks** tab and click **Run** next to `NDVI_Export` to save the GeoTIFF to Google Drive.

## Customizing for Other Indices

To export or calculate statistics for **NDWI**, **NDBI**, or **BSI**, replace `NDVI` inside `Export.image.toDrive()` and `reduceRegion()` with the target variable name (`NDWI`, `NDBI`, or `BSI`).

## License

This project is open source and available under the [MIT License](LICENSE).

## Author

**Wila Fitria Maulani, S.Agr.**  
Remote Sensing & GIS | Soil Science Master's Candidate, Universitas Padjadjaran  
- Portfolio: [bit.ly/PortofolioWilaMaulani](https://bit.ly/PortofolioWilaMaulani)  
- LinkedIn: [linkedin.com/in/wilamaulani](https://linkedin.com/in/wilamaulani)  
- Email: maulaniwila@gmail.com
