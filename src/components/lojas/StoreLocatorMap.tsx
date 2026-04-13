import { useEffect, useMemo, useRef, useState } from 'react';
import brazilStatesGeo from '@/data/brazilStates.geo.json';
import type { StoreLocation } from '@/types/domain';
import { cn } from '@/utils/cn';

type Coordinate = [number, number];
type PolygonCoordinates = Coordinate[][];
type MultiPolygonCoordinates = Coordinate[][][];

interface BrazilStateFeature {
  type: 'Feature';
  properties: {
    name: string;
    sigla: string;
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: PolygonCoordinates | MultiPolygonCoordinates;
  };
}

interface BrazilStatesGeoJson {
  type: 'FeatureCollection';
  features: BrazilStateFeature[];
}

interface Point {
  x: number;
  y: number;
}

interface MarkerLayout {
  store: StoreLocation;
  point: Point;
  isSelected: boolean;
}

interface StatePathLayout {
  feature: BrazilStateFeature;
  polygons: Point[][][];
}

interface MapLayout {
  width: number;
  height: number;
  states: StatePathLayout[];
  markers: MarkerLayout[];
}

interface HoveredStoreTooltip {
  store: StoreLocation;
  point: Point;
}

interface StoreLocatorMapProps {
  stores: StoreLocation[];
  selectedStore: StoreLocation;
  onSelect: (store: StoreLocation) => void;
}

const CANVAS_MIN_HEIGHT = 640;
const CANVAS_ASPECT_RATIO = 1.14;
const MAP_PADDING = 34;
const MARKER_RADIUS = 7;
const HIT_RADIUS = 14;

const brazilStates = brazilStatesGeo as BrazilStatesGeoJson;

function mercatorProjection(longitude: number, latitude: number) {
  const lambda = (longitude * Math.PI) / 180;
  const phi = (latitude * Math.PI) / 180;

  return {
    x: lambda,
    y: Math.log(Math.tan(Math.PI / 4 + phi / 2)),
  };
}

function normalizePolygons(feature: BrazilStateFeature): Coordinate[][][] {
  if (feature.geometry.type === 'Polygon') {
    return [feature.geometry.coordinates as PolygonCoordinates];
  }

  return feature.geometry.coordinates as MultiPolygonCoordinates;
}

function getProjectionBounds() {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  brazilStates.features.forEach((feature) => {
    normalizePolygons(feature).forEach((polygon) => {
      polygon.forEach((ring) => {
        ring.forEach(([longitude, latitude]) => {
          const point = mercatorProjection(longitude, latitude);
          minX = Math.min(minX, point.x);
          minY = Math.min(minY, point.y);
          maxX = Math.max(maxX, point.x);
          maxY = Math.max(maxY, point.y);
        });
      });
    });
  });

  return { minX, minY, maxX, maxY };
}

const projectionBounds = getProjectionBounds();

function createProjector(width: number, height: number) {
  const availableWidth = width - MAP_PADDING * 2;
  const availableHeight = height - MAP_PADDING * 2;
  const projectionWidth = projectionBounds.maxX - projectionBounds.minX;
  const projectionHeight = projectionBounds.maxY - projectionBounds.minY;
  const scale = Math.min(availableWidth / projectionWidth, availableHeight / projectionHeight);
  const offsetX = (width - projectionWidth * scale) / 2;
  const offsetY = (height - projectionHeight * scale) / 2;

  return (longitude: number, latitude: number): Point => {
    const projected = mercatorProjection(longitude, latitude);

    return {
      x: offsetX + (projected.x - projectionBounds.minX) * scale,
      y: offsetY + (projectionBounds.maxY - projected.y) * scale,
    };
  };
}

function drawPolygonPath(context: CanvasRenderingContext2D, polygon: Point[][]) {
  polygon.forEach((ring) => {
    ring.forEach((point, index) => {
      if (index === 0) {
        context.moveTo(point.x, point.y);
        return;
      }

      context.lineTo(point.x, point.y);
    });

    context.closePath();
  });
}

