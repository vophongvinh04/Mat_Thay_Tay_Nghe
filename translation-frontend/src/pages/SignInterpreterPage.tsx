import type { ChangeEvent, ComponentProps, FormEvent, ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  MicrophoneIcon,
  VideoCameraIcon,
  ChevronUpDownIcon,
  PaperAirplaneIcon,
  PauseCircleIcon,
} from '@heroicons/react/24/outline'
import { predictFrame, resetConversation, sendFallbackMessage, uploadAudio } from '../services/api'
import type { TMPoseModel } from '../types/teachablemachine'

type Message = {
  id: number
  author: 'Giọng nói' | 'Ký hiệu'
  timestamp: string
  content: string
}

type CameraStatus = 'idle' | 'streaming' | 'analyzing' | 'keypoints' | 'no_keypoints'

type Banner = {
  kind: 'info' | 'error'
  text: string
}

const initialConversation: Message[] = [
  {
    id: 1,
    author: 'Giọng nói',
    timestamp: '10:05',
    content: 'Chúng ta thử câu “Xin chào buổi sáng” nhé, mình sẽ đọc chậm để bạn theo kịp nhịp tay.',
  },
  {
    id: 2,
    author: 'Ký hiệu',
    timestamp: '10:05',
    content: 'Mình sẽ mô tả tư thế tay ngay khi bạn bắt đầu nói, bạn cứ nhìn màn hình để kiểm tra khung hình nhé.',
  },
  {
    id: 3,
    author: 'Giọng nói',
    timestamp: '10:06',
    content: 'Cảm ơn, động tác đầu tiên ổn rồi. Mình đọc lại lần nữa để xác nhận độ chính xác 100%.',
  },
  {
    id: 4,
    author: 'Ký hiệu',
    timestamp: '10:07',
    content: 'Đã khớp hoàn toàn, phần bàn tay mở góc 30° là đẹp nhất. Tiếp tục chuyển sang câu tiếp theo nhé!',
  },
]

const SIGN_MODEL_URL = '/static/tm_model/model.json'
const SIGN_METADATA_URL = '/static/tm_model/metadata.json'
const SIGN_CONFIDENCE_THRESHOLD = 0.6
const TFJS_CDN_URL = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@1.3.1/dist/tf.min.js'
const TMPOSE_CDN_URL = 'https://cdn.jsdelivr.net/npm/@teachablemachine/pose@0.8/dist/teachablemachine-pose.min.js'

