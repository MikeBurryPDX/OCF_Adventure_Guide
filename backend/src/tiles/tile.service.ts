import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { promisify } from 'util';
import knex from '../database/db';

const readFile = promisify(fs.readFile);
const exists = promisify(fs.exists);
const gunzip = promisify(zlib.gunzip);

interface TileParams {
  z: number;
  x: number;
  y: number;
  layer?: string;
}

export class TileService {
  private tileDirectory: string;
  private mbtilesPaths: Map<string, string>;

  constructor() {
    this.tileDirectory = process.env.TILE_DIRECTORY || path.join(process.cwd(), 'tiles');
    this.mbtilesPaths = new Map([
      ['base', path.join(this.tileDirectory, 'base.mbtiles')],
      ['terrain', path.join(this.tileDirectory, 'terrain.mbtiles')],
      ['satellite', path.join(this.tileDirectory, 'satellite.mbtiles')],
      ['emergency', path.join(this.tileDirectory, 'emergency.mbtiles')],
      ['trails', path.join(this.tileDirectory, 'trails.pmtiles')],
      ['booths', path.join(this.tileDirectory, 'booths.pmtiles')],
      ['parking', path.join(this.tileDirectory, 'parking.pmtiles')],
      ['campsites', path.join(this.tileDirectory, 'campsites.pmtiles')]
    ]);
  }

  /**
   * Get a vector tile from the file system or database
   */
  async getTile(params: TileParams): Promise<Buffer | null> {
    const { z, x, y, layer = 'base' } = params;

    // Validate zoom level (0-20 typical for web maps)
    if (z < 0 || z > 20) {
      throw new Error('Invalid zoom level');
    }

    // Try to get tile from MBTiles/PMTiles file first
    const tilePath = this.mbtilesPaths.get(layer);
    if (tilePath) {
      const tile = await this.getTileFromFile(tilePath, z, x, y);
      if (tile) return tile;
    }

    // Fallback to generating tile from PostGIS
    return this.generateTileFromPostGIS(layer, z, x, y);
  }

  /**
   * Get tile from MBTiles or PMTiles file
   */
  private async getTileFromFile(
    filePath: string,
    z: number,
    x: number,
    y: number
  ): Promise<Buffer | null> {
    try {
      if (filePath.endsWith('.mbtiles')) {
        return await this.getTileFromMBTiles(filePath, z, x, y);
      } else if (filePath.endsWith('.pmtiles')) {
        return await this.getTileFromPMTiles(filePath, z, x, y);
      }
      return null;
    } catch (error) {
      console.error('Error reading tile from file:', error);
      return null;
    }
  }

  /**
   * Get tile from MBTiles SQLite database
   */
  private async getTileFromMBTiles(
    dbPath: string,
    z: number,
    x: number,
    y: number
  ): Promise<Buffer | null> {
    const fileExists = await exists(dbPath);
    if (!fileExists) return null;

    // MBTiles uses TMS scheme, need to flip Y coordinate
    const tmsY = Math.pow(2, z) - 1 - y;

    try {
      // Using knex with sqlite3 for MBTiles access
      const mbtilesDb = require('knex')({
        client: 'sqlite3',
        connection: { filename: dbPath },
        useNullAsDefault: true
      });

      const result = await mbtilesDb('tiles')
        .select('tile_data')
        .where({
          zoom_level: z,
          tile_column: x,
          tile_row: tmsY
        })
        .first();

      await mbtilesDb.destroy();

      if (result && result.tile_data) {
        // MBTiles stores gzipped PBF tiles
        const tileData = Buffer.from(result.tile_data);
        return await gunzip(tileData);
      }
    } catch (error) {
      console.error('Error reading MBTiles:', error);
    }

    return null;
  }

  /**
   * Get tile from PMTiles archive
   */
  private async getTileFromPMTiles(
    filePath: string,
    z: number,
    x: number,
    y: number
  ): Promise<Buffer | null> {
    // PMTiles is a cloud-optimized format
    // For now, return null - would need pmtiles library for full implementation
    // This would be implemented with the @protomaps/pmtiles package
    return null;
  }

  /**
   * Generate vector tile from PostGIS data
   */
  private async generateTileFromPostGIS(
    layer: string,
    z: number,
    x: number,
    y: number
  ): Promise<Buffer | null> {
    // Calculate tile bounds in Web Mercator (EPSG:3857)
    const bounds = this.tileToBounds(x, y, z);

    try {
      let query: any;

      switch (layer) {
        case 'booths':
          query = await this.generateBoothsTile(bounds, z);
          break;
        case 'parking':
          query = await this.generateParkingTile(bounds, z);
          break;
        case 'campsites':
          query = await this.generateCampsitesTile(bounds, z);
          break;
        case 'pois':
          query = await this.generatePOIsTile(bounds, z);
          break;
        default:
          return null;
      }

      if (query && query.mvt) {
        return Buffer.from(query.mvt);
      }
    } catch (error) {
      console.error('Error generating tile from PostGIS:', error);
    }

    return null;
  }

