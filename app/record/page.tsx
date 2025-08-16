
"use client"

import { useRef, useState, useEffect } from 'react'
import { uploadVideo } from '@/utils/api'
import ProtectedRoute from '@/components/ProtectedRoute'

// Heroicons SVGs (inline, no dependency)
const MicIcon = ({ enabled }: { enabled: boolean }) => enabled ? (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75v1.5m0 0h3.75m-3.75 0H8.25m3.75-1.5A6.75 6.75 0 0 1 5.25 12V9m13.5 3a6.75 6.75 0 0 1-6.75 6.75m0 0A6.75 6.75 0 0 1 5.25 12V9m13.5 3V9m-6.75 6.75V21" />
    <rect x="9" y="3" width="6" height="10" rx="3" fill="currentColor" className="fill-current" />
  </svg>
) : (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12.75V12a7.5 7.5 0 1 0-15 0v.75m15 0v.75a7.5 7.5 0 0 1-15 0v-.75m15 0L4.5 19.5" />
    <rect x="9" y="3" width="6" height="10" rx="3" fill="currentColor" className="fill-current" />
    <line x1="4" y1="20" x2="20" y2="4" stroke="currentColor" strokeWidth="2" />
  </svg>
)

const CameraIcon = ({ enabled }: { enabled: boolean }) => enabled ? (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <rect x="3" y="7" width="13" height="10" rx="2" fill="currentColor" className="fill-current" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 9l5-3v12l-5-3" />
  </svg>
) : (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <rect x="3" y="7" width="13" height="10" rx="2" fill="currentColor" className="fill-current" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 9l5-3v12l-5-3" />
    <line x1="4" y1="20" x2="20" y2="4" stroke="currentColor" strokeWidth="2" />
  </svg>
)


