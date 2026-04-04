import { useEffect, useRef, useState } from 'react'
import { Camera, RotateCcw } from 'lucide-react'

export default function SelfieCapture({ onCapture, disabled = false }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [preview, setPreview] = useState('')
  const [cameraError, setCameraError] = useState('')

  const startCamera = async () => {
    try {
      setCameraError('')

      if (!streamRef.current) {
        streamRef.current = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: false
        })
      }

      if (videoRef.current) {
        videoRef.current.srcObject = streamRef.current
        await videoRef.current.play().catch(() => {})
      }
    } catch (error) {
      setCameraError('Camera access is required for selfie verification.')
    }
  }

  useEffect(() => {
    startCamera()

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
        streamRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!preview) {
      startCamera()
    }
  }, [preview])

  const captureSelfie = () => {
    const video = videoRef.current
    const canvas = canvasRef.current

    if (!video || !canvas) return

    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480

    const context = canvas.getContext('2d')
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    const imageData = canvas.toDataURL('image/jpeg', 0.85)
    setPreview(imageData)
    onCapture(imageData)
  }

  const retake = () => {
    setPreview('')
    onCapture('')
  }

  return (
    <div className="space-y-4">
      {cameraError ? (
        <p className="text-sm text-red-600">{cameraError}</p>
      ) : (
        <>
          {!preview ? (
            <div className="space-y-3">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full rounded-xl border border-primary-200 bg-primary-50 aspect-video object-cover"
              />
              <button
                type="button"
                onClick={captureSelfie}
                disabled={disabled}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-60"
              >
                <Camera className="w-4 h-4" />
                Capture Selfie
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <img
                src={preview}
                alt="Captured selfie"
                className="w-full rounded-xl border border-primary-200 aspect-video object-cover"
              />
              <button
                type="button"
                onClick={retake}
                disabled={disabled}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary-300 text-primary-700 font-medium hover:bg-primary-50 disabled:opacity-60"
              >
                <RotateCcw className="w-4 h-4" />
                Retake
              </button>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </>
      )}
    </div>
  )
}
