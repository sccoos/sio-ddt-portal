"""Convert the supplied disposal-site polygons for static MapLibre rendering."""
from pathlib import Path
from hashlib import sha256
import json

import geopandas as gpd
from shapely.geometry import mapping

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/source/disposal-sites-sccwrp-1973'
OUTPUT = ROOT / 'public/data/disposal-sites'
BASE = 'Disposal_Sites_14_SCCWRP_1973'


def main():
    frame = gpd.read_file(SOURCE / f'{BASE}.shp', engine='pyogrio')
    if frame.crs is None:
        raise ValueError('Source CRS must be explicitly defined')
    if (len(frame) != 14 or set(frame.geom_type) != {'Polygon'} or
        not frame.is_valid.all() or frame.is_empty.any() or frame.geometry.isna().any()):
        raise ValueError('Expected 14 valid, nonempty disposal-site polygons')
    if sorted(frame.Site_Numbe.tolist()) != list(range(1, 15)):
        raise ValueError('Expected unique site numbers 1 through 14')
    source_crs = frame.crs.to_string()
    geographic = frame.to_crs(4326)
    features = []
    for _, row in geographic.iterrows():
        features.append({
            'type': 'Feature', 'id': f'site-{int(row.Site_Numbe)}',
            # Preserve original attribute labels/values; geometry controls map placement.
            'properties': {'Site_Numbe': int(row.Site_Numbe),
                           'Latitude': float(row.Latitude), 'Longitude': float(row.Longitude)},
            'geometry': mapping(row.geometry),
        })
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / 'disposal-sites-sccwrp-1973.geojson').write_text(json.dumps({
        'type': 'FeatureCollection', 'features': features,
    }, indent=2, allow_nan=False) + '\n')
    metadata = {
        'dataset_label': 'Disposal Sites 14 SCCWRP 1973 (source filename)',
        'source_directory': str(SOURCE.relative_to(ROOT)),
        'source_files': {path.name: {'sha256': sha256(path.read_bytes()).hexdigest()}
                         for path in sorted(SOURCE.iterdir()) if path.is_file()},
        'source_crs': source_crs, 'output_crs': 'EPSG:4326', 'crs_inferred': False,
        'feature_count': len(features), 'geometry_type': 'Polygon',
        'bounds_west_south_east_north': geographic.total_bounds.tolist(),
        'coordinate_count': sum(len(geometry.exterior.coords) + sum(len(ring.coords) for ring in geometry.interiors)
                                for geometry in geographic.geometry),
        'geometry_treatment': 'All polygon boundaries and rings retained; no simplification or coordinate swapping.',
        'attribute_note': 'Source Latitude values resemble longitudes and Longitude values resemble latitudes. Original names and values are preserved; these fields are not used to position the polygons.',
        'display': {'scope': 'Always present on the map, independently of topic/subtab selection',
                    'interaction': 'None', 'fill_color': '#ffffff', 'fill_opacity': 0.08,
                    'outline_color': '#ffffff', 'outline_opacity': 0.9, 'outline_width_pixels': 1.25,
                    'label': 'Site {Site_Numbe}', 'label_color': '#ffffff',
                    'label_size_pixels': 13, 'label_halo_color': '#17303e',
                    'label_halo_width_pixels': 1.25,
                    'map_attribution': 'Basemap attribution only; dataset provenance retained in this metadata.'},
    }
    (OUTPUT / 'disposal-sites-sccwrp-1973.metadata.json').write_text(json.dumps(metadata, indent=2) + '\n')
    reread = gpd.read_file(OUTPUT / 'disposal-sites-sccwrp-1973.geojson', engine='pyogrio')
    if len(reread) != len(geographic) or reread.crs.to_epsg() != 4326:
        raise ValueError('GeoJSON feature count or CRS changed')
    for i in range(len(geographic)):
        if not geographic.geometry.iloc[i].equals_exact(reread.geometry.iloc[i], 0):
            raise ValueError(f'Geometry changed for source row {i + 1}')
        for field in ['Site_Numbe', 'Latitude', 'Longitude']:
            if geographic.iloc[i][field] != reread.iloc[i][field]:
                raise ValueError(f'Attribute changed for source row {i + 1}: {field}')
    print(f'Validated {len(features)} polygons and {metadata["coordinate_count"]} coordinates; source CRS {source_crs}.')


if __name__ == '__main__':
    main()