export default function RecordPage() {
  const [recording, setRecording] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [useMic, setUseMic] = useState(true)
  const [useCamera, setUseCamera] = useState(true)
  const [localVideoStream, setLocalVideoStream] = useState<MediaStream | null>(null)
  const [audioLevel, setAudioLevel] = useState(0)
  const [hasMic, setHasMic] = useState(false)
  const [hasCamera, setHasCamera] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [looms, setLooms] = useState<any[]>([])
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunks = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const previewUserStreamRef = useRef<MediaStream | null>(null)
  const cameraVideoRef = useRef<HTMLVideoElement | null>(null); // for preview 

  // Detect available devices
  useEffect(() => {
    async function detectDevices() {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        setHasMic(devices.some(d => d.kind === 'audioinput'));
        setHasCamera(devices.some(d => d.kind === 'videoinput'));
      } catch (e) {
        setHasMic(false);
        setHasCamera(false);
      }
    }
    detectDevices();
  }, []);

  // Always show camera preview if available and enabled
  useEffect(() => {
    let userStream: MediaStream | null = null;
    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let animationId: number;

    async function getPreview() {
      if (useCamera || useMic) {
        try {
          userStream = await navigator.mediaDevices.getUserMedia({
            video: useCamera,
            audio: useMic,
          });
          previewUserStreamRef.current = userStream;
          if (useCamera && userStream.getVideoTracks().length > 0) {
            setLocalVideoStream(new MediaStream(userStream.getVideoTracks()));
          } else {
            setLocalVideoStream(null);
          }
          // Audio level detection
          if (useMic && userStream.getAudioTracks().length > 0) {
            audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const source = audioContext.createMediaStreamSource(userStream);
            analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            const update = () => {
              analyser!.getByteFrequencyData(dataArray);
              // Use average volume
              const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
              setAudioLevel(avg);
              animationId = requestAnimationFrame(update);
            };
            update();
          } else {
            setAudioLevel(0);
          }
        } catch (e) {
          setLocalVideoStream(null);
          setAudioLevel(0);
        }
      } else {
        setLocalVideoStream(null);
        setAudioLevel(0);
      }
    }
    getPreview();
    return () => {
      if (userStream) {
        userStream.getTracks().forEach(track => track.stop());
      }
      previewUserStreamRef.current = null;
      if (audioContext) {
        audioContext.close();
      }
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
    // Only rerun if toggles change
  }, [useCamera, useMic]);


  useEffect(() => {
  if (cameraVideoRef.current && previewUserStreamRef.current) {
    cameraVideoRef.current.srcObject = previewUserStreamRef.current;
  }
}, [useCamera, previewUserStreamRef.current]);


  const startRecording = async () => {
    try {
      // 1. Get screen stream (with system audio)
      let screenStream: MediaStream;
      try {
        screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        })
      } catch (err: any) {
        if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
          setError('Screen share was cancelled or denied.');
          return;
        } else {
          setError('Failed to start screen recording');
          return;
        }
      }
      // 2. Optionally get mic/camera stream
      let userStream: MediaStream | null = null;
      if (useMic || useCamera) {
        userStream = await navigator.mediaDevices.getUserMedia({
          audio: useMic,
          video: useCamera,
        });
      }

      // 3. Compose video: overlay camera on screen using canvas if camera is enabled
      let finalStream: MediaStream;
      let canvas: HTMLCanvasElement | null = null;
      let canvasStream: MediaStream | null = null;
      let animationId: number | null = null;

      if (useCamera && userStream && userStream.getVideoTracks().length > 0) {
        // Create a canvas to combine screen and camera
        const videoScreen = document.createElement('video');
        videoScreen.srcObject = screenStream;
        videoScreen.muted = true;
        videoScreen.play();

        const videoCamera = document.createElement('video');
        videoCamera.srcObject = new MediaStream([userStream.getVideoTracks()[0]]);
        videoCamera.muted = true;
        videoCamera.play();

        // Wait for both videos to be ready
        await Promise.all([
          new Promise(res => videoScreen.onloadedmetadata = () => res(null)),
          new Promise(res => videoCamera.onloadedmetadata = () => res(null)),
        ]);

        // Set up canvas
        canvas = document.createElement('canvas');
        canvas.width = videoScreen.videoWidth;
        canvas.height = videoScreen.videoHeight;
        const ctx = canvas.getContext('2d');

        // Draw loop: draw screen, then camera in corner
        function draw() {
          if (!canvas || !ctx) return;
          ctx.drawImage(videoScreen, 0, 0, canvas.width, canvas.height);
          // Picture-in-picture: bottom right, 1/4 width
          const camW = canvas.width / 4;
          const camH = (videoCamera.videoHeight / videoCamera.videoWidth) * camW;
          ctx.save();
          ctx.beginPath();
          ctx.arc(canvas.width - camW/2 - 24, canvas.height - camH/2 - 24, camW/2, 0, 2 * Math.PI);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(videoCamera, canvas.width - camW - 24, canvas.height - camH - 24, camW, camH);
          ctx.restore();
          animationId = requestAnimationFrame(draw);
        }
        draw();

        canvasStream = canvas.captureStream(30);
        // Add audio tracks
        const audioTracks = [
          ...screenStream.getAudioTracks(),
          ...(userStream ? userStream.getAudioTracks() : []),
        ];
        audioTracks.forEach(track => canvasStream!.addTrack(track));
        finalStream = canvasStream;
      } else {
        // No camera, just combine tracks as before
        const tracks = [
          ...screenStream.getVideoTracks(),
          ...screenStream.getAudioTracks(),
          ...(userStream ? userStream.getAudioTracks() : []),
        ];
        finalStream = new MediaStream(tracks);
      }
      streamRef.current = finalStream;

      // 4. Show local camera preview if enabled
      if (useCamera && userStream) {
        setLocalVideoStream(new MediaStream(userStream.getVideoTracks()));
      } else {
        setLocalVideoStream(null);
      }

      // 5. Use finalStream for MediaRecorder
      const mediaRecorder = new MediaRecorder(finalStream);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunks.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunks.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        // Stop all tracks to end screen sharing
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track: MediaStreamTrack) => track.stop());
          streamRef.current = null;
        }
        if (animationId) cancelAnimationFrame(animationId);
        setLocalVideoStream(null);
        const blob = new Blob(recordedChunks.current, {
          type: 'video/webm',
        })

        try {
          setUploading(true)
          await uploadVideo(blob, title, description);
          alert('Upload successful!')
        } catch (err: any) {
          setError(err.message)
        } finally {
          setUploading(false)
        }
      }

      mediaRecorder.start()
      setRecording(true)
    } catch (err) {
      console.error('Error starting screen recording:', err)
      setError('Failed to start screen recording')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setRecording(false)
    setUseMic(false)
    setUseCamera(false)
  }


  // Delete loom handler (stub)
  const handleDeleteLoom = (id: string) => {
    // TODO: Call backend API to delete loom, then update state
    setLooms(looms => looms.filter(l => l.id !== id));
  };

  return (
    <ProtectedRoute>
      <div className="max-w-2xl mx-auto mt-10">
        <h1 className="text-2xl font-bold mb-6">Record Your Screen</h1>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <div className="mb-4">
          <input
            className="w-full mb-2 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-emerald-400"
            placeholder="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength={100}
            disabled={recording || uploading}
          />
          <textarea
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-emerald-400"
            placeholder="Brief description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            maxLength={300}
            rows={2}
            disabled={recording || uploading}
          />
        </div>

        <div className="flex gap-6 mb-6 justify-center">
          {/* Mic Button */}
          <button
            type="button"
            aria-label={useMic ? 'Disable Microphone' : 'Enable Microphone'}
            disabled={!hasMic || recording}
            onClick={() => setUseMic(v => !v)}
            className={`w-14 h-14 flex items-center justify-center rounded-full border-2 transition-colors duration-150
              ${useMic ? 'border-emerald-500 bg-white' : 'border-red-500 bg-red-500'}
              ${!hasMic ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <span className={`transition-colors duration-150 ${useMic ? 'text-emerald-500' : 'text-white'}`}>
              <MicIcon enabled={useMic} />
            </span>
          </button>

          {/* Camera Button */}
          <button
            type="button"
            aria-label={useCamera ? 'Disable Camera' : 'Enable Camera'}
            disabled={!hasCamera || recording}
            onClick={() => setUseCamera(v => !v)}
            className={`w-14 h-14 flex items-center justify-center rounded-full border-2 transition-colors duration-150
              ${useCamera ? 'border-emerald-500 bg-white' : 'border-red-500 bg-red-500'}
              ${!hasCamera ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <span className={`transition-colors duration-150 ${useCamera ? 'text-emerald-500' : 'text-white'}`}>
              <CameraIcon enabled={useCamera} />
            </span>
          </button>
        </div>

        {(useCamera || useMic) && previewUserStreamRef.current && (
  <div className="mb-6 flex justify-center">
    <div className="flex items-center gap-6">
      {/* Sound Waves */}
      {useMic && (
        <div className="flex gap-1 items-end h-32">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="bg-emerald-500 rounded"
              style={{
                width: '6px',
                height: `${8 + Math.max(0, (audioLevel / 2) * (1 + Math.sin(i * 1.2 + audioLevel / 10)))}px`,
                transition: 'height 0.1s',
              }}
            />
          ))}
        </div>
      )}

      {/* Camera Preview */}
      {useCamera && (
        <video
        ref={cameraVideoRef}
        className="w-32 h-32 rounded-full border-2 border-indigo-400 shadow-lg object-cover"
        autoPlay
        muted
        playsInline
      />

      )}
    </div>
  </div>
)}


        {/* Looms list with delete button (stub) */}
        {looms.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-2">Your Looms</h2>
            <ul className="space-y-3">
              {looms.map(loom => {
                let dateStr = '';
                if (loom.createdAt) {
                  try {
                    const date = new Date(loom.createdAt);
                    dateStr = date.toLocaleString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    });
                  } catch {}
                }
                return (
                  <li key={loom.id} className="flex items-center justify-between bg-gray-50 rounded p-3 shadow">
                    <div>
                      <div className="font-bold">{loom.title}</div>
                      <div className="text-sm text-gray-500">{loom.description}</div>
                      {dateStr && <div className="text-xs text-gray-400 mt-1">{dateStr}</div>}
                    </div>
                    <button
                      className="ml-4 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                      onClick={() => handleDeleteLoom(loom.id)}
                    >
                      Delete
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <button
          onClick={recording ? stopRecording : startRecording}
          className={`px-6 py-3 rounded text-white text-lg font-semibold shadow transition-colors duration-150
            ${recording ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'}
          `}
          disabled={uploading}
        >
          {recording ? 'Stop Recording' : 'Start Recording'}
        </button>

        {uploading && <p className="mt-4 text-indigo-500">Uploading...</p>}
      </div>
    </ProtectedRoute>
  )
}