  /**
   * Generate booths vector tile
   */
  private async generateBoothsTile(bounds: number[], zoom: number) {
    const result = await knex.raw(`
      SELECT ST_AsMVT(q, 'booths', 4096, 'geom') as mvt
      FROM (
        SELECT
          id,
          name,
          booth_number,
          category,
          subcategory,
          is_food_vendor,
          ST_AsMVTGeom(
            geometry,
            ST_MakeEnvelope(?, ?, ?, ?, 3857),
            4096,
            256,
            true
          ) AS geom
        FROM booths
        WHERE ST_Intersects(
          geometry,
          ST_Transform(ST_MakeEnvelope(?, ?, ?, ?, 3857), 4326)
        )
        AND is_active = true
      ) q
    `, [...bounds, ...bounds]);

    return result.rows[0];
  }

  /**
   * Generate parking vector tile
   */
  private async generateParkingTile(bounds: number[], zoom: number) {
    const result = await knex.raw(`
      SELECT ST_AsMVT(q, 'parking', 4096, 'geom') as mvt
      FROM (
        SELECT
          id,
          location_type,
          name,
          capacity,
          current_occupancy,
          ST_AsMVTGeom(
            geometry,
            ST_MakeEnvelope(?, ?, ?, ?, 3857),
            4096,
            256,
            true
          ) AS geom
        FROM parking_campsites
        WHERE ST_Intersects(
          geometry,
          ST_Transform(ST_MakeEnvelope(?, ?, ?, ?, 3857), 4326)
        )
        AND location_type IN ('parking', 'ada_parking', 'loading')
      ) q
    `, [...bounds, ...bounds]);

    return result.rows[0];
  }

  /**
   * Generate campsites vector tile
   */
  private async generateCampsitesTile(bounds: number[], zoom: number) {
    const result = await knex.raw(`
      SELECT ST_AsMVT(q, 'campsites', 4096, 'geom') as mvt
      FROM (
        SELECT
          id,
          location_type,
          name,
          capacity,
          amenities,
          privacy_level,
          ST_AsMVTGeom(
            geometry,
            ST_MakeEnvelope(?, ?, ?, ?, 3857),
            4096,
            256,
            true
          ) AS geom
        FROM parking_campsites
        WHERE ST_Intersects(
          geometry,
          ST_Transform(ST_MakeEnvelope(?, ?, ?, ?, 3857), 4326)
        )
        AND location_type IN ('staff_campsite', 'public_campsite', 'vendor_campsite')
      ) q
    `, [...bounds, ...bounds]);

    return result.rows[0];
  }

  /**
   * Generate POIs vector tile
   */
  private async generatePOIsTile(bounds: number[], zoom: number) {
    const result = await knex.raw(`
      SELECT ST_AsMVT(q, 'pois', 4096, 'geom') as mvt
      FROM (
        SELECT
          id,
          name,
          category,
          subcategory,
          icon,
          ST_AsMVTGeom(
            geometry,
            ST_MakeEnvelope(?, ?, ?, ?, 3857),
            4096,
            256,
            true
          ) AS geom
        FROM pois
        WHERE ST_Intersects(
          geometry,
          ST_Transform(ST_MakeEnvelope(?, ?, ?, ?, 3857), 4326)
        )
        AND is_active = true
      ) q
    `, [...bounds, ...bounds]);

    return result.rows[0];
  }

