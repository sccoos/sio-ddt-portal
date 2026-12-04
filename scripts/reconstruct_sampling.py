"""Reconstruct the reviewed sampling dataset without changing supplied source bytes.

Run from any directory: python3 scripts/reconstruct_sampling.py
Uses the current research metadata from src/data/research-efforts.ts via Node.
"""
from collections import Counter
from hashlib import sha256
from pathlib import Path
import json
import math
import struct
import subprocess
import zipfile

import geopandas as gpd
from shapely.geometry import MultiPoint, mapping

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/source/ddt-completed-sampling'
OUTPUT = ROOT / 'public/data/completed-sampling'
BASENAME = 'ddt_completed_sampling_research'


def read_dbf(path):
    raw = path.read_bytes()
    count, header_size, record_size = struct.unpack_from('<IHH', raw, 4)
    fields, position, offset = [], 32, 1
    while position < header_size and raw[position] != 13:
        field = raw[position:position + 32]
        name = field[:11].split(b'\0')[0].decode('ascii')
        if chr(field[11]) != 'C':
            raise ValueError(f'Unexpected non-text source field: {name}')
        fields.append((name, offset, field[16]))
        offset += field[16]
        position += 32
    if offset != record_size or len(raw) not in (header_size + count * record_size,
                                                header_size + count * record_size + 1):
        raise ValueError('Unexpected DBF record layout or file length')
    rows = []
    for index in range(count):
        record = raw[header_size + index * record_size:header_size + (index + 1) * record_size]
        if record[:1] != b' ':
            raise ValueError('Deleted source rows need explicit review before reconstruction')
        # Source bytes are ASCII; cp1252 also handles the declared 0x57 codepage.
        rows.append({name: record[start:start + size].decode('cp1252').rstrip(' ')
                     for name, start, size in fields})
    return rows, [name for name, _, _ in fields]


def read_multipoints(path):
    raw = path.read_bytes()
    if (struct.unpack_from('>i', raw, 0)[0] != 9994 or
        struct.unpack_from('>i', raw, 24)[0] * 2 != len(raw) or
        struct.unpack_from('<2i', raw, 28) != (1000, 8)):
        raise ValueError('Expected a complete 2D MultiPoint shapefile')
    records, position = [], 100
    while position < len(raw):
        number, words = struct.unpack_from('>2i', raw, position)
        start, end = position + 8, position + 8 + words * 2
        if end > len(raw) or struct.unpack_from('<i', raw, start)[0] != 8:
            raise ValueError(f'Invalid MultiPoint record {number}')
        count = struct.unpack_from('<i', raw, start + 36)[0]
        if number != len(records) + 1 or count < 1 or 40 + count * 16 != words * 2:
            raise ValueError(f'Unexpected MultiPoint record layout: {number}')
        records.append([struct.unpack_from('<2d', raw, start + 40 + i * 16)
                        for i in range(count)])
        position = end
    return records


def research_metadata():
    result = subprocess.run([
        'node', '--experimental-strip-types', '--input-type=module', '-e',
        'import {researchEfforts} from "./src/data/research-efforts.ts"; '
        'process.stdout.write(JSON.stringify(researchEfforts));'
    ], cwd=ROOT, check=True, capture_output=True, text=True)
    return json.loads(result.stdout)


