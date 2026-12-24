import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import styles from './Lightbox.module.css'

export interface LightboxImage {
  readonly src: string
  readonly alt: string
}

// eslint-disable-next-line functional/no-mixed-types
export interface LightboxProps {
  readonly images: readonly LightboxImage[]
  readonly initialIndex: number
  readonly open: boolean
  readonly onClose: () => void
}

export function Lightbox({ images, initialIndex, open, onClose }: Readonly<LightboxProps>) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) setCurrentIndex(initialIndex)
  }, [open, initialIndex])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
      // Focus the panel, so that no control shows a focus ring until the reader presses Tab.
      panelRef.current?.focus()
    }
    else if (!open && dialog.open) dialog.close()
  }, [open])

  const hasMultiple = images.length > 1

  const goToPrevious = useCallback(() => {
    setCurrentIndex(index => (index - 1 + images.length) % images.length)
  }, [images.length])

  const goToNext = useCallback(() => {
    setCurrentIndex(index => (index + 1) % images.length)
  }, [images.length])

  useEffect(() => {
    if (!open || !hasMultiple) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') goToPrevious()
      else if (event.key === 'ArrowRight') goToNext()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, hasMultiple, goToPrevious, goToNext])

  const currentImage = images[currentIndex]
  if (!currentImage) return null

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      aria-label={currentImage.alt || 'Image viewer'}
      className={styles.dialog}
      data-lightbox
      // The dialog fills the viewport, so a click on the dialog itself is a click outside the panel.
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      onClose={onClose}
    >
      <div ref={panelRef} className={styles.panel} tabIndex={-1}>
        <img src={currentImage.src} alt={currentImage.alt} className={styles.image} />
        <button type="button" onClick={close} className={styles.control} data-position="close" aria-label="Close">
          <X className={styles.closeIcon} aria-hidden="true" />
        </button>
        {hasMultiple && (
          <>
            <button type="button" onClick={goToPrevious} className={styles.control} data-position="previous" aria-label="Previous image">
              <ChevronLeft className={styles.arrowIcon} aria-hidden="true" />
            </button>
            <button type="button" onClick={goToNext} className={styles.control} data-position="next" aria-label="Next image">
              <ChevronRight className={styles.arrowIcon} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </dialog>
  )
}
