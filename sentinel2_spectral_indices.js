// Sentinel-2 Spectral Indices Tutorial
// Calculates NDVI, NDWI, NDBI, and BSI from Sentinel-2 Surface Reflectance data

// 1. Define Area of Interest (AOI)
// Replace with your geometry or import from assets
var aoi = geometry; // Example: ee.Geometry.Rectangle([xmin, ymin, xmax, ymax]);

// 2. Cloud masking function (applied per image before compositing)
function maskS2clouds(image) {
  var qa = image.select('QA60');
  var cloudBitMask = 1 << 10;
  var cirrusBitMask = 1 << 11;
  var mask = qa.bitwiseAnd(cloudBitMask).eq(0)
      .and(qa.bitwiseAnd(cirrusBitMask).eq(0));
  return image.updateMask(mask)
      .select('B.*') // Keep optical bands only
      .divide(10000) // Scale reflectance to 0-1
      .copyProperties(image, ['system:time_start']);
}

// 3. Load Sentinel-2 collection, mask clouds, and create median composite
var composite = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterDate('2023-01-01', '2023-12-31') // Adjust date range as needed
  .filterBounds(aoi)
  .map(maskS2clouds)
  .median();

// Apply cloud mask (uncomment if needed)
// composite = maskS2clouds(composite);

// 4. Select spectral bands
var BLUE = composite.select('B2');
var GREEN = composite.select('B3');
var RED = composite.select('B4');
var NIR = composite.select('B8');
var SWIR1 = composite.select('B11');

// 5. Calculate NDVI (Normalized Difference Vegetation Index)
var NDVI = NIR.subtract(RED).divide(NIR.add(RED)).rename('NDVI');

// NDVI visualization parameters
var NDVI_params = {
  min: -0.5,
  max: 0.8,
  palette: ['000000','a50026','d73027','f46d43','fdae61', 'fee08b',
    'ffffbf','d9ef8b','a6d96a','66bd63','1a9850', '006837']
};

// 6. Calculate NDWI (Normalized Difference Water Index)
var NDWI = GREEN.subtract(NIR).divide(GREEN.add(NIR)).rename('NDWI');

// NDWI visualization parameters
var NDWI_params = {
  min: -0.5,
  max: 0.5,
  palette: ['000000', '0000FF', '0066FF', '00FFFF', '80FFFF', 'FFFFFF']
};

// 7. Calculate NDBI (Normalized Difference Built-up Index)
var NDBI = SWIR1.subtract(NIR).divide(SWIR1.add(NIR)).rename('NDBI');

// NDBI visualization parameters
var NDBI_params = {
  min: -0.50,
  max: 0.50,
  palette: ['0000FF', '00FFFF', 'FFFF00', 'FFA500', 'FF0000']
};

// 8. Calculate BSI (Bare Soil Index)
var BSI = SWIR1.add(RED)
  .subtract(NIR.add(BLUE))
  .divide(SWIR1.add(RED).add(NIR.add(BLUE)))
  .rename('BSI');

// BSI visualization parameters
var BSI_params = {
  min: -1,
  max: 1,
  palette: ['000000', '8B0000', 'A52A2A', 'FF991C', 'FBFF00', 'FFFC97']
};

// 9. Add layers to the map
Map.centerObject(aoi, 10); // Center map on AOI at zoom level 10

// Add true color base layer
Map.addLayer(composite.clip(aoi), 
  {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.3}, 'True Color');

// Add index layers
Map.addLayer(NDVI.clip(aoi), NDVI_params, 'NDVI');
Map.addLayer(NDWI.clip(aoi), NDWI_params, 'NDWI');
Map.addLayer(NDBI.clip(aoi), NDBI_params, 'NDBI');
Map.addLayer(BSI.clip(aoi), BSI_params, 'BSI');

// 10. Optional: Export results
Export.image.toDrive({
  image: NDVI.clip(aoi),
  description: 'NDVI_Export',
  scale: 10,
  region: aoi,
  maxPixels: 1e13,
  fileFormat: 'GeoTIFF'
});

// 11. Calculate statistics (example for NDVI)
var stats = NDVI.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: aoi,
  scale: 10,
  maxPixels: 1e9
});
print('NDVI Statistics', stats);
