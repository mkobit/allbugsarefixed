import React, { useEffect, useRef, useState } from 'react'
import { Lightbox, type LightboxImage } from './Lightbox'
import styles from './Gallery.module.css'

export interface GalleryProps {
  readonly children: React.ReactNode
}

const IMAGE_SELECTOR = 'img[data-image-component="true"]'
const TRIGGER_ATTR = 'data-lightbox-trigger'

export function Gallery({ children }: Readonly<GalleryProps>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [images, setImages] = useState<readonly LightboxImage[]>([])
  const [initialIndex, setInitialIndex] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const imgs = Array.from(container.querySelectorAll<HTMLImageElement>(IMAGE_SELECTOR))
    setImages(imgs.map(img => ({ alt: img.alt, src: img.src })))

    const cleanups = imgs
      .map((img, index) => ({ img, index }))
      .filter(({ img }) => !img.closest(`[${TRIGGER_ATTR}]`))
      .map(({ img, index }) => {
        const button = document.createElement('button')
        button.setAttribute('type', 'button')
        button.setAttribute(TRIGGER_ATTR, 'true')
        button.setAttribute('aria-label', img.alt ? `Open image: ${img.alt}` : 'Open image')
        button.setAttribute('class', styles.trigger)

        img.replaceWith(button)
        button.appendChild(img)

        function handleActivate() {
          setInitialIndex(index)
          setOpen(true)
        }

        button.addEventListener('click', handleActivate)
        return () => {
          button.removeEventListener('click', handleActivate)
        }
      })

    return () => {
      cleanups.forEach(cleanup => cleanup())
    }
  }, [])

  return (
    <>
      <div className={styles.frame}>
        <div ref={containerRef} data-gallery className={styles.grid}>
          {children}
        </div>
      </div>
      <Lightbox images={images} initialIndex={initialIndex} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