function drawMap(
  canvas: HTMLCanvasElement,
  layout: MapLayout,
  selectedStore: StoreLocation,
  hoveredStoreId: string | null,
) {
  const context = canvas.getContext('2d');

  if (!context) {
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(layout.width * dpr);
  canvas.height = Math.floor(layout.height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);

  context.clearRect(0, 0, layout.width, layout.height);

  const background = context.createLinearGradient(0, 0, 0, layout.height);
  background.addColorStop(0, '#faf6f0');
  background.addColorStop(1, '#efe7dc');
  context.fillStyle = background;
  context.fillRect(0, 0, layout.width, layout.height);

  context.strokeStyle = 'rgba(17, 17, 17, 0.045)';
  context.lineWidth = 1;

  for (let x = 0; x <= layout.width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, layout.height);
    context.stroke();
  }

  for (let y = 0; y <= layout.height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(layout.width, y);
    context.stroke();
  }

  layout.states.forEach(({ feature, polygons }) => {
    const isActiveState =
      feature.properties.sigla === selectedStore.state ||
      feature.properties.sigla ===
        layout.markers.find((marker) => marker.store.id === hoveredStoreId)?.store.state;

    context.beginPath();
    polygons.forEach((polygon) => drawPolygonPath(context, polygon));
    context.fillStyle = isActiveState ? '#e7dccd' : '#f7f3ec';
    context.strokeStyle = isActiveState ? 'rgba(31, 24, 18, 0.48)' : 'rgba(31, 24, 18, 0.18)';
    context.lineWidth = isActiveState ? 1.8 : 1.15;
    context.fill();
    context.stroke();
  });

  layout.markers.forEach(({ store, point, isSelected }) => {
    const isHovered = store.id === hoveredStoreId;

    context.beginPath();
    context.arc(point.x, point.y, isHovered ? 15 : 12, 0, Math.PI * 2);
    context.fillStyle = isHovered || isSelected ? 'rgba(123, 92, 62, 0.16)' : 'rgba(17, 17, 17, 0.08)';
    context.fill();

    context.beginPath();
    context.arc(point.x, point.y, isHovered ? 8.5 : 7.5, 0, Math.PI * 2);
    context.fillStyle = isHovered || isSelected ? '#111111' : '#ffffff';
    context.strokeStyle = isHovered || isSelected ? '#111111' : 'rgba(17, 17, 17, 0.45)';
    context.lineWidth = 2;
    context.fill();
    context.stroke();

    context.beginPath();
    context.arc(point.x, point.y, 2.5, 0, Math.PI * 2);
    context.fillStyle = isHovered || isSelected ? '#f7f3ec' : '#111111';
    context.fill();
  });
}

function getHoveredMarker(
  x: number,
  y: number,
  markers: MarkerLayout[],
): HoveredStoreTooltip | null {
  let closest: HoveredStoreTooltip | null = null;
  let smallestDistance = Number.POSITIVE_INFINITY;

  markers.forEach((marker) => {
    const distance = Math.hypot(marker.point.x - x, marker.point.y - y);

    if (distance <= HIT_RADIUS && distance < smallestDistance) {
      smallestDistance = distance;
      closest = {
        store: marker.store,
        point: marker.point,
      };
    }
  });

  return closest;
}