  /**
   * Convert tile coordinates to Web Mercator bounds
   */
  private tileToBounds(x: number, y: number, z: number): number[] {
    const n = Math.pow(2, z);
    const lon_deg_left = (x / n) * 360 - 180;
    const lon_deg_right = ((x + 1) / n) * 360 - 180;

    const lat_rad_top = Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n)));
    const lat_deg_top = lat_rad_top * 180 / Math.PI;

    const lat_rad_bottom = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + 1) / n)));
    const lat_deg_bottom = lat_rad_bottom * 180 / Math.PI;

    // Convert to Web Mercator
    const xmin = lon_deg_left * 20037508.34 / 180;
    const xmax = lon_deg_right * 20037508.34 / 180;
    const ymin = Math.log(Math.tan((90 + lat_deg_bottom) * Math.PI / 360)) / (Math.PI / 180) * 20037508.34 / 180;
    const ymax = Math.log(Math.tan((90 + lat_deg_top) * Math.PI / 360)) / (Math.PI / 180) * 20037508.34 / 180;

    return [xmin, ymin, xmax, ymax];
  }

  /**
   * Get tile metadata for a layer
   */
  async getTileMetadata(layer: string): Promise<any> {
    const metadata: any = {
      name: layer,
      format: 'pbf',
      bounds: [-123.0, 44.0, -122.9, 44.1], // Oregon Country Fair approximate bounds
      center: [-122.95, 44.05, 14],
      minzoom: 10,
      maxzoom: 20,
      attribution: '© Oregon Country Fair',
      type: 'vector',
      layers: []
    };

    switch (layer) {
      case 'booths':
        metadata.layers = [{
          id: 'booths',
          fields: {
            id: 'Number',
            name: 'String',
            booth_number: 'String',
            category: 'String',
            subcategory: 'String',
            is_food_vendor: 'Boolean'
          }
        }];
        break;
      case 'parking':
        metadata.layers = [{
          id: 'parking',
          fields: {
            id: 'Number',
            location_type: 'String',
            name: 'String',
            capacity: 'Number',
            current_occupancy: 'Number'
          }
        }];
        break;
      case 'campsites':
        metadata.layers = [{
          id: 'campsites',
          fields: {
            id: 'Number',
            location_type: 'String',
            name: 'String',
            capacity: 'Number',
            amenities: 'String',
            privacy_level: 'String'
          }
        }];
        break;
      case 'pois':
        metadata.layers = [{
          id: 'pois',
          fields: {
            id: 'Number',
            name: 'String',
            category: 'String',
            subcategory: 'String',
            icon: 'String'
          }
        }];
        break;
    }

    return metadata;
  }

  /**
   * Generate style JSON for MapLibre GL
   */
  async generateStyle(): Promise<any> {
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:4000';

    return {
      version: 8,
      name: 'OCF Map',
      sources: {
        'ocf-base': {
          type: 'raster',
          tiles: [`${baseUrl}/api/tiles/base/{z}/{x}/{y}.png`],
          tileSize: 256,
          attribution: '© Oregon Country Fair'
        },
        'ocf-booths': {
          type: 'vector',
          tiles: [`${baseUrl}/api/tiles/booths/{z}/{x}/{y}.pbf`],
          minzoom: 10,
          maxzoom: 20
        },
        'ocf-parking': {
          type: 'vector',
          tiles: [`${baseUrl}/api/tiles/parking/{z}/{x}/{y}.pbf`],
          minzoom: 10,
          maxzoom: 20
        },
        'ocf-campsites': {
          type: 'vector',
          tiles: [`${baseUrl}/api/tiles/campsites/{z}/{x}/{y}.pbf`],
          minzoom: 10,
          maxzoom: 20
        },
        'ocf-pois': {
          type: 'vector',
          tiles: [`${baseUrl}/api/tiles/pois/{z}/{x}/{y}.pbf`],
          minzoom: 10,
          maxzoom: 20
        }
      },
      layers: [
        {
          id: 'background',
          type: 'background',
          paint: {
            'background-color': '#f8f4f0'
          }
        },
        {
          id: 'base-map',
          type: 'raster',
          source: 'ocf-base',
          minzoom: 0,
          maxzoom: 22
        },
        {
          id: 'parking-areas',
          type: 'fill',
          source: 'ocf-parking',
          'source-layer': 'parking',
          paint: {
            'fill-color': '#4A90E2',
            'fill-opacity': 0.6
          }
        },
        {
          id: 'campsite-areas',
          type: 'fill',
          source: 'ocf-campsites',
          'source-layer': 'campsites',
          paint: {
            'fill-color': '#7ED321',
            'fill-opacity': 0.5
          }
        },
        {
          id: 'booth-points',
          type: 'circle',
          source: 'ocf-booths',
          'source-layer': 'booths',
          paint: {
            'circle-radius': 8,
            'circle-color': [
              'case',
              ['get', 'is_food_vendor'],
              '#FF6B6B',
              '#9B59B6'
            ],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#ffffff'
          }
        },
        {
          id: 'booth-labels',
          type: 'symbol',
          source: 'ocf-booths',
          'source-layer': 'booths',
          minzoom: 16,
          layout: {
            'text-field': ['get', 'name'],
            'text-size': 12,
            'text-offset': [0, 1.5],
            'text-anchor': 'top'
          },
          paint: {
            'text-color': '#333333',
            'text-halo-color': '#ffffff',
            'text-halo-width': 1
          }
        },
        {
          id: 'poi-icons',
          type: 'symbol',
          source: 'ocf-pois',
          'source-layer': 'pois',
          layout: {
            'icon-image': ['get', 'icon'],
            'icon-size': 1.2,
            'text-field': ['get', 'name'],
            'text-size': 10,
            'text-offset': [0, 1.5],
            'text-anchor': 'top',
            'text-optional': true
          },
          paint: {
            'text-color': '#333333',
            'text-halo-color': '#ffffff',
            'text-halo-width': 1
          }
        }
      ]
    };
  }
}

export default new TileService();