function formatTimestamp() {
  return new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function SignInterpreterPage() {
  const [messages, setMessages] = useState<Message[]>(() => initialConversation)
  const nextMessageIdRef = useRef(initialConversation.length + 1)

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle')
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [isMicActive, setIsMicActive] = useState(false)
  const [isUploadingAudio, setIsUploadingAudio] = useState(false)
  const [isSendingFallback, setIsSendingFallback] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [fallbackAuthor, setFallbackAuthor] = useState<Message['author']>('Giọng nói')
  const [fallbackText, setFallbackText] = useState('')
  const [banner, setBanner] = useState<Banner | null>(null)
  const [lastSignDetected, setLastSignDetected] = useState<string | null>(null)
  const [isSignModelReady, setIsSignModelReady] = useState(false)
  const [isWaitingForSignResponse, setIsWaitingForSignResponse] = useState(false)
  const [signResponseCountdown, setSignResponseCountdown] = useState(0)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const cameraStreamRef = useRef<MediaStream | null>(null)
  const frameTimerRef = useRef<number | null>(null)
  const predictingRef = useRef(false)
  const isCameraActiveRef = useRef(false)
  const conversationRef = useRef<HTMLDivElement | null>(null)
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null)

  const audioStreamRef = useRef<MediaStream | null>(null)
  const audioRecorderRef = useRef<MediaRecorder | null>(null)
  const audioUploadBusyRef = useRef(false)
  const isMicActiveRef = useRef(false)
  const micIntervalRef = useRef<number | null>(null)

  const scriptPromisesRef = useRef<Map<string, Promise<void>>>(new Map())
  const signModelRef = useRef<TMPoseModel | null>(null)
  const signPredictingRef = useRef(false)
  const signModelLoadingRef = useRef(false)
  const hasAnnouncedSignModelRef = useRef(false)
  const signResponseTimerRef = useRef<number | null>(null)
  const lastCountdownMessageIdRef = useRef<number | null>(null)

  const isMountedRef = useRef(true)

  useEffect(() => {
    return () => {
      isMountedRef.current = false
      if (frameTimerRef.current !== null) {
        window.clearInterval(frameTimerRef.current)
      }
      if (signResponseTimerRef.current !== null) {
        window.clearTimeout(signResponseTimerRef.current)
      }
      if (micIntervalRef.current !== null) {
        window.clearInterval(micIntervalRef.current)
      }
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop())
      if (audioRecorderRef.current?.state === 'recording') {
        audioRecorderRef.current.stop()
      }
      audioStreamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  useEffect(() => {
    if (!banner) return
    const timeout = window.setTimeout(() => {
      if (isMountedRef.current) {
        setBanner(null)
      }
    }, 5000)
    return () => window.clearTimeout(timeout)
  }, [banner])

  const scrollToBottom = useCallback(() => {
    const container = conversationRef.current
    if (!container) return
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' })
  }, [])

  const startSignResponseCountdown = useCallback(() => {
    // Clear existing timer if any
    if (signResponseTimerRef.current !== null) {
      window.clearTimeout(signResponseTimerRef.current)
    }

    setIsWaitingForSignResponse(true)
    setSignResponseCountdown(4)

    // Start countdown
    let countdown = 4
    const countdownInterval = window.setInterval(() => {
      countdown--
      if (isMountedRef.current) {
        setSignResponseCountdown(countdown)
      }
      
      if (countdown <= 0) {
        window.clearInterval(countdownInterval)
        if (isMountedRef.current) {
          setIsWaitingForSignResponse(false)
          setSignResponseCountdown(0)
          // Camera sẽ tiếp tục quét bình thường
        }
      }
    }, 1000)

    // Set timeout để đảm bảo cleanup
    signResponseTimerRef.current = window.setTimeout(() => {
      window.clearInterval(countdownInterval)
      if (isMountedRef.current) {
        setIsWaitingForSignResponse(false)
        setSignResponseCountdown(0)
      }
    }, 4000)
  }, [])

  const addMessage = useCallback((author: Message['author'], content: string) => {
    const trimmed = content.trim()
    if (!trimmed) return

    let didAppend = false

    setMessages((prev) => {
      const lastAuthor = prev.length ? prev[prev.length - 1].author : null

      if (lastAuthor === author) {
        return prev
      }

      didAppend = true

      return [
        ...prev,
        {
          id: nextMessageIdRef.current++,
          author,
          timestamp: formatTimestamp(),
          content: trimmed,
        },
      ]
    })

    if (didAppend) {
      scrollToBottom()
      
      // Nếu tin nhắn từ ký hiệu, dừng countdown
      if (author === 'Ký hiệu' && isWaitingForSignResponse) {
        if (signResponseTimerRef.current !== null) {
          window.clearTimeout(signResponseTimerRef.current)
          signResponseTimerRef.current = null
        }
        setIsWaitingForSignResponse(false)
        setSignResponseCountdown(0)
      }
    }
  }, [scrollToBottom, isWaitingForSignResponse])

  const showBanner = useCallback((kind: Banner['kind'], text: string) => {
    if (!isMountedRef.current) return
    setBanner({ kind, text })
  }, [])

  const clearBanner = useCallback(() => {
    if (!isMountedRef.current) return
    setBanner(null)
  }, [])

  const loadExternalScript = useCallback((src: string) => {
    if (typeof document === 'undefined') {
      return Promise.resolve()
    }

    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
    if (existingScript?.dataset.loaded === 'true') {
      return Promise.resolve()
    }

    const cached = scriptPromisesRef.current.get(src)
    if (cached) {
      return cached
    }

    const promise = new Promise<void>((resolve, reject) => {
      const script = existingScript ?? document.createElement('script')

      const cleanup = () => {
        script.removeEventListener('load', handleLoad)
        script.removeEventListener('error', handleError)
      }

      function handleLoad() {
        script.dataset.loaded = 'true'
        cleanup()
        resolve()
      }

      function handleError(event: Event) {
        cleanup()
        reject(new Error(`Không thể tải script ${src}: ${event.type}`))
      }

      script.addEventListener('load', handleLoad)
      script.addEventListener('error', handleError)

      if (!existingScript) {
        script.async = true
        script.src = src
        document.body.appendChild(script)
      }
    })

    scriptPromisesRef.current.set(src, promise)
    return promise
  }, [])

  const ensureSignModelLoaded = useCallback(async () => {
    if (signModelRef.current) {
      return signModelRef.current
    }
    if (signModelLoadingRef.current) {
      return null
    }
    try {
      signModelLoadingRef.current = true
      await loadExternalScript(TFJS_CDN_URL)
      await loadExternalScript(TMPOSE_CDN_URL)
      const tmPose = window.tmPose
      if (!tmPose) {
        throw new Error('tmPose chưa được khởi tạo')
      }
      const model = await tmPose.load(SIGN_MODEL_URL, SIGN_METADATA_URL)
      signModelRef.current = model
      setIsSignModelReady(true)
      if (!hasAnnouncedSignModelRef.current) {
        showBanner('info', 'Mô hình ký hiệu đã sẵn sàng.')
        hasAnnouncedSignModelRef.current = true
      }
      return model
    } catch (error) {
      console.error(error)
      showBanner('error', 'Không thể tải mô hình ký hiệu. Kiểm tra lại thư mục static/tm_model.')
      return null
    } finally {
      signModelLoadingRef.current = false
    }
  }, [loadExternalScript, showBanner])

  const detectSignGesture = useCallback(async () => {
    if (!isCameraActiveRef.current) return
    // Không quét ký hiệu khi đang trong countdown
    if (isWaitingForSignResponse) return
    const video = videoRef.current
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return

    let model = signModelRef.current
    if (!model) {
      model = await ensureSignModelLoaded()
      if (!model) {
        return
      }
    }
    if (signPredictingRef.current) return
    signPredictingRef.current = true

    try {
      const { posenetOutput } = await model.estimatePose(video)
      const predictions = await model.predict(posenetOutput)
      if (!predictions?.length) return

      let best = predictions[0]
      for (let index = 1; index < predictions.length; index += 1) {
        const candidate = predictions[index]
        if (candidate.probability > best.probability) {
          best = candidate
        }
      }

      if (best.probability >= SIGN_CONFIDENCE_THRESHOLD) {
        const labelText = `${best.className} (${(best.probability * 100).toFixed(1)}%)`
        setLastSignDetected(labelText)
        addMessage('Ký hiệu', labelText)
      }
    } catch (error) {
      console.error(error)
    } finally {
      signPredictingRef.current = false
    }
  }, [addMessage, ensureSignModelLoaded, isWaitingForSignResponse])

  const stopFrameLoop = useCallback(() => {
    if (frameTimerRef.current !== null) {
      window.clearInterval(frameTimerRef.current)
      frameTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Theo dõi tin nhắn mới để bắt đầu countdown
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1]
      if (lastMessage.author === 'Giọng nói' && 
          isCameraActiveRef.current && 
          lastCountdownMessageIdRef.current !== lastMessage.id) {
        // Bắt đầu countdown ngay lập tức để dừng camera quét
        lastCountdownMessageIdRef.current = lastMessage.id
        startSignResponseCountdown()
      }
    }
  }, [messages, startSignResponseCountdown])

  const stopCamera = useCallback(() => {
    stopFrameLoop()
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop())
    cameraStreamRef.current = null
    const video = videoRef.current
    if (video) {
      video.pause()
      video.srcObject = null
    }
    isCameraActiveRef.current = false
    if (isMountedRef.current) {
      setIsCameraActive(false)
      setCameraStatus('idle')
      setLastSignDetected(null)
    }
  }, [stopFrameLoop])

  const captureAndPredict = useCallback(async () => {
    if (!isCameraActiveRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    void detectSignGesture()
    if (video.videoWidth === 0 || video.videoHeight === 0) return
    if (predictingRef.current) return

    predictingRef.current = true
    setCameraStatus((prev) => (prev === 'streaming' ? 'analyzing' : prev))

    try {
      const width = video.videoWidth
      const height = video.videoHeight
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      if (!context) {
        return
      }
      context.drawImage(video, 0, 0, width, height)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
      const response = await predictFrame(dataUrl)
      if ('keypoints' in response) {
        setCameraStatus('keypoints')
      } else {
        setCameraStatus('no_keypoints')
      }
    } catch (error) {
      console.error(error)
      showBanner('error', 'Không thể phân tích khung hình. Vui lòng thử lại.')
      setCameraStatus('streaming')
    } finally {
      predictingRef.current = false
    }
  }, [detectSignGesture, showBanner])

  const startFrameLoop = useCallback(() => {
    stopFrameLoop()
    frameTimerRef.current = window.setInterval(() => {
      void captureAndPredict()
    }, 2500)
  }, [captureAndPredict, stopFrameLoop])

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      showBanner('error', 'Trình duyệt không hỗ trợ camera.')
      return
    }
    try {
      clearBanner()
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
      })
      cameraStreamRef.current = stream
      const video = videoRef.current
      if (video) {
        video.srcObject = stream
        try {
          await video.play()
        } catch (error) {
          console.warn('Không thể tự động phát video:', error)
        }
      }
      isCameraActiveRef.current = true
      setIsCameraActive(true)
      setCameraStatus('streaming')
      await ensureSignModelLoaded()
      startFrameLoop()
      showBanner('info', 'Camera đã sẵn sàng.')
    } catch (error) {
      console.error(error)
      showBanner('error', 'Không thể bật camera. Kiểm tra quyền truy cập.')
      stopCamera()
    }
  }, [clearBanner, ensureSignModelLoaded, showBanner, startFrameLoop, stopCamera])

  const processAudioChunk = useCallback(
    async (blob: Blob) => {
      if (!blob || blob.size === 0) return
      if (audioUploadBusyRef.current) return

      audioUploadBusyRef.current = true
      setIsUploadingAudio(true)
      try {
        const result = await uploadAudio(blob)
        if (result.text?.trim()) {
          addMessage('Giọng nói', result.text.trim())
          showBanner('info', 'Đã chuyển giọng nói thành văn bản.')
        }
      } catch (error) {
        console.error(error)
        showBanner('error', 'Không thể nhận dạng giọng nói. Thử lại nhé.')
      } finally {
        audioUploadBusyRef.current = false
        setIsUploadingAudio(false)
      }
    },
    [addMessage, showBanner],
  )

  const createNewRecorder = useCallback(() => {
    if (!audioStreamRef.current) return null
    
    const recorder = new MediaRecorder(audioStreamRef.current)
    
    recorder.addEventListener('dataavailable', (event) => {
      if (event.data && event.data.size > 0) {
        void processAudioChunk(event.data)
      }
    })
    
    recorder.addEventListener('stop', () => {
      // Tự động tạo recorder mới sau 100ms
      if (isMicActiveRef.current) {
        setTimeout(() => {
          if (isMicActiveRef.current) {
            const newRecorder = createNewRecorder()
            if (newRecorder) {
              audioRecorderRef.current = newRecorder
              newRecorder.start(4000)
            }
          }
        }, 100)
      }
    })
    
    return recorder
  }, [processAudioChunk])

  const stopMic = useCallback(() => {
    const recorder = audioRecorderRef.current
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
    }
    audioRecorderRef.current = null
    audioStreamRef.current?.getTracks().forEach((track) => track.stop())
    audioStreamRef.current = null
    audioUploadBusyRef.current = false
    isMicActiveRef.current = false
    if (isMountedRef.current) {
      setIsMicActive(false)
      setIsUploadingAudio(false)
    }
  }, [])

  const startMic = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      showBanner('error', 'Trình duyệt không hỗ trợ micro.')
      return
    }
    if (typeof MediaRecorder === 'undefined') {
      showBanner('error', 'Trình duyệt không hỗ trợ ghi âm.')
      return
    }
    try {
      clearBanner()
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      audioStreamRef.current = stream
      isMicActiveRef.current = true
      
      // Tạo recorder đầu tiên
      const recorder = createNewRecorder()
      if (recorder) {
        audioRecorderRef.current = recorder
        recorder.start(4000)
        setIsMicActive(true)
        showBanner('info', 'Đang thu âm micro liên tục…')
      }
    } catch (error) {
      console.error(error)
      showBanner('error', 'Không thể bật micro. Kiểm tra quyền truy cập.')
      stopMic()
    }
  }, [clearBanner, createNewRecorder, showBanner, stopMic])

  const handleToggleCamera = useCallback(() => {
    if (isCameraActiveRef.current) {
      stopCamera()
      showBanner('info', 'Đã tắt camera.')
    } else {
      void startCamera()
    }
  }, [showBanner, startCamera, stopCamera])

  const handleToggleMic = useCallback(() => {
    if (isMicActiveRef.current) {
      stopMic()
      showBanner('info', 'Đã tắt micro.')
    } else {
      void startMic()
    }
  }, [showBanner, startMic, stopMic])

  const handlePauseAll = useCallback(() => {
    if (isCameraActiveRef.current) {
      stopCamera()
    }
    if (isMicActiveRef.current) {
      stopMic()
    }
    showBanner('info', 'Đã tạm dừng toàn bộ kênh.')
  }, [showBanner, stopCamera, stopMic])

  const handleFallbackAuthorChange = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    setFallbackAuthor(event.target.value as Message['author'])
  }, [])

  const handleFallbackTextChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setFallbackText(event.target.value)
  }, [])

  const handleFallbackSubmit = useCallback(
    async (event?: FormEvent<HTMLFormElement>) => {
      if (event) {
        event.preventDefault()
      }
      const text = fallbackText.trim()
      if (!text) return
      setIsSendingFallback(true)
      try {
        await sendFallbackMessage({
          sender: fallbackAuthor === 'Giọng nói' ? 'voice' : 'signer',
          content: text,
        })
        addMessage(fallbackAuthor, text)
        setFallbackText('')
        showBanner('info', 'Đã gửi tin nhắn thủ công.')
      } catch (error) {
        console.error(error)
        showBanner('error', 'Không thể gửi tin nhắn. Vui lòng thử lại.')
      } finally {
        setIsSendingFallback(false)
      }
    },
    [addMessage, fallbackAuthor, fallbackText, showBanner],
  )

  const handleResetConversation = useCallback(async () => {
    setIsResetting(true)
    try {
      await resetConversation()
      setMessages([])
      nextMessageIdRef.current = 1
      setLastSignDetected(null)
      setIsWaitingForSignResponse(false)
      setSignResponseCountdown(0)
      lastCountdownMessageIdRef.current = null
      if (signResponseTimerRef.current !== null) {
        window.clearTimeout(signResponseTimerRef.current)
        signResponseTimerRef.current = null
      }
      showBanner('info', 'Đã làm mới hội thoại.')
    } catch (error) {
      console.error(error)
      showBanner('error', 'Không thể làm mới hội thoại.')
    } finally {
      setIsResetting(false)
    }
  }, [showBanner])

  const cameraIndicator = useMemo(() => {
    if (isCameraActive) {
      return {
        label: 'Camera đang trực tuyến',
        dot: '#3CC17E',
        ring: 'rgba(60,193,126,0.25)',
      }
    }

    return {
      label: 'Camera ngoại tuyến',
      dot: '#F97316',
      ring: 'rgba(249,115,22,0.25)',
    }
  }, [isCameraActive])

  return (
    <main className="min-h-screen bg-white text-midnight lg:overflow-auto">
      <div className="relative mx-auto flex h-screen max-w-[1240px] flex-col px-4 py-4 sm:px-6 sm:py-6 lg:px-10 lg:py-8">

        {banner && (
          <div
            className={`mb-6 rounded-3xl border px-5 py-3 text-sm leading-6 shadow-sm lg:px-6 lg:py-4 ${
              banner.kind === 'error'
                ? 'border-rose-200/70 bg-rose-50 text-rose-700'
                : 'border-primary/20 bg-primary/10 text-primary/85'
            }`}
          >
            {banner.text}
          </div>
        )}

        <header className="mb-6 space-y-3 lg:mb-7">
          <h1 className="font-display text-[2rem] font-semibold leading-[1.05] text-midnight sm:text-[2.5rem] md:text-[3rem]">
            SignMTTN
          </h1>
          <h2 className="font-display text-[1.4rem] font-semibold leading-tight text-midnight sm:text-[1.6rem] md:text-[1.8rem]">
            Hệ thống phiên dịch Ngôn Ngữ Ký Hiệu 2 chiều
          </h2>
          <p className="font-subtitle max-w-3xl text-sm leading-6 text-midnight/75">
            Hệ thống dịch ngôn ngữ nói và Ngôn ngữ Ký hiệu Việt Nam (VSL) theo thời gian thực trong các cuộc họp tại nơi làm việc. Cá nhân Điếc có thể ký hiệu trước
            camera và AI sẽ lập tức dịch sang văn bản/giọng nói. Đồng thời, ngôn ngữ nói cũng được dịch thành ngôn ngữ ký hiệu cho cá nhân Điếc.
          </p>
          <p className="font-subtitle max-w-3xl text-sm leading-6 text-midnight/75">
            Đảm bảo sự tham gia bình đẳng trong các cuộc họp trực tiếp hoặc trực tuyến tại văn phòng, mang đến cho doanh nghiệp một giải pháp thiết thực để thúc đẩy giao tiếp hòa nhập.
          </p>
        </header>

        <div className="grid w-full flex-1 grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[1.2fr_0.9fr] lg:gap-8">
          <section className="flex min-h-0 flex-col gap-6 lg:gap-7">
            <div className="relative overflow-hidden rounded-[32px] border border-primary/20 bg-white/85 shadow-panel backdrop-blur-sm">
              <div className="absolute inset-0 bg-[conic-gradient(from_160deg_at_15%_15%,rgba(255,79,224,0.45),rgba(123,54,255,0.32)_42%,rgba(0,61,255,0.4)_100%)]" aria-hidden />
              <div className="relative flex w-full flex-col">
                <div className="border-b border-primary/15 px-7 py-5 lg:px-8 lg:py-6">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs uppercase tracking-[0.35em] text-midnight/60">
                      <span>Cùng trên một màn hình</span>
                      <span className="rounded-full bg-primary/15 px-3 py-1 text-[0.65rem] font-semibold text-primary shadow-sm">
                        Chế độ song song
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-midnight/80">
                      <ParticipantChip label="Giọng nói" tone="dark" />
                      <ParticipantChip label="Ký hiệu" tone="light" />
                      <span className="rounded-full border border-primary/15 bg-white/80 px-3 py-1 text-xs uppercase tracking-[0.3em] text-primary/80">
                        Camera góc rộng · Mic định hướng
                      </span>
                    </div>
                  </div>
                </div>

                <div className="relative flex flex-1 flex-col px-5 pb-8 pt-5 sm:px-7 sm:pb-9 sm:pt-6 lg:px-8">
                  <div
                    className="relative flex flex-1 items-stretch overflow-hidden rounded-[28px] border border-[#1C1C1C]/40 bg-gradient-to-br from-[#1D1D1D] via-[#111111] to-[#000] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] min-h-[200px] sm:min-h-[280px] lg:min-h-[350px]"
                    data-camera-status={cameraStatus}
                    data-has-stream={isCameraActive}
                  >
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_65%)]" />
                    <div className="pointer-events-none absolute inset-6 rounded-[26px] border border-white/10" />

                    <video
                      ref={videoRef}
                      muted
                      playsInline
                      className={`relative z-10 h-full w-full object-cover transition-opacity duration-300 ${
                        isCameraActive ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{ objectFit: 'cover', transform: 'scaleX(-1)' }}
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {!isCameraActive && (
                      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                        <div className="h-32 w-32 rounded-full border border-white/12 bg-white/8 shadow-[0_30px_60px_-45px_rgba(0,0,0,0.8)] backdrop-blur-sm" />
                      </div>
                    )}

                    {isCameraActive && (
                      <div className="absolute left-8 top-8 z-30 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-2 text-xs uppercase tracking-[0.35em] text-ivory/85 backdrop-blur">
                        <span
                          className="inline-flex size-2.5 rounded-full"
                          style={{
                            backgroundColor: cameraIndicator.dot,
                            boxShadow: `0 0 0 3px ${cameraIndicator.ring}`,
                          }}
                        />
                        {cameraIndicator.label}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[32px] border border-primary/10 bg-white/85 p-5 shadow-panel backdrop-blur-sm sm:p-6 lg:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-primary/15 pb-4">
                <div>
                  <p className="font-subtitle text-xs uppercase tracking-[0.35em] text-midnight/60">Điều khiển trực tiếp</p>
                  <h3 className="mt-2 font-display text-2xl text-midnight">Trạng thái kênh</h3>
                </div>
                <span
                  className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1 text-xs uppercase tracking-[0.35em] text-primary shadow-[0_12px_24px_-20px_rgba(0,80,223,0.35)]"
                >
                  <span
                    className="inline-flex size-2.5 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: cameraIndicator.dot,
                      boxShadow: `0 0 0 3px ${cameraIndicator.ring}`,
                    }}
                    aria-hidden
                  />
                  {cameraIndicator.label}
                </span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <ControlButton
                  icon={VideoCameraIcon}
                  label={isCameraActive ? 'Tắt ký hiệu' : 'Ký hiệu'}
                  accent
                  active={isCameraActive}
                  onClick={handleToggleCamera}
                />
                <ControlButton
                  icon={MicrophoneIcon}
                  label={isMicActive ? 'Tắt giọng' : 'Giọng nói'}
                  active={isMicActive}
                  loading={isUploadingAudio}
                  onClick={handleToggleMic}
                />
                <ControlButton icon={PauseCircleIcon} label="Tạm dừng" subtle onClick={handlePauseAll} />
              </div>
              <p className="mt-5 font-subtitle text-xs leading-6 text-midnight/60">
                Hai kênh cùng chia sẻ một màn hình. Khi cần chuyển quyền, chạm vào nút tương ứng để bật/tắt micro hoặc camera ký hiệu.
              </p>
              {isCameraActive && (
                <div className="mt-3">
                  {isWaitingForSignResponse ? (
                    <div className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
                      <div className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                        {signResponseCountdown}
                      </div>
                      <p className="font-subtitle text-xs leading-6 text-primary/85">
                        Đang chờ {signResponseCountdown}s để bắt đầu quét ký hiệu...
                      </p>
                    </div>
                  ) : (
                    <p className="font-subtitle text-xs leading-6 text-primary/85">
                      {isSignModelReady
                        ? lastSignDetected
                          ? (
                              <>
                                Ký hiệu mới nhất: <span className="font-semibold text-sunshine">{lastSignDetected}</span>
                              </>
                            )
                          : 'Đang chờ ký hiệu rõ ràng để hiển thị.'
                        : 'Đang tải mô hình ký hiệu…'}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="flex min-h-0 flex-col gap-6 lg:gap-7">
            <div className="flex h-[640px] flex-col rounded-[32px] border border-primary/10 bg-white/90 p-5 shadow-panel backdrop-blur sm:h-[700px] sm:p-6 lg:h-[840px] lg:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/15 pb-4">
                <div>
                  <p className="font-subtitle text-xs uppercase tracking-[0.35em] text-primary/70">ghi chú đối thoại</p>
                  <h2 className="mt-2 font-display text-2xl text-midnight">Bản ghi hội thoại</h2>
                </div>
                <button
                  type="button"
                  onClick={handleResetConversation}
                  disabled={isResetting}
                  className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.3em] text-primary shadow-sm transition hover:border-primary/35 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ChevronUpDownIcon className="size-4" />
                  {isResetting ? 'Đang làm mới…' : 'Làm mới hội thoại'}
                </button>
              </div>
              <div className="mt-6 flex-1 overflow-hidden rounded-2xl border border-primary/10 bg-white/70">
                <div
                  ref={conversationRef}
                  className="scroll-elegant flex h-full flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pr-3 -mr-3 pb-6"
                  style={{ scrollBehavior: 'smooth' }}
                >
                  {messages.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                  ))}
                  <div ref={endOfMessagesRef} className="h-4" aria-hidden />
                </div>
              </div>
              <div className="mt-8 border-t border-primary/15 pt-6 shrink-0">
                <form
                  className="flex flex-wrap items-center gap-3 rounded-[26px] border border-primary/15 bg-white/90 px-4 py-3 shadow-inner"
                  onSubmit={handleFallbackSubmit}
                >
                  <div className="relative">
                    <select
                      className="appearance-none rounded-full border border-primary/20 bg-white px-4 py-2 pr-10 text-xs font-medium uppercase tracking-[0.3em] text-primary transition hover:border-primary/35 focus:outline-none"
                      value={fallbackAuthor}
                      onChange={handleFallbackAuthorChange}
                    >
                      <option value="Giọng nói">Giọng nói</option>
                      <option value="Ký hiệu">Ký hiệu</option>
                    </select>
                    <ChevronUpDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-primary/40" />
                  </div>
                  <input
                    className="flex-1 min-w-[180px] border-none bg-transparent text-sm text-midnight placeholder:text-primary/40 focus:outline-none"
                    placeholder="Nhập tin nhắn thủ công khi hệ thống gặp sự cố..."
                    value={fallbackText}
                    onChange={handleFallbackTextChange}
                  />
                  <button
                    type="submit"
                    disabled={isSendingFallback}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white shadow-soft transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
                  >
                    <PaperAirplaneIcon className="size-4" />
                    {isSendingFallback ? 'Đang gửi…' : 'Gửi tin nhắn'}
                  </button>
                </form>
                <p className="mt-3 font-subtitle text-xs leading-5 text-primary/70">
                  Trường hợp thu âm tạm ngưng, hai người có thể tiếp tục trao đổi bằng kênh nhắn tin này.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

type ParticipantChipProps = {
  label: string
  tone: 'dark' | 'light'
}

function ParticipantChip({ label, tone }: ParticipantChipProps) {
  const baseStyles =
    'flex items-center justify-center rounded-2xl px-4 py-2 shadow-[0_18px_40px_-30px_rgba(0,80,223,0.4)] backdrop-blur-sm'
  const palette =
    tone === 'dark'
      ? 'bg-primary text-white'
      : 'border border-primary/20 bg-white/85 text-primary shadow-[0_14px_34px_-24px_rgba(0,80,223,0.55)]'

  return (
    <div className={`${baseStyles} ${palette}`}>
      <span className="font-subtitle text-sm font-medium uppercase tracking-[0.2em]">{label}</span>
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isSelf = message.author === 'Giọng nói'
  return (
    <div className={`flex message-bubble ${isSelf ? 'justify-end' : 'justify-start'}`}>
      <div
        className={
          'max-w-[85%] rounded-3xl border px-5 py-4 shadow-sm transition-all duration-200 ' +
          (isSelf
            ? 'border-transparent bg-gradient-to-br from-primary via-[#0730a6] to-[#002166] text-white shadow-soft'
            : 'border-primary/15 bg-gradient-to-br from-white/95 to-blush/20 text-midnight shadow-[0_16px_30px_-25px_rgba(0,80,223,0.35)]')
        }
      >
        <div
          className={`flex items-center justify-between gap-4 text-xs uppercase tracking-[0.2em] ${
            isSelf ? 'text-white/70' : 'text-primary/70'
          }`}
        >
          <span>{message.author}</span>
          <span>{message.timestamp}</span>
        </div>
        <p className="mt-3 text-sm leading-6">{message.content}</p>
      </div>
    </div>
  )
}

type ControlButtonProps = {
  icon: (props: ComponentProps<'svg'>) => ReactNode
  label: string
  accent?: boolean
  subtle?: boolean
  active?: boolean
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
}

function ControlButton({ icon: Icon, label, accent, subtle, active, disabled, loading, onClick }: ControlButtonProps) {
  const baseStyles =
    'inline-flex h-11 min-w-[72px] select-none items-center justify-center gap-2 rounded-full px-4 text-[0.7rem] font-semibold uppercase tracking-[0.25em] transition focus:outline-none focus:ring-2 focus:ring-primary/30 sm:h-12 sm:min-w-[84px] sm:text-xs sm:tracking-[0.3em]'

  const classes = [baseStyles]

  if (accent) {
    classes.push('bg-primary text-white shadow-soft hover:bg-primary/90')
  } else if (subtle) {
    classes.push('border border-midnight/10 bg-white text-midnight/60 hover:border-midnight/20')
  } else {
    classes.push('border border-primary/10 bg-blush/10 text-midnight hover:border-primary/20')
  }

  if (active && !accent) {
    classes.push('border-transparent bg-blush text-midnight shadow-soft')
  }

  if (disabled || loading) {
    classes.push('cursor-not-allowed opacity-60 hover:bg-inherit hover:text-inherit')
  }

  return (
    <button type="button" className={classes.join(' ')} onClick={onClick} disabled={disabled || loading}>
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="inline-block size-2.5 rounded-full border-2 border-current border-r-transparent animate-spin" aria-hidden />
          Đang xử lý…
        </span>
      ) : (
        <>
          <Icon className="size-5" />
          {label}
        </>
      )}
    </button>
  )
}

export default SignInterpreterPage