export default function StoreLocatorMap({
  stores,
  selectedStore,
  onSelect,
}: StoreLocatorMapProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [hoveredStoreId, setHoveredStoreId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<HoveredStoreTooltip | null>(null);

  useEffect(() => {
    const frame = frameRef.current;

    if (!frame) {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      const width = entry.contentRect.width;
      const height = Math.max(CANVAS_MIN_HEIGHT, width / CANVAS_ASPECT_RATIO);

      setCanvasSize({
        width,
        height,
      });
    });

    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  const mapLayout = useMemo<MapLayout | null>(() => {
    if (!canvasSize.width || !canvasSize.height) {
      return null;
    }

    const project = createProjector(canvasSize.width, canvasSize.height);

    const states = brazilStates.features.map((feature) => ({
      feature,
      polygons: normalizePolygons(feature).map((polygon) =>
        polygon.map((ring) => ring.map(([longitude, latitude]) => project(longitude, latitude))),
      ),
    }));

    const markers = stores.map((store) => ({
      store,
      point: project(store.longitude, store.latitude),
      isSelected: store.id === selectedStore.id,
    }));

    return {
      width: canvasSize.width,
      height: canvasSize.height,
      states,
      markers,
    };
  }, [canvasSize.height, canvasSize.width, selectedStore.id, stores]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !mapLayout) {
      return;
    }

    drawMap(canvas, mapLayout, selectedStore, hoveredStoreId);
  }, [hoveredStoreId, mapLayout, selectedStore]);

  const activeTooltip = tooltip && stores.some((store) => store.id === tooltip.store.id) ? tooltip : null;
  const tooltipStyle = activeTooltip
    ? {
        left: Math.min(
          Math.max(activeTooltip.point.x + 42, 32),
          Math.max(canvasSize.width - 270, 32),
        ),
        top:
          activeTooltip.point.y > canvasSize.height - 150
            ? Math.max(activeTooltip.point.y - 96, 84)
            : Math.max(activeTooltip.point.y + 54, 84),
      }
    : null;

  return (
    <div className="relative border border-noir/10 bg-white">
      <div className="absolute left-6 top-6 z-10 border border-noir/10 bg-white px-4 py-3">
        <p className="text-[10px] uppercase tracking-[0.28em] text-noir/45">Mapa do Brasil</p>
        <p className="mt-2 font-display text-2xl text-noir">Estados e lojas</p>
      </div>

      <div
        ref={frameRef}
        className="relative overflow-hidden px-6 pb-40 pt-20"
        style={{ minHeight: `${CANVAS_MIN_HEIGHT + 120}px` }}
      >
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          className={cn('block w-full', mapLayout ? 'cursor-default' : '')}
          style={{ height: canvasSize.height || CANVAS_MIN_HEIGHT }}
          aria-label="Mapa do Brasil com divisão dos estados e marcadores das lojas"
          onMouseLeave={() => {
            setHoveredStoreId(null);
            setTooltip(null);
          }}
          onMouseMove={(event) => {
            if (!mapLayout) {
              return;
            }

            const rect = event.currentTarget.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * mapLayout.width;
            const y = ((event.clientY - rect.top) / rect.height) * mapLayout.height;
            const hovered = getHoveredMarker(x, y, mapLayout.markers);

            setHoveredStoreId(hovered?.store.id ?? null);
            setTooltip(hovered);
            event.currentTarget.style.cursor = hovered ? 'pointer' : 'default';
          }}
          onClick={() => {
            if (!tooltip) {
              return;
            }

            onSelect(tooltip.store);
          }}
        />

        {activeTooltip ? (
          <div
            className="pointer-events-none absolute z-20 border border-noir/10 bg-white px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,0.12)]"
            style={tooltipStyle ?? undefined}
          >
            <p className="text-[10px] uppercase tracking-[0.22em] text-noir/38">
              {activeTooltip.store.type}
            </p>
            <h3 className="mt-2 font-display text-2xl leading-tight">{activeTooltip.store.name}</h3>
            <div className="mt-3 grid gap-1 text-[11px] uppercase tracking-[0.16em] text-noir/44">
              <span>
                {activeTooltip.store.city}, {activeTooltip.store.state}
              </span>
              <span>CEP {activeTooltip.store.postalCode}</span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="absolute bottom-0 left-0 right-0 border-t border-noir/10 bg-white p-6">
        <div className="grid gap-4 tablet:grid-cols-[1fr_auto] tablet:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-noir/42">
              {selectedStore.type}
            </p>
            <h3 className="mt-2 font-display text-3xl">{selectedStore.name}</h3>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-noir/62">
              {selectedStore.address}
            </p>
          </div>
          <div className="grid gap-1 text-right text-[11px] uppercase tracking-[0.18em] text-noir/46">
            <span>
              {selectedStore.city} · {selectedStore.state}
            </span>
            <span>CEP {selectedStore.postalCode}</span>
            <span>{selectedStore.phone}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
