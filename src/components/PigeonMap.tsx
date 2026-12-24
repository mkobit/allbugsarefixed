import dynamicIconImports from 'lucide-react/dynamicIconImports.mjs'
import { Map as PigeonMap, Marker, Overlay } from 'pigeon-maps'
import { Suspense, lazy } from 'react'
import type { MapConfig, MapMarker, MapShape } from '../lib/map'
import { cn } from '../lib/ui'
import styles from './PigeonMap.module.css'

type MapProps = Readonly<{
  className?: string
  config: MapConfig
}>

const FallbackIcon = () => <div className={styles.fallback} />

export default function Map({ className, config }: MapProps) {
  return (
    <div
      className={cn(styles.map, className)}
    >
      <PigeonMap
        center={config.center as unknown as [number, number]}
        defaultCenter={config.center as unknown as [number, number]}
        defaultZoom={config.zoom}
        zoom={config.zoom}
      >
        {config.markers?.map((marker, index) => (
          <MapMarkerItem key={`${marker.lat}-${marker.lng}-${index}`} marker={marker} />
        ))}
        {config.shapes?.map((shape, index) => (
          <MapShapeItem key={`shape-${index}`} shape={shape} />
        ))}
      </PigeonMap>
    </div>
  )
}

function MapMarkerItem({ marker }: Readonly<{ marker: MapMarker }>) {
  if (marker.icon) {
    const iconName = marker.icon as keyof typeof dynamicIconImports
    const IconImport = dynamicIconImports[iconName]

    if (!IconImport) return null

    const Icon = lazy(IconImport)

    return (
      <Overlay anchor={[marker.lat, marker.lng]} offset={[12, 24]}>
        <div className={styles.marker}>
          <Suspense fallback={<FallbackIcon />}>
            <Icon className={styles.icon} />
          </Suspense>
          {(marker.title || marker.description) && (
            <div className={styles.tooltip}>
              {marker.title && <div className={styles.tooltipTitle}>{marker.title}</div>}
              {marker.description && <div>{marker.description}</div>}
              <div className={styles.tooltipArrow} />
            </div>
          )}
        </div>
      </Overlay>
    )
  }

  return (
    <Marker
      anchor={[marker.lat, marker.lng]}
      width={50}
      color="#7c3aed"
      onClick={() => {
        // Optional: handle click
      }}
    />
  )
}

// Helper component that receives map state via props injected by PigeonMap
function MapShapeItem({
  shape,
  latLngToPixel,
}: Readonly<{
  shape: MapShape
  latLngToPixel?: (latLng: [number, number]) => [number, number]
}>) {
  // Pigeon Maps injects latLngToPixel into children
  if (!latLngToPixel) return null

  if (shape.type === 'circle') {
    // We need to cast here too because shape.center is readonly [number, number]
    // and latLngToPixel likely expects [number, number]
    // Let's try removing this cast too just in case
    const center = latLngToPixel(shape.center as [number, number])
    const radiusInPixels = shape.radius

    return (
      <svg className={styles.shape}>
        <circle
          cx={center[0]}
          cy={center[1]}
          r={radiusInPixels}
          fill={shape.color ?? 'rgba(124, 58, 237, 0.2)'}
          stroke={shape.color ?? '#7c3aed'}
          strokeWidth={2}
        />
      </svg>
    )
  }

  if (shape.type === 'polygon') {
    const points = shape.coordinates
      .map((coord) => {
        // Same here
        const pixel = latLngToPixel(coord as [number, number])
        return `${pixel[0]},${pixel[1]}`
      })
      .join(' ')

    return (
      <svg className={styles.shape}>
        <polygon
          points={points}
          fill={shape.color ?? 'rgba(124, 58, 237, 0.2)'}
          stroke={shape.color ?? '#7c3aed'}
          strokeWidth={2}
        />
      </svg>
    )
  }

  return null
}