def main():
    review = json.loads((SOURCE / 'research-mapping.json').read_text())
    base = review['source_basename']
    source_rows, source_fields = read_dbf(SOURCE / f'{base}.dbf')
    source_points = read_multipoints(SOURCE / f'{base}.shp')
    groups = review['groups']
    if len(source_rows) != len(source_points) or len(groups) != len(source_rows):
        raise ValueError('Attribute, geometry, and reviewed mapping counts differ')
    if sorted(g['source_record'] for g in groups) != list(range(1, len(groups) + 1)):
        raise ValueError('Every source record must be mapped exactly once')
    policy = review['coordinate_policy']
    if policy['output_crs'] != 'EPSG:4326' or not policy['preserve_repeated_points'] or not policy['preserve_outliers']:
        raise ValueError('Coordinate policy differs from the approved reconstruction')
    swapped = set(policy['swapped_source_records'])
    research = research_metadata()
    rows, geometries, metadata_groups = [], [], []
    for group in sorted(groups, key=lambda item: item['source_record']):
        record = group['source_record']
        source, points = source_rows[record - 1], source_points[record - 1]
        effort = research[group['research_effort_id']]
        normalized = [(y, x) if record in swapped else (x, y) for x, y in points]
        if not all(math.isfinite(x) and math.isfinite(y) and -180 <= x <= 180 and -90 <= y <= 90
                   for x, y in normalized):
            raise ValueError(f'Record {record} is not valid longitude/latitude after approved correction')
        geometry = MultiPoint(normalized)
        if not geometry.is_valid:
            raise ValueError(f'Invalid geometry in record {record}')
        row = {
            **source,
            'group_id': f'sampling-{record:02d}',
            'src_row': record,
            'effort_id': group['research_effort_id'],
            'effort_no': effort['number'],
            'eff_title': effort['title'],
            'eff_short': effort['shortTitle'],
            'eff_pis': ', '.join(person['name'] for person in effort['researchers']),
            'pi_urls': ' | '.join(person['profileUrl'] for person in effort['researchers']),
            'map_state': group['status'],
            'map_basis': group['basis'],
            'n_points': len(normalized),
            'n_unique': len(set(normalized)),
            'axis_swap': int(record in swapped),
            'crs_infer': 1,
        }
        # Prevent silent shapefile field-name or string truncation.
        if any(len(name) > 10 for name in row):
            raise ValueError('A shapefile field name exceeds 10 characters')
        if any(isinstance(value, str) and len(value.encode('utf-8')) > 254 for value in row.values()):
            raise ValueError(f'A text value exceeds the DBF limit in record {record}')
        rows.append(row)
        geometries.append(geometry)
        metadata_groups.append({
            'group_id': row['group_id'], 'source_record': record,
            'association': group, 'research_effort': effort,
            'original_attributes': source,
            'geometry': {'type': 'MultiPoint', 'point_entries': len(normalized),
                         'unique_locations': len(set(normalized)), 'axis_swapped': record in swapped,
                         'bounds_west_south_east_north': list(geometry.bounds)},
        })
    OUTPUT.mkdir(parents=True, exist_ok=True)
    shapefile = OUTPUT / f'{BASENAME}.shp'
    frame = gpd.GeoDataFrame(rows, geometry=geometries, crs=policy['output_crs'])
    frame.to_file(shapefile, driver='ESRI Shapefile', engine='pyogrio', encoding='UTF-8')
    reread = gpd.read_file(shapefile, engine='pyogrio')
    if len(reread) != len(rows) or reread.crs.to_epsg() != 4326:
        raise ValueError('Output feature count or CRS did not round-trip')
    for index, original in enumerate(rows):
        for key, value in original.items():
            if reread.iloc[index][key] != value:
                raise ValueError(f'Attribute changed on export: record {index + 1}, field {key}')
        if list(reread.geometry.iloc[index].geoms) != list(geometries[index].geoms):
            raise ValueError(f'Point coordinates, order, or repetitions changed: record {index + 1}')
    features = [{'type': 'Feature', 'id': row['group_id'], 'properties': row,
                 'geometry': mapping(geometry)} for row, geometry in zip(rows, geometries)]
    (OUTPUT / f'{BASENAME}.geojson').write_text(json.dumps({
        'type': 'FeatureCollection', 'features': features,
    }, ensure_ascii=False, indent=2) + '\n')
    all_points = [point for geometry in geometries for point in geometry.geoms]
    coordinates = [(point.x, point.y) for point in all_points]
    metadata = {
        'schema_version': 1,
        'dataset': BASENAME,
        'source_files': {f'{base}{ext}': {'repository_path': str((SOURCE / f'{base}{ext}').relative_to(ROOT)),
                                        'sha256': sha256((SOURCE / f'{base}{ext}').read_bytes()).hexdigest()}
                         for ext in ['.shp', '.dbf']},
        'mapping_file': str((SOURCE / 'research-mapping.json').relative_to(ROOT)),
        'research_metadata_file': 'src/data/research-efforts.ts',
        'coordinate_policy': policy,
        'geometry_policy': 'Retain one MultiPoint per source record; preserve all point entries, order, repeats, and outliers.',
        'summary': {'features': len(rows), 'point_entries': len(coordinates),
                    'distinct_locations': len(set(coordinates)),
                    'bounds_west_south_east_north': frame.total_bounds.tolist(),
                    'associations_by_status': dict(Counter(row['map_state'] for row in rows))},
        'fields': {
            'group_id': 'Stable sampling group label derived from the original record number.',
            'src_row': 'Original 1-based shapefile/DBF record position; not a research-effort number.',
            'effort_id': 'Stable research-effort ID used by site navigation.',
            'effort_no': 'Original research-effort number.',
            'eff_title': 'Full research title from the site research mapping.',
            'eff_short': 'Short research title from the site research mapping.',
            'eff_pis': 'Comma-separated research-effort investigator names; may differ from source sampling investigators.',
            'pi_urls': 'Institutional investigator URLs, separated by " | ", in eff_pis order; structured records are in this metadata.',
            'map_state': 'confirmed = explicitly reviewed; inferred = best-guess association for source records 1 or 8.',
            'map_basis': 'Explanation of the research association.',
            'n_points': 'Total point entries, including repetitions.',
            'n_unique': 'Distinct XY pairs within the sampling group.',
            'axis_swap': '1 if source X/Y values were swapped; 0 otherwise.',
            'crs_infer': '1: WGS84 assignment is inferred and user-approved, not recovered from source CRS metadata.',
            **{name: 'Original DBF value retained without reinterpretation.' for name in source_fields},
        },
        'known_limitations': [
            'No source .prj or .shx was supplied. The index was reconstructed; WGS84 is an approved inference.',
            'Source dates are text with mixed precision and formatting; no date interpretation was applied.',
            'Source record 7 notes fill the 254-character field and end mid-list; missing text cannot be recovered.',
            'Source record 6 notes describe 11 sampling events on two dives, but geometry contains 27 entries at 26 distinct locations.',
            'Source records 3 and 4 share geometry but describe different analyses; both records are retained.',
            'Repeated locations and regional outliers are preserved; no assumption is made that each entry is a unique station.',
            'Source sflr_c_ values are NA throughout; the original field meaning is undocumented.',
            'Associations for records 1 and 8 are inferred and should be reviewed if more project context becomes available.',
        ],
        'groups': metadata_groups,
        'validation': {'source_attributes_preserved': True, 'coordinates_and_order_round_trip': True,
                       'point_repetitions_preserved': True, 'valid_geometries': bool(frame.is_valid.all()),
                       'output_crs_round_trip': 'EPSG:4326'},
    }
    (OUTPUT / f'{BASENAME}.metadata.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n')
    (OUTPUT / 'README.txt').write_text(
        'Completed DDT sampling: reconstructed research associations\n\n'
        'Use the .shp, .shx, .dbf, .prj, and .cpg files together, or use the GeoJSON.\n'
        'Each feature is one original sampling group, not one research effort or one individual sample.\n'
        'WGS84 is inferred and user-approved. Source records 1-5 had X/Y swapped.\n'
        'Repeated points, original notes, mixed-format dates, and outliers are retained.\n'
        'Associations for groups 1 and 8 are best guesses; other associations were confirmed.\n'
        'See the metadata JSON for source hashes, field definitions, mapping decisions, and limitations.\n'
    )
    bundle_files = [OUTPUT / f'{BASENAME}{ext}' for ext in ['.shp', '.shx', '.dbf', '.prj', '.cpg', '.geojson', '.metadata.json']]
    bundle_files.append(OUTPUT / 'README.txt')
    with zipfile.ZipFile(OUTPUT / f'{BASENAME}.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
        for path in bundle_files:
            archive.write(path, arcname=path.name)
    print(json.dumps(metadata['summary'], indent=2))
    print(f'Validated shapefile, GeoJSON, metadata, and ZIP written to {OUTPUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
