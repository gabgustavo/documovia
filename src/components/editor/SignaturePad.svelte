<script lang="ts">
  import { onMount } from 'svelte'

  interface Props {
    onconfirm?: (file: File) => void
    oncancel?: () => void
  }

  let { onconfirm, oncancel }: Props = $props()

  const WIDTH = 500
  const HEIGHT = 200

  let canvas: HTMLCanvasElement | undefined
  let context: CanvasRenderingContext2D | null = $state(null)
  let drawing = false
  let strokes: number = $state(0)

  onMount(() => {
    if (!canvas) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = WIDTH * dpr
    canvas.height = HEIGHT * dpr
    context = canvas.getContext('2d')
    if (context) {
      context.scale(dpr, dpr)
      context.lineWidth = 2.5
      context.lineCap = 'round'
      context.lineJoin = 'round'
      context.strokeStyle = '#0f172a'
    }
  })

  function position(event: PointerEvent): { x: number; y: number } {
    const rect = canvas?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return {
      x: ((event.clientX - rect.left) / rect.width) * WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
    }
  }

  function startStroke(event: PointerEvent) {
    if (!context || event.button !== 0) return
    drawing = true
    canvas?.setPointerCapture(event.pointerId)
    const { x, y } = position(event)
    context.beginPath()
    context.moveTo(x, y)
  }

  function continueStroke(event: PointerEvent) {
    if (!context || !drawing) return
    const { x, y } = position(event)
    context.lineTo(x, y)
    context.stroke()
  }

  function endStroke(event: PointerEvent) {
    if (!drawing) return
    drawing = false
    strokes += 1
    try {
      canvas?.releasePointerCapture(event.pointerId)
    } catch {
      // Pointer may already be released.
    }
  }

  function clearSignature() {
    context?.clearRect(0, 0, WIDTH, HEIGHT)
    strokes = 0
  }

  function confirmSignature() {
    if (!canvas) return
    canvas.toBlob((blob) => {
      if (!blob) return
      onconfirm?.(new File([blob], 'signature.png', { type: 'image/png' }))
    }, 'image/png')
  }
</script>

<div class="signature-pad" role="dialog" aria-label="Firma manuscrita" aria-modal="true">
  <p class="hint">Dibuja tu firma con el ratón, el dedo o un lápiz digital.</p>
  <canvas
    bind:this={canvas}
    class={strokes > 0 ? 'canvas drawn' : 'canvas'}
    onpointerdown={startStroke}
    onpointermove={continueStroke}
    onpointerup={endStroke}
    onpointercancel={endStroke}
    aria-label="Área para dibujar la firma"
  ></canvas>
  <div class="controls">
    <button type="button" onclick={clearSignature} disabled={strokes === 0}>Limpiar</button>
    <button type="button" onclick={oncancel}>Cancelar</button>
    <button type="button" class="primary" onclick={confirmSignature} disabled={strokes === 0}>
      Insertar firma
    </button>
  </div>
</div>

<style>
  .signature-pad {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .hint {
    margin: 0;
    color: var(--color-text-muted);
    font-size: 0.875rem;
  }

  .canvas {
    width: 100%;
    height: 200px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    touch-action: none;
    cursor: crosshair;
  }

  .controls {
    display: flex;
    gap: var(--space-2);
    justify-content: flex-end;
  }

  button {
    font: inherit;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text);
    cursor: pointer;
  }

  button.primary {
    background: var(--color-primary);
    color: white;
    border-color: var(--color-primary);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